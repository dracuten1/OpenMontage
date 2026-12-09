#!/usr/bin/env python3
"""Lightweight HTTP client for the Agy Browser Bridge Hub (127.0.0.1:19222).

Matches the IPC protocol in `agy-browser-plugin/server/hub.ts` and `config.ts`
using Python's standard library only so Tier-1 scripts can control background
Chrome tabs without MCP token overhead or macOS Accessibility dependencies.
"""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

DEFAULT_HUB_PORT = 19222


class HubError(RuntimeError):
    """Structured error returned by the Agy Browser Bridge Hub or IPC transport."""

    def __init__(self, code: str, message: str, hint: str = "") -> None:
        self.code = code
        self.message = message
        self.hint = hint
        full = f"[{code}] {message}" + (f" ({hint})" if hint else "")
        super().__init__(full)


def get_state_dir() -> Path:
    """Return the Agy Browser Bridge state directory."""
    raw = os.environ.get("AGY_BROWSER_STATE_DIR", "").strip()
    return Path(raw) if raw else (Path.home() / ".agy-browser-plugin")


def get_hub_port() -> int:
    """Return the configured Hub TCP port (default 19222)."""
    raw = os.environ.get("AGY_BROWSER_PORT", "").strip()
    if not raw:
        return DEFAULT_HUB_PORT
    try:
        port = int(raw)
    except ValueError:
        return DEFAULT_HUB_PORT
    return port if 1 <= port <= 65535 else DEFAULT_HUB_PORT


def read_token(state_dir: Path | None = None) -> str:
    """Read the Hub bearer token from `<state_dir>/token`."""
    token_path = (state_dir or get_state_dir()) / "token"
    if not token_path.is_file():
        raise HubError(
            "TOKEN_MISSING",
            f"Agy Browser Bridge token not found at {token_path}",
            "Start the Hub or open an Antigravity session with agy-browser enabled.",
        )
    token = token_path.read_text(encoding="utf-8").strip()
    if len(token) < 32:
        raise HubError(
            "TOKEN_INVALID",
            f"Agy Browser Bridge token at {token_path} is empty or malformed.",
        )
    return token


