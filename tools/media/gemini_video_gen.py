#!/usr/bin/env python3
"""gemini_video_gen.py — Deterministic Tier-1 Gemini Web video clip generator.

Drives signed-in Chrome profiles silently through the local Agy Browser Bridge
Hub (`127.0.0.1:19222`), activates Gemini Neon UI's `Create video` mode, submits
the prompt, polls without LLM token overhead, downloads via `session_fetch`,
optionally trims/mutes with `ffmpeg` (`s01_flow.mp4`), copies into Remotion
`public/<slug>/video/`, and extracts 4 QA frames for Vision verification.
"""
from __future__ import annotations

import argparse
import json
import shutil
import subprocess
import sys
import time
from pathlib import Path
from typing import Any

_REPO_ROOT = Path(__file__).resolve().parents[2]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))

from tools.media.agy_browser_client import AgyBrowserClient, HubError

# Isolated Gemini Neon UI selectors/labels so UI shifts are a 1-block update.
GEMINI_UI: dict[str, Any] = {
    "url": "https://gemini.google.com/app",
    "upload_tools_selector": 'button[aria-label="Upload & tools"]',
    "more_tools_labels": ("More tools", "Công cụ khác"),
    "create_video_labels": ("Create video", "Tạo video"),
    "video_active_selector": 'button[aria-label="Deselect Videos"]',
    "textbox_selector": 'div[role="textbox"]',
    "send_selector": 'button[aria-label="Send message"]',
    "stop_selector": 'button[aria-label="Stop response"]',
    "quota_title_tokens": ("video generation limit reached", "đã đạt đến giới hạn tạo video"),
    "quota_body_tokens": (
        "reached your limit",
        "video generation limit",
        "try again later",
        "rate limit",
        "quota exceeded",
        "đạt đến giới hạn",
        "giới hạn tạo video",
        "thử lại sau",
    ),
    "auth_url_tokens": (
        "accounts.google.com",
        "servicelogin",
        "/signin",
        "challenge",
    ),
    "captcha_text_tokens": (
        "verify you are human",
        "unusual traffic",
        "recaptcha",
    ),
}


class StepError(RuntimeError):
    """Structured pipeline step failure for clean Tier-2 fallback reporting."""

    def __init__(self, step: str, message: str, *, profile: str = "") -> None:
        self.step = step
        self.profile = profile
        self.message = message
        super().__init__(f"[{step}] {message}")


class AuthBlockedError(RuntimeError):
    """Fail-closed error raised when Google login, 2FA, or CAPTCHA blocks automation."""

    def __init__(self, profile: str, tab_id: int, reason: str, url: str = "") -> None:
        self.profile = profile
        self.tab_id = tab_id
        self.reason = reason
        self.url = url
        super().__init__(f"AUTH_OR_CAPTCHA_BLOCKED on {profile}: {reason}")


class QuotaExhaustedError(RuntimeError):
    """Raised when the active profile hits Gemini Web video quota."""


def _is_auth_or_captcha(url: str, title: str, text: str) -> str | None:
    low_url = (url or "").lower()
    low_txt = f"{title or ''}\n{text or ''}".lower()
    for tok in GEMINI_UI["auth_url_tokens"]:
        if tok in low_url:
            return f"login_redirect:{tok}"
    for tok in GEMINI_UI["captcha_text_tokens"]:
        if tok in low_txt:
            return f"captcha:{tok}"
    return None


def _is_quota_error(title: str, text: str) -> bool:
    low_title = (title or "").lower()
    low_text = (text or "").lower()
    if any(tok in low_title for tok in GEMINI_UI["quota_title_tokens"]):
        return True
    return any(tok in low_text for tok in GEMINI_UI["quota_body_tokens"])


