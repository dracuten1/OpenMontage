"""Unit tests for tools.media.agy_browser_client and tools.media.gemini_video_gen."""
from __future__ import annotations

import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from typing import Any

import pytest

from tools.media import agy_browser_client as abc
from tools.media import gemini_video_gen as gvg


class _MockHubState:
    def __init__(self) -> None:
        self.requests: list[dict[str, Any]] = []
        self.auth_headers: list[str] = []


def _start_mock_hub(token: str) -> tuple[HTTPServer, _MockHubState, str]:
    state = _MockHubState()

    class Handler(BaseHTTPRequestHandler):
        def log_message(self, format: str, *args: Any) -> None:
            return

        def do_GET(self) -> None:
            if self.path == "/health":
                body = json.dumps({"ok": True, "hubVersion": "0.2.0", "profiles": 2}).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(body)
                return
            self.send_response(404)
            self.end_headers()

        def do_POST(self) -> None:
            length = int(self.headers.get("Content-Length") or 0)
            raw = self.rfile.read(length).decode("utf-8")
            payload = json.loads(raw) if raw else {}
            state.requests.append(payload)
            state.auth_headers.append(str(self.headers.get("Authorization") or ""))

            if self.headers.get("Authorization") != f"Bearer {token}":
                err = json.dumps({"ok": False, "error": {"code": "UNAUTHORIZED", "message": "bad token"}}).encode("utf-8")
                self.send_response(401)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(err)
                return

            action = payload.get("action")
            if action == "list_profiles":
                resp = {"ok": True, "result": {"profiles": [{"alias": "p1", "tabCount": 2}]}}
            elif action == "prepare_media_upload":
                resp = {
                    "ok": True,
                    "result": {
                        "transferId": "t-123",
                        "uploadToken": "up-tok",
                        "uploadUrl": "http://127.0.0.1:19222/media-upload/t-123",
                        "outputPath": payload.get("outputPath"),
                    },
                }
            elif action == "cmd" and payload.get("method") == "fail_me":
                resp = {"ok": False, "error": {"code": "COMMAND_TIMEOUT", "message": "timed out", "hint": "retry"}}
            elif action == "cmd" and payload.get("method") == "evaluate":
                resp = {
                    "ok": True,
                    "result": {"tabId": payload.get("params", {}).get("tabId"), "value": {"url": "https://example.com"}},
                    "profile": {"alias": payload.get("profile") or "p1"},
                }
            elif action == "cmd":
                resp = {
                    "ok": True,
                    "result": {"echo_method": payload.get("method"), "params": payload.get("params")},
                    "profile": {"alias": payload.get("profile") or "p1"},
                }
            else:
                resp = {"ok": False, "error": {"code": "BAD_REQUEST", "message": "unknown"}}

            out = json.dumps(resp).encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/json")
            self.end_headers()
            self.wfile.write(out)

    srv = HTTPServer(("127.0.0.1", 0), Handler)
    th = threading.Thread(target=srv.serve_forever, daemon=True)
    th.start()
    return srv, state, f"http://127.0.0.1:{srv.server_port}"


def test_agy_browser_client_http_ipc(tmp_path: Path) -> None:
    tok = "a" * 64
    state_dir = tmp_path / "state"
    state_dir.mkdir()
    (state_dir / "token").write_text(tok + "\n", encoding="utf-8")

    srv, state, base_url = _start_mock_hub(tok)
    try:
        client = abc.AgyBrowserClient(state_dir=state_dir, base_url=base_url)
        health = client.health()
        assert health["ok"] is True

        profs = client.list_profiles()
        assert profs == [{"alias": "p1", "tabCount": 2}]

        dl = client.download_media_url("p1", 99, "https://example.com/v.mp4", tmp_path / "out.mp4")
        assert dl["echo_method"] == "download_media_url"
        assert dl["params"]["uploadToken"] == "up-tok"
        assert state.auth_headers[-1] == f"Bearer {tok}"

        ev = client.evaluate("p1", 99, "({url: location.href})")
        assert ev == {"url": "https://example.com"}

        with pytest.raises(abc.HubError) as exc_info:
            client.cmd("p1", "fail_me", {})
        assert exc_info.value.code == "COMMAND_TIMEOUT"
    finally:
        srv.shutdown()
        srv.server_close()