class AgyBrowserClient:
    """Synchronous client for Agy Browser Bridge Hub `/health` and `/ipc` endpoints."""

    def __init__(
        self,
        *,
        port: int | None = None,
        token: str | None = None,
        state_dir: Path | None = None,
        base_url: str | None = None,
    ) -> None:
        self.port = port if port is not None else get_hub_port()
        self.state_dir = state_dir or get_state_dir()
        self._token = token
        self.base_url = (base_url or f"http://127.0.0.1:{self.port}").rstrip("/")

    @property
    def token(self) -> str:
        if self._token is None:
            self._token = read_token(self.state_dir)
        return self._token

    def health(self, timeout_s: float = 2.0) -> dict[str, Any]:
        """Query `GET /health` on the local Hub."""
        req = urllib.request.Request(f"{self.base_url}/health", method="GET")
        try:
            with urllib.request.urlopen(req, timeout=timeout_s) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except urllib.error.URLError as exc:
            raise HubError(
                "HUB_UNREACHABLE",
                f"Cannot reach Agy Browser Bridge Hub at {self.base_url}: {exc.reason}",
                "Ensure Chrome with Agy Browser Bridge extension and the Hub process are running.",
            ) from exc
        if not isinstance(data, dict) or data.get("ok") is not True:
            raise HubError("HUB_UNHEALTHY", f"Unexpected /health response: {data!r}")
        return data

    def _ipc(self, body: dict[str, Any], timeout_s: float = 45.0) -> dict[str, Any]:
        payload = json.dumps(body).encode("utf-8")
        req = urllib.request.Request(
            f"{self.base_url}/ipc",
            data=payload,
            method="POST",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.token}",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=timeout_s) as resp:
                data = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            raw = exc.read().decode("utf-8", "replace")
            try:
                err_json = json.loads(raw)
                err = err_json.get("error") or {}
                raise HubError(
                    str(err.get("code") or f"HTTP_{exc.code}"),
                    str(err.get("message") or raw),
                    str(err.get("hint") or ""),
                ) from exc
            except (ValueError, AttributeError):
                raise HubError(f"HTTP_{exc.code}", raw or str(exc)) from exc
        except urllib.error.URLError as exc:
            raise HubError(
                "HUB_UNREACHABLE",
                f"Cannot reach Agy Browser Bridge Hub at {self.base_url}: {exc.reason}",
            ) from exc

        if not isinstance(data, dict) or data.get("ok") is not True:
            err = (data or {}).get("error") if isinstance(data, dict) else {}
            err = err if isinstance(err, dict) else {}
            raise HubError(
                str(err.get("code") or "IPC_FAILED"),
                str(err.get("message") or f"Hub IPC failed: {data!r}"),
                str(err.get("hint") or ""),
            )
        return data

    def list_profiles(self) -> list[dict[str, Any]]:
        """Return connected Chrome profile descriptors."""
        resp = self._ipc({"action": "list_profiles"}, timeout_s=10.0)
        result = resp.get("result") or {}
        profiles = result.get("profiles") or []
        return list(profiles)

    def cmd(
        self,
        profile: str | None,
        method: str,
        params: dict[str, Any] | None = None,
        *,
        timeout_ms: int = 35_000,
    ) -> Any:
        """Send an extension command via `/ipc` and return its `result` payload."""
        body: dict[str, Any] = {
            "action": "cmd",
            "method": method,
            "params": params or {},
            "timeoutMs": timeout_ms,
        }
        if profile:
            body["profile"] = profile
        resp = self._ipc(body, timeout_s=max(10.0, timeout_ms / 1000.0 + 15.0))
        return resp.get("result")

    def open_tab(
        self,
        profile: str | None,
        url: str,
        *,
        active: bool = False,
        reuse_if_open: bool = False,
    ) -> dict[str, Any]:
        return self.cmd(
            profile,
            "open_tab",
            {"url": url, "active": active, "reuseIfOpen": reuse_if_open},
        )

    def close_tab(self, profile: str | None, tab_id: int) -> Any:
        return self.cmd(profile, "close_tab", {"tabId": tab_id})

    def activate_tab(
        self,
        profile: str | None,
        tab_id: int,
        *,
        focus_window: bool = False,
    ) -> Any:
        return self.cmd(
            profile,
            "activate_tab",
            {"tabId": tab_id, "focusWindow": focus_window},
        )

    def snapshot(
        self,
        profile: str | None,
        tab_id: int,
        *,
        max_items: int = 150,
    ) -> dict[str, Any]:
        return self.cmd(profile, "snapshot", {"tabId": tab_id, "maxItems": max_items})

    def click(
        self,
        profile: str | None,
        tab_id: int,
        *,
        ref: str | None = None,
        selector: str | None = None,
        x: float | None = None,
        y: float | None = None,
        double_click: bool = False,
    ) -> Any:
        params: dict[str, Any] = {"tabId": tab_id, "doubleClick": double_click}
        if ref is not None:
            params["ref"] = ref
        if selector is not None:
            params["selector"] = selector
        if x is not None:
            params["x"] = x
        if y is not None:
            params["y"] = y
        return self.cmd(profile, "click", params)

    def type_text(
        self,
        profile: str | None,
        tab_id: int,
        *,
        text: str,
        ref: str | None = None,
        selector: str | None = None,
        clear: bool = False,
        slowly: bool = False,
        press_enter: bool = False,
    ) -> Any:
        params: dict[str, Any] = {
            "tabId": tab_id,
            "text": text,
            "clear": clear,
            "slowly": slowly,
            "pressEnter": press_enter,
        }
        if ref is not None:
            params["ref"] = ref
        if selector is not None:
            params["selector"] = selector
        return self.cmd(profile, "type", params)

    def evaluate(
        self,
        profile: str | None,
        tab_id: int,
        expression: str,
        *,
        timeout_ms: int = 20_000,
    ) -> Any:
        res = self.cmd(
            profile,
            "evaluate",
            {"tabId": tab_id, "expression": expression},
            timeout_ms=timeout_ms,
        )
        if isinstance(res, dict) and "value" in res:
            return res["value"]
        return res

    def detach_debugger(
        self,
        profile: str | None,
        tab_id: int | None = None,
    ) -> Any:
        params: dict[str, Any] = {}
        if tab_id is not None:
            params["tabId"] = tab_id
        return self.cmd(profile, "detach_debugger", params)

    def prepare_media_upload(
        self,
        output_path: Path | str,
        *,
        timeout_ms: int = 120_000,
    ) -> dict[str, Any]:
        abs_out = str(Path(output_path).resolve())
        resp = self._ipc(
            {
                "action": "prepare_media_upload",
                "outputPath": abs_out,
                "timeoutMs": timeout_ms,
            },
            timeout_s=15.0,
        )
        return dict(resp.get("result") or {})

    def download_media_url(
        self,
        profile: str | None,
        tab_id: int,
        url: str,
        output_path: Path | str,
        *,
        timeout_ms: int = 120_000,
    ) -> dict[str, Any]:
        """Download an authenticated or `blob:` URL via Hub `session_fetch`."""
        prepared = self.prepare_media_upload(output_path, timeout_ms=timeout_ms)
        return self.cmd(
            profile,
            "download_media_url",
            {
                "tabId": tab_id,
                "url": url,
                "uploadUrl": prepared["uploadUrl"],
                "uploadToken": prepared["uploadToken"],
            },
            timeout_ms=timeout_ms + 10_000,
        )