def _resolve_profiles(
    client: AgyBrowserClient,
    requested: list[str] | None,
) -> list[str]:
    connected = client.list_profiles()
    active = [p for p in connected if not p.get("paused")]
    if not active:
        raise StepError("list_profiles", "No active connected Chrome profiles found in Agy Browser Hub.")

    if requested:
        resolved: list[str] = []
        for req in requested:
            q = req.strip().lower()
            if not q:
                continue
            match = next(
                (
                    p["alias"]
                    for p in active
                    if str(p.get("alias") or "").lower() == q
                    or str(p.get("email") or "").lower() == q
                    or str(p.get("profileId") or "").lower() == q
                ),
                None,
            )
            if match and match not in resolved:
                resolved.append(match)
        if not resolved:
            avail = [p.get("alias") for p in active]
            raise StepError(
                "list_profiles",
                f"None of requested profiles {requested} matched connected profiles {avail}.",
            )
        return resolved

    # Prefer profiles with active windows/tabs first (`tabCount > 0`), keeping stable order.
    ordered = sorted(active, key=lambda p: (0 if (p.get("tabCount") or 0) > 0 else 1))
    return [str(p["alias"]) for p in ordered if p.get("alias")]


def _probe_page_state(
    client: AgyBrowserClient,
    profile: str,
    tab_id: int,
) -> dict[str, Any]:
    js = f"""(() => {{
      const video = Array.from(document.querySelectorAll('video')).find(v => (v.currentSrc || v.src));
      const stopBtn = document.querySelector({json.dumps(GEMINI_UI["stop_selector"])});
      const videoModeBtn = document.querySelector({json.dumps(GEMINI_UI["video_active_selector"])});
      const textbox = document.querySelector({json.dumps(GEMINI_UI["textbox_selector"])});
      const sendBtn = document.querySelector({json.dumps(GEMINI_UI["send_selector"])});
      const uploadBtn = document.querySelector({json.dumps(GEMINI_UI["upload_tools_selector"])});
      return {{
        url: location.href,
        title: document.title,
        hasTextbox: !!textbox,
        textboxLen: textbox ? (textbox.innerText || '').trim().length : 0,
        hasUploadBtn: !!uploadBtn,
        videoModeActive: !!videoModeBtn,
        generating: !!stopBtn,
        hasSendBtn: !!(sendBtn && !sendBtn.disabled && sendBtn.getAttribute('aria-disabled') !== 'true'),
        videoSrc: video ? (video.currentSrc || video.src || '') : '',
        tailText: (document.body ? document.body.innerText : '').slice(-1200)
      }};
    }})()"""
    res = client.evaluate(profile, tab_id, js)
    return res if isinstance(res, dict) else {}


def _wait_for_composer(
    client: AgyBrowserClient,
    profile: str,
    tab_id: int,
    *,
    timeout_s: float = 25.0,
) -> dict[str, Any]:
    deadline = time.monotonic() + timeout_s
    last_state: dict[str, Any] = {}
    while time.monotonic() < deadline:
        last_state = _probe_page_state(client, profile, tab_id)
        auth_hit = _is_auth_or_captcha(
            str(last_state.get("url") or ""),
            str(last_state.get("title") or ""),
            str(last_state.get("tailText") or ""),
        )
        if auth_hit:
            raise AuthBlockedError(profile, tab_id, auth_hit, str(last_state.get("url") or ""))
        if last_state.get("hasTextbox") and last_state.get("hasUploadBtn"):
            return last_state
        time.sleep(0.8)
    raise StepError(
        "open_composer",
        f"Gemini composer did not become ready within {timeout_s:.0f}s (url={last_state.get('url')!r}).",
        profile=profile,
    )