class _FakeHubClient:
    """In-memory mock of AgyBrowserClient for testing gemini_video_gen flows."""

    def __init__(self, profiles: list[dict[str, Any]], scripts: dict[str, list[dict[str, Any]]]) -> None:
        self._profiles = profiles
        self._scripts = {k: list(v) for k, v in scripts.items()}
        self.calls: list[tuple[str, Any]] = []
        self._tab_counter = 100
        self._tab_to_profile: dict[int, str] = {}

    def health(self) -> dict[str, Any]:
        return {"ok": True, "hubVersion": "0.2.0", "profiles": len(self._profiles)}

    def list_profiles(self) -> list[dict[str, Any]]:
        self.calls.append(("list_profiles", None))
        return list(self._profiles)

    def open_tab(self, profile: str, url: str, *, active: bool = False, reuse_if_open: bool = False) -> dict[str, Any]:
        self._tab_counter += 1
        tid = self._tab_counter
        self._tab_to_profile[tid] = profile
        self.calls.append(("open_tab", (profile, tid, url, active, reuse_if_open)))
        return {"tabId": tid, "url": url}

    def evaluate(self, profile: str, tab_id: int, expression: str, *, timeout_ms: int = 20_000) -> Any:
        self.calls.append(("evaluate", (profile, tab_id, expression)))
        if "location.href" not in expression:
            return True
        queue = self._scripts.get(profile, [])
        if len(queue) > 1:
            return queue.pop(0)
        return queue[0] if queue else {}

    def type_text(self, profile: str, tab_id: int, *, text: str, **kwargs: Any) -> dict[str, Any]:
        self.calls.append(("type_text", (profile, tab_id, text, kwargs)))
        return {"typedLength": len(text)}

    def click(self, profile: str, tab_id: int, **kwargs: Any) -> dict[str, Any]:
        self.calls.append(("click", (profile, tab_id, kwargs)))
        return {"clicked": True}

    def download_media_url(
        self, profile: str, tab_id: int, url: str, output_path: Path | str, *, timeout_ms: int = 120_000
    ) -> dict[str, Any]:
        self.calls.append(("download_media_url", (profile, tab_id, url, str(output_path))))
        out = Path(output_path)
        out.parent.mkdir(parents=True, exist_ok=True)
        out.write_bytes(b"\x00" * 20_000)
        return {"mode": "session_fetch", "bytes": 20_000, "path": str(out)}

    def detach_debugger(self, profile: str, tab_id: int | None = None) -> dict[str, Any]:
        self.calls.append(("detach_debugger", (profile, tab_id)))
        return {"detached": [tab_id]}

    def activate_tab(self, profile: str, tab_id: int, *, focus_window: bool = False) -> dict[str, Any]:
        self.calls.append(("activate_tab", (profile, tab_id, focus_window)))
        return {"activated": tab_id}

    def close_tab(self, profile: str, tab_id: int) -> dict[str, Any]:
        self.calls.append(("close_tab", (profile, tab_id)))
        return {"closed": tab_id}


def _patch_media_helpers(monkeypatch: pytest.MonkeyPatch) -> None:
    def fake_trim(raw_path: Path, output_path: Path, **kwargs: Any) -> dict[str, Any]:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_bytes(b"\x01" * 15_000)
        return {
            "raw": {"width": 1280, "height": 720, "codec": "h264", "fps": "24/1", "duration_s": 10.0, "bytes": 20_000},
            "final": {"width": 1280, "height": 720, "codec": "h264", "fps": "30/1", "duration_s": 5.0, "bytes": 15_000},
        }

    def fake_frames(video_path: Path, frames_dir: Path, **kwargs: Any) -> list[str]:
        frames_dir.mkdir(parents=True, exist_ok=True)
        out = []
        for idx in range(1, 5):
            fp = frames_dir / f"frame_{idx:02d}.jpg"
            fp.write_bytes(b"jpg")
            out.append(str(fp))
        return out

    monkeypatch.setattr(gvg, "trim_and_mute_video", fake_trim)
    monkeypatch.setattr(gvg, "extract_qa_frames", fake_frames)
    monkeypatch.setattr(gvg.time, "sleep", lambda _s: None)