def _enable_video_mode(
    client: AgyBrowserClient,
    profile: str,
    tab_id: int,
) -> None:
    more_labels = json.dumps(list(GEMINI_UI["more_tools_labels"]))
    create_labels = json.dumps(list(GEMINI_UI["create_video_labels"]))
    upload_sel = json.dumps(GEMINI_UI["upload_tools_selector"])

    for _attempt in range(2):
        state = _probe_page_state(client, profile, tab_id)
        if state.get("videoModeActive"):
            time.sleep(1.0)
            return

        client.evaluate(
            profile,
            tab_id,
            f"(() => {{ const b = document.querySelector({upload_sel}); if (b) b.click(); return !!b; }})()",
        )
        time.sleep(0.7)

        client.evaluate(
            profile,
            tab_id,
            f"""(() => {{
              const labels = {more_labels}.map(s => s.toLowerCase());
              const items = Array.from(document.querySelectorAll('gem-menu-item, [role="menuitem"], button'));
              const mt = items.find(el => labels.some(l => (el.innerText || '').trim().toLowerCase().includes(l)));
              if (!mt) return false;
              mt.dispatchEvent(new MouseEvent('mouseenter', {{ bubbles: true }}));
              mt.click();
              return true;
            }})()""",
        )
        time.sleep(0.6)

        clicked_create = client.evaluate(
            profile,
            tab_id,
            f"""(() => {{
              const labels = {create_labels}.map(s => s.toLowerCase());
              const items = Array.from(document.querySelectorAll('gem-menu-item, [role="menuitem"], button'));
              const btn = items.find(el => labels.includes((el.innerText || '').trim().toLowerCase()));
              if (!btn) return false;
              btn.click();
              return true;
            }})()""",
        )
        if clicked_create:
            for _ in range(8):
                time.sleep(0.5)
                if _probe_page_state(client, profile, tab_id).get("videoModeActive"):
                    time.sleep(1.0)
                    return

    raise StepError(
        "enable_video_mode",
        "Could not activate Gemini Neon 'Create video' mode ('Deselect Videos' never appeared).",
        profile=profile,
    )


def _insert_prompt(
    client: AgyBrowserClient,
    profile: str,
    tab_id: int,
    prompt: str,
) -> dict[str, Any]:
    """Insert prompt into Gemini's composer textbox, falling back to DOM injection in inactive tabs."""
    min_len = min(10, len(prompt.strip()))
    pre_state = _probe_page_state(client, profile, tab_id)
    pre_len = int(pre_state.get("textboxLen") or 0)

    client.type_text(
        profile,
        tab_id,
        text=prompt,
        selector=GEMINI_UI["textbox_selector"],
        clear=(pre_len > 0),
        press_enter=False,
    )
    time.sleep(0.4)
    state = _probe_page_state(client, profile, tab_id)

    if int(state.get("textboxLen") or 0) < min_len:
        textbox_sel = json.dumps(GEMINI_UI["textbox_selector"])
        prompt_js = json.dumps(prompt)
        min_len_js = min_len
        client.evaluate(
            profile,
            tab_id,
            f"""(() => {{
              const el = document.querySelector({textbox_sel});
              if (!el) return false;
              el.focus();
              const sel = window.getSelection();
              if (sel) {{
                const range = document.createRange();
                range.selectNodeContents(el);
                sel.removeAllRanges();
                sel.addRange(range);
              }}
              document.execCommand('delete', false);
              document.execCommand('insertText', false, {prompt_js});
              if ((el.innerText || '').trim().length < {min_len_js}) {{
                el.textContent = {prompt_js};
                el.dispatchEvent(new InputEvent('input', {{
                  bubbles: true,
                  cancelable: true,
                  inputType: 'insertText',
                  data: {prompt_js}
                }}));
                el.dispatchEvent(new Event('change', {{ bubbles: true }}));
              }}
              return true;
            }})()""",
        )
        time.sleep(0.4)
        state = _probe_page_state(client, profile, tab_id)

    poll_deadline = time.monotonic() + 3.0
    while (int(state.get("textboxLen") or 0) < min_len or not state.get("hasSendBtn")) and time.monotonic() < poll_deadline:
        time.sleep(0.4)
        state = _probe_page_state(client, profile, tab_id)

    if int(state.get("textboxLen") or 0) < min_len:
        raise StepError(
            "insert_prompt",
            f"Could not insert prompt into Gemini textbox (textboxLen={state.get('textboxLen')}, hasSendBtn={state.get('hasSendBtn')}).",
            profile=profile,
        )
    return state


def _submit_and_wait_video(
    client: AgyBrowserClient,
    profile: str,
    tab_id: int,
    prompt: str,
    *,
    timeout_s: float,
    poll_interval_s: float,
) -> str:
    state = _insert_prompt(client, profile, tab_id, prompt)

    try:
        client.click(profile, tab_id, selector=GEMINI_UI["send_selector"])
    except HubError:
        pass
    time.sleep(1.5)
    state = _probe_page_state(client, profile, tab_id)

    if not state.get("generating") and not state.get("videoSrc") and state.get("hasSendBtn"):
        send_sel = json.dumps(GEMINI_UI["send_selector"])
        client.evaluate(
            profile,
            tab_id,
            f"(() => {{ const b = document.querySelector({send_sel}); if (b && !b.disabled && b.getAttribute('aria-disabled') !== 'true') b.click(); return !!b; }})()",
        )
        time.sleep(1.5)
        state = _probe_page_state(client, profile, tab_id)

    start_wait = time.monotonic()
    deadline = start_wait + timeout_s
    saw_generation = False
    idle_without_video_since: float | None = None
    last_state: dict[str, Any] = state

    while time.monotonic() < deadline:
        state = _probe_page_state(client, profile, tab_id)
        last_state = state
        url = str(state.get("url") or "")
        title = str(state.get("title") or "")
        tail_text = str(state.get("tailText") or "")
        generating = bool(state.get("generating"))
        video_src = str(state.get("videoSrc") or "")

        auth_hit = _is_auth_or_captcha(url, title, tail_text)
        if auth_hit:
            raise AuthBlockedError(profile, tab_id, auth_hit, url)

        if video_src.startswith(("https://", "blob:")):
            return video_src

        if generating:
            saw_generation = True
            idle_without_video_since = None
        else:
            if _is_quota_error(title, tail_text):
                raise QuotaExhaustedError(f"Gemini video quota reached on profile {profile!r} ({title}).")
            if saw_generation:
                if idle_without_video_since is None:
                    idle_without_video_since = time.monotonic()
                elif time.monotonic() - idle_without_video_since > 15.0:
                    raise StepError(
                        "wait_video",
                        f"Generation stopped without producing a <video> URL (title={title!r}, tail={tail_text[-300:]!r}).",
                        profile=profile,
                    )
            elif time.monotonic() - start_wait > 25.0:
                raise StepError(
                    "submit_prompt",
                    (
                        f"Prompt did not trigger generation within 25s "
                        f"(textboxLen={state.get('textboxLen')}, hasSendBtn={state.get('hasSendBtn')}, "
                        f"title={title!r}, tail={tail_text[-250:]!r})."
                    ),
                    profile=profile,
                )

        time.sleep(poll_interval_s)

    raise StepError(
        "wait_video",
        (
            f"Timed out after {timeout_s:.0f}s waiting for Gemini video generation "
            f"(saw_generation={saw_generation}, generating={last_state.get('generating')}, "
            f"title={last_state.get('title')!r})."
        ),
        profile=profile,
    )


def run_ffprobe(path: Path) -> dict[str, Any]:
    """Return compact video stream & format metadata via `ffprobe`."""
    proc = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate",
            "-of",
            "json",
            str(path),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    data = json.loads(proc.stdout)
    streams = data.get("streams") or []
    vstream = next((s for s in streams if s.get("codec_type") == "video"), streams[0] if streams else {})
    fmt = data.get("format") or {}
    return {
        "width": int(vstream.get("width") or 0),
        "height": int(vstream.get("height") or 0),
        "codec": str(vstream.get("codec_name") or ""),
        "fps": str(vstream.get("r_frame_rate") or ""),
        "duration_s": round(float(fmt.get("duration") or 0.0), 3),
        "bytes": int(fmt.get("size") or path.stat().st_size),
    }