def test_generate_gemini_video_happy_path_and_project_staging(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _patch_media_helpers(monkeypatch)
    proj = tmp_path / "projects" / "ky-chu-diem-tin" / "demo-slug"
    pub_video = tmp_path / "remotion-composer" / "public" / "demo-slug" / "video" / "s01_flow.mp4"
    paths = gvg.resolve_paths(
        project=str(proj),
        name="s01_flow.mp4",
        output=None,
        raw_output=None,
        extract_frames_dir=None,
        repo_root=tmp_path,
    )

    client = _FakeHubClient(
        profiles=[{"alias": "tuyennguyenleminh", "tabCount": 5, "paused": False}],
        scripts={
            "tuyennguyenleminh": [
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 22, "hasSendBtn": True},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "generating": True, "videoSrc": "", "tailText": ""},
                {"url": "https://gemini.google.com/app/abc", "title": "Clip - Google Gemini", "generating": False, "videoSrc": "https://contribution.usercontent.google.com/download?v=1", "tailText": "Your video is ready!"},
            ]
        },
    )

    res = gvg.generate_gemini_video(
        client=client,  # type: ignore[arg-type]
        prompt="Bright close-up, 16:9",
        output_path=paths["output_path"],  # type: ignore[arg-type]
        raw_path=paths["raw_path"],  # type: ignore[arg-type]
        public_path=paths["public_path"],
        frames_dir=paths["frames_dir"],
        poll_interval_s=0.01,
    )

    assert res["status"] == "ok"
    assert res["profile"] == "tuyennguyenleminh"
    assert Path(res["output_path"]).is_file()
    assert pub_video.is_file()
    assert len(res["qa_frames"]) == 4
    call_names = [c[0] for c in client.calls]
    assert "detach_debugger" in call_names
    assert "close_tab" in call_names


def test_generate_gemini_video_rotates_on_quota(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    _patch_media_helpers(monkeypatch)
    out = tmp_path / "s01.mp4"
    raw = tmp_path / "s01_raw.mp4"

    client = _FakeHubClient(
        profiles=[
            {"alias": "p_quota", "tabCount": 3, "paused": False},
            {"alias": "p_ok", "tabCount": 1, "paused": False},
        ],
        scripts={
            "p_quota": [
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 11, "hasSendBtn": True},
                {"url": "https://gemini.google.com/app", "title": "Video Generation Limit Reached - Google Gemini", "generating": False, "videoSrc": "", "tailText": "You reached your limit"},
            ],
            "p_ok": [
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 11, "hasSendBtn": True},
                {"url": "https://gemini.google.com/app/xyz", "title": "Ready", "generating": False, "videoSrc": "https://contribution.usercontent.google.com/download?v=2", "tailText": ""},
            ],
        },
    )

    res = gvg.generate_gemini_video(
        client=client,  # type: ignore[arg-type]
        prompt="Test prompt",
        output_path=out,
        raw_path=raw,
        poll_interval_s=0.01,
    )

    assert res["status"] == "ok"
    assert res["profile"] == "p_ok"
    assert len(res["skipped_profiles"]) == 1
    assert res["skipped_profiles"][0]["profile"] == "p_quota"