def trim_and_mute_video(
    raw_path: Path,
    output_path: Path,
    *,
    trim_start: float = 1.2,
    duration: float = 5.0,
    fps: int = 30,
    keep_audio: bool = False,
) -> dict[str, Any]:
    """Transcode/trim/mute raw Gemini MP4 into a clean Remotion-ready backdrop."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    raw_meta = run_ffprobe(raw_path)

    if duration <= 0 and keep_audio:
        if raw_path.resolve() != output_path.resolve():
            shutil.copy2(raw_path, output_path)
        return {"raw": raw_meta, "final": run_ffprobe(output_path)}

    raw_dur = float(raw_meta.get("duration_s") or 0.0)
    eff_start = max(0.0, trim_start)
    if duration > 0 and raw_dur > 0 and (eff_start + duration > raw_dur):
        eff_start = max(0.0, raw_dur - duration)

    cmd = ["ffmpeg", "-y"]
    if eff_start > 0:
        cmd.extend(["-ss", f"{eff_start:.3f}"])
    if duration > 0:
        cmd.extend(["-t", f"{duration:.3f}"])
    cmd.extend(["-i", str(raw_path), "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", str(fps)])
    if keep_audio:
        cmd.extend(["-c:a", "aac"])
    else:
        cmd.append("-an")
    cmd.append(str(output_path))

    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.returncode != 0:
        raise StepError("ffmpeg_trim", (proc.stderr or proc.stdout or "").strip()[-800:])
    return {"raw": raw_meta, "final": run_ffprobe(output_path)}


def extract_qa_frames(
    video_path: Path,
    frames_dir: Path,
    *,
    count: int = 4,
    duration_s: float = 5.0,
) -> list[str]:
    """Extract `count` evenly-spaced JPEG frames for mandatory Vision QA."""
    frames_dir.mkdir(parents=True, exist_ok=True)
    for old in frames_dir.glob("frame_*.jpg"):
        old.unlink()
    fps_val = max(0.2, count / max(0.5, duration_s))
    pattern = frames_dir / "frame_%02d.jpg"
    proc = subprocess.run(
        [
            "ffmpeg",
            "-y",
            "-i",
            str(video_path),
            "-vf",
            f"fps={fps_val:.3f},scale=640:-1",
            "-frames:v",
            str(count),
            str(pattern),
        ],
        capture_output=True,
        text=True,
    )
    if proc.returncode != 0:
        raise StepError("extract_frames", (proc.stderr or proc.stdout or "").strip()[-600:])
    return [str(p) for p in sorted(frames_dir.glob("frame_*.jpg"))]


def resolve_paths(
    *,
    project: str | None,
    name: str,
    output: str | None,
    raw_output: str | None,
    extract_frames_dir: str | None,
    repo_root: Path = _REPO_ROOT,
) -> dict[str, Path | None]:
    """Compute raw, final, Remotion public, and QA-frame destination paths."""
    if project:
        proj_dir = Path(project)
        if not proj_dir.is_absolute():
            proj_dir = (repo_root / proj_dir).resolve()
        slug = proj_dir.name
        fname = Path(name).name
        stem = Path(fname).stem
        out_path = Path(output).resolve() if output else (proj_dir / "assets" / "video" / fname)
        raw_path = Path(raw_output).resolve() if raw_output else (out_path.parent / f"{stem}_raw.mp4")
        pub_path = repo_root / "remotion-composer" / "public" / slug / "video" / fname
        frames_dir = Path(extract_frames_dir).resolve() if extract_frames_dir else (proj_dir / "qc" / "s01_frames")
        return {
            "project_dir": proj_dir,
            "output_path": out_path,
            "raw_path": raw_path,
            "public_path": pub_path,
            "frames_dir": frames_dir,
        }

    if not output:
        raise ValueError("Provide either --project or --output (unless --dry-run is set).")
    out_path = Path(output).resolve()
    raw_path = Path(raw_output).resolve() if raw_output else (out_path.parent / f"{out_path.stem}_raw.mp4")
    frames_dir = Path(extract_frames_dir).resolve() if extract_frames_dir else None
    return {
        "project_dir": None,
        "output_path": out_path,
        "raw_path": raw_path,
        "public_path": None,
        "frames_dir": frames_dir,
    }


def generate_gemini_video(
    *,
    client: AgyBrowserClient,
    prompt: str,
    output_path: Path,
    raw_path: Path,
    public_path: Path | None = None,
    frames_dir: Path | None = None,
    requested_profiles: list[str] | None = None,
    trim_start: float = 1.2,
    duration: float = 5.0,
    fps: int = 30,
    keep_audio: bool = False,
    timeout_s: float = 180.0,
    poll_interval_s: float = 3.0,
    keep_tab: bool = False,
) -> dict[str, Any]:
    """Generate a Gemini Web video clip, download via session_fetch, and post-process."""
    t0 = time.monotonic()
    candidates = _resolve_profiles(client, requested_profiles)
    skipped_profiles: list[dict[str, str]] = []
    chosen_profile = ""
    dl_info: dict[str, Any] = {}

    for prof in candidates:
        tab_id: int | None = None
        auth_blocked = False
        try:
            opened = client.open_tab(prof, GEMINI_UI["url"], active=False, reuse_if_open=False)
            tab_id = int(opened["tabId"])
            _wait_for_composer(client, prof, tab_id)
            _enable_video_mode(client, prof, tab_id)
            video_src = _submit_and_wait_video(
                client,
                prof,
                tab_id,
                prompt,
                timeout_s=timeout_s,
                poll_interval_s=poll_interval_s,
            )
            dl_info = client.download_media_url(
                prof,
                tab_id,
                video_src,
                raw_path,
                timeout_ms=90_000,
            )
            if not raw_path.is_file() or raw_path.stat().st_size < 10_000:
                raise StepError("download_video", f"Downloaded video missing or too small: {raw_path}", profile=prof)
            chosen_profile = prof
            break
        except AuthBlockedError as exc:
            auth_blocked = True
            if tab_id is not None:
                try:
                    client.detach_debugger(prof, tab_id)
                except Exception:
                    pass
                try:
                    client.activate_tab(prof, tab_id, focus_window=True)
                except Exception:
                    pass
            raise exc
        except QuotaExhaustedError as exc:
            skipped_profiles.append({"profile": prof, "reason": str(exc)})
            continue
        finally:
            if tab_id is not None and not auth_blocked:
                try:
                    client.detach_debugger(prof, tab_id)
                except Exception:
                    pass
                if not keep_tab:
                    try:
                        client.close_tab(prof, tab_id)
                    except Exception:
                        pass

    if not chosen_profile:
        raise StepError(
            "quota_exhausted",
            f"All candidate profiles hit Gemini video quota or failed: {skipped_profiles}",
        )

    media_meta = trim_and_mute_video(
        raw_path,
        output_path,
        trim_start=trim_start,
        duration=duration,
        fps=fps,
        keep_audio=keep_audio,
    )

    copied_public: str | None = None
    if public_path is not None:
        public_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(output_path, public_path)
        copied_public = str(public_path)

    qa_frames: list[str] = []
    if frames_dir is not None:
        qa_frames = extract_qa_frames(
            output_path,
            frames_dir,
            count=4,
            duration_s=float(media_meta["final"].get("duration_s") or duration or 5.0),
        )

    return {
        "status": "ok",
        "provider": "gemini_web",
        "profile": chosen_profile,
        "skipped_profiles": skipped_profiles,
        "raw_path": str(raw_path),
        "output_path": str(output_path),
        "public_path": copied_public,
        "download_bytes": int(dl_info.get("bytes") or raw_path.stat().st_size),
        "ffprobe_raw": media_meta["raw"],
        "ffprobe_final": media_meta["final"],
        "qa_frames": qa_frames,
        "elapsed_s": round(time.monotonic() - t0, 2),
    }


def build_arg_parser() -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(
        description="Deterministic Tier-1 Gemini Web video clip generator over Agy Browser Bridge Hub.",
    )
    grp = ap.add_mutually_exclusive_group()
    grp.add_argument("--prompt", default=None, help="Video generation prompt (explicitly include 16:9 if desired)")
    grp.add_argument("--prompt-file", default=None, help="Path to text file containing the prompt")
    ap.add_argument("--project", default=None, help="OpenMontage project dir (e.g. projects/ky-chu-diem-tin/<slug>)")
    ap.add_argument("--name", default="s01_flow.mp4", help="Output filename inside assets/video/ & public/<slug>/video/")
    ap.add_argument("--output", default=None, help="Explicit output .mp4 path (required when --project is omitted)")
    ap.add_argument("--raw-output", default=None, help="Optional explicit raw downloaded .mp4 path")
    ap.add_argument("--extract-frames-dir", default=None, help="Directory to extract 4 QA JPEG frames")
    ap.add_argument("--profiles", default=None, help="Comma-separated Chrome profile aliases/emails to try in order")
    ap.add_argument("--trim-start", type=float, default=1.2, help="Trim start seconds (default 1.2)")
    ap.add_argument("--duration", type=float, default=5.0, help="Trimmed duration seconds (0 keeps full clip)")
    ap.add_argument("--fps", type=int, default=30, help="Output frame rate (default 30)")
    ap.add_argument("--keep-audio", action="store_true", help="Keep AAC audio track instead of stripping (-an)")
    ap.add_argument("--timeout-s", type=float, default=180.0, help="Max generation wait seconds per profile")
    ap.add_argument("--poll-interval-s", type=float, default=3.0, help="Poll interval seconds (default 3.0)")
    ap.add_argument("--keep-tab", action="store_true", help="Keep Gemini tab open instead of closing after download")
    ap.add_argument("--dry-run", action="store_true", help="Check Hub health & resolved profiles without opening tabs")
    return ap


def main(argv: list[str] | None = None) -> int:
    ap = build_arg_parser()
    args = ap.parse_args(argv)
    client = AgyBrowserClient()
    req_profiles = [s.strip() for s in args.profiles.split(",") if s.strip()] if args.profiles else None

    try:
        health = client.health()
        candidates = _resolve_profiles(client, req_profiles)

        if args.dry_run:
            paths_preview = None
            if args.project or args.output:
                resolved = resolve_paths(
                    project=args.project,
                    name=args.name,
                    output=args.output,
                    raw_output=args.raw_output,
                    extract_frames_dir=args.extract_frames_dir,
                )
                paths_preview = {k: (str(v) if v else None) for k, v in resolved.items()}
            print(
                json.dumps(
                    {
                        "status": "dry_run",
                        "hub": health,
                        "profiles": candidates,
                        "paths": paths_preview,
                    },
                    ensure_ascii=False,
                    indent=2,
                )
            )
            return 0

        if args.prompt_file:
            prompt = Path(args.prompt_file).read_text(encoding="utf-8").strip()
        elif args.prompt:
            prompt = args.prompt.strip()
        else:
            ap.error("Either --prompt or --prompt-file is required (unless --dry-run is set).")
            return 2

        if not prompt:
            raise StepError("validate_prompt", "Prompt is empty.")

        paths = resolve_paths(
            project=args.project,
            name=args.name,
            output=args.output,
            raw_output=args.raw_output,
            extract_frames_dir=args.extract_frames_dir,
        )
        result = generate_gemini_video(
            client=client,
            prompt=prompt,
            output_path=paths["output_path"],  # type: ignore[arg-type]
            raw_path=paths["raw_path"],  # type: ignore[arg-type]
            public_path=paths["public_path"],
            frames_dir=paths["frames_dir"],
            requested_profiles=req_profiles,
            trim_start=args.trim_start,
            duration=args.duration,
            fps=args.fps,
            keep_audio=args.keep_audio,
            timeout_s=args.timeout_s,
            poll_interval_s=args.poll_interval_s,
            keep_tab=args.keep_tab,
        )
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0
    except AuthBlockedError as exc:
        print(
            json.dumps(
                {
                    "status": "blocked",
                    "error": "AUTH_OR_CAPTCHA_BLOCKED",
                    "profile": exc.profile,
                    "tabId": exc.tab_id,
                    "reason": exc.reason,
                    "url": exc.url,
                },
                ensure_ascii=False,
                indent=2,
            ),
            file=sys.stderr,
        )
        return 2
    except (HubError, StepError, ValueError) as exc:
        err_payload: dict[str, Any] = {
            "status": "error",
            "error": str(exc),
        }
        if isinstance(exc, StepError):
            err_payload["step"] = exc.step
            err_payload["profile"] = exc.profile
        elif isinstance(exc, HubError):
            err_payload["code"] = exc.code
            err_payload["hint"] = exc.hint
        print(json.dumps(err_payload, ensure_ascii=False, indent=2), file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