def test_generate_gemini_video_fail_closed_on_auth_or_captcha(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    _patch_media_helpers(monkeypatch)
    out = tmp_path / "s01.mp4"
    raw = tmp_path / "s01_raw.mp4"

    client = _FakeHubClient(
        profiles=[
            {"alias": "p_locked", "tabCount": 2, "paused": False},
            {"alias": "p_second", "tabCount": 1, "paused": False},
        ],
        scripts={
            "p_locked": [
                {"url": "https://accounts.google.com/v3/signin", "title": "Sign in", "hasTextbox": False, "hasUploadBtn": False, "tailText": ""},
            ],
        },
    )

    with pytest.raises(gvg.AuthBlockedError) as exc_info:
        gvg.generate_gemini_video(
            client=client,  # type: ignore[arg-type]
            prompt="Test prompt",
            output_path=out,
            raw_path=raw,
        )

    assert exc_info.value.profile == "p_locked"
    # Fail-closed: focus window, detach debugger, NEVER close auth tab or rotate to p_second.
    assert ("activate_tab", ("p_locked", 101, True)) in client.calls
    assert ("detach_debugger", ("p_locked", 101)) in client.calls
    assert all(c[0] != "close_tab" for c in client.calls)
    assert not any(c[0] == "open_tab" and c[1][0] == "p_second" for c in client.calls)


def test_generate_gemini_video_cleanup_on_timeout(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    _patch_media_helpers(monkeypatch)
    out = tmp_path / "s01.mp4"
    raw = tmp_path / "s01_raw.mp4"

    client = _FakeHubClient(
        profiles=[{"alias": "p1", "tabCount": 1, "paused": False}],
        scripts={
            "p1": [
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 11, "hasSendBtn": True},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "generating": True, "videoSrc": "", "tailText": ""},
            ]
        },
    )

    # Advance a deterministic fake clock on sleep so _wait_for_composer passes and polling times out cleanly.
    fake_now = [0.0]

    def fake_sleep(secs: float) -> None:
        fake_now[0] += max(secs, 0.5)

    monkeypatch.setattr(gvg.time, "monotonic", lambda: fake_now[0])
    monkeypatch.setattr(gvg.time, "sleep", fake_sleep)

    with pytest.raises(gvg.StepError) as exc_info:
        gvg.generate_gemini_video(
            client=client,  # type: ignore[arg-type]
            prompt="Test prompt",
            output_path=out,
            raw_path=raw,
            timeout_s=1.0,
            poll_interval_s=0.6,
        )

    assert exc_info.value.step == "wait_video"
    assert ("detach_debugger", ("p1", 101)) in client.calls
    assert ("close_tab", ("p1", 101)) in client.calls


def test_insert_prompt_js_fallback_when_cdp_type_drops(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    _patch_media_helpers(monkeypatch)
    out = tmp_path / "s01.mp4"
    raw = tmp_path / "s01_raw.mp4"

    # Case 1: type_text drops (textboxLen stays 0), JS fallback populates textbox and Send is clicked.
    client_ok = _FakeHubClient(
        profiles=[{"alias": "p1", "tabCount": 1, "paused": False}],
        scripts={
            "p1": [
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                # After type_text -> still 0, triggering JS fallback:
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
                # After JS fallback -> populated and Send enabled:
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 18, "hasSendBtn": True},
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "generating": True, "videoSrc": "", "tailText": ""},
                {"url": "https://gemini.google.com/app/ok", "title": "Ready", "generating": False, "videoSrc": "https://contribution.usercontent.google.com/download?v=9", "tailText": ""},
            ]
        },
    )
    res = gvg.generate_gemini_video(
        client=client_ok,  # type: ignore[arg-type]
        prompt="Golden morning light",
        output_path=out,
        raw_path=raw,
        poll_interval_s=0.01,
    )
    assert res["status"] == "ok"
    assert any(
        c[0] == "evaluate" and "execCommand('insertText'" in c[1][2]
        for c in client_ok.calls
    )
    assert any(c[0] == "type_text" and c[1][3].get("press_enter") is False for c in client_ok.calls)
    assert any(c[0] == "click" and c[1][2].get("selector") == gvg.GEMINI_UI["send_selector"] for c in client_ok.calls)

    # Case 2: both type_text and JS fallback leave textbox empty -> fail-fast insert_prompt.
    fake_now = [0.0]
    monkeypatch.setattr(gvg.time, "monotonic", lambda: fake_now[0])
    monkeypatch.setattr(gvg.time, "sleep", lambda secs: fake_now.__setitem__(0, fake_now[0] + max(secs, 0.4)))

    client_fail = _FakeHubClient(
        profiles=[{"alias": "p1", "tabCount": 1, "paused": False}],
        scripts={
            "p1": [
                {"url": "https://gemini.google.com/app", "title": "Google Gemini", "hasTextbox": True, "hasUploadBtn": True, "videoModeActive": True, "textboxLen": 0, "hasSendBtn": False},
            ]
        },
    )
    with pytest.raises(gvg.StepError) as exc_info:
        gvg.generate_gemini_video(
            client=client_fail,  # type: ignore[arg-type]
            prompt="Golden morning light",
            output_path=out,
            raw_path=raw,
        )
    assert exc_info.value.step == "insert_prompt"
    assert ("detach_debugger", ("p1", 101)) in client_fail.calls
    assert ("close_tab", ("p1", 101)) in client_fail.calls
