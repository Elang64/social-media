import asyncio
import json
import os
from collections import deque
from datetime import datetime
from pathlib import Path
from typing import Any, Dict, List, Optional

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app = FastAPI(title="Unified Social Media Automation Dashboard API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Service base URLs
# ---------------------------------------------------------------------------
FB_LIKE_URL = "http://localhost:8081"
FB_COMMENT_URL = "http://localhost:8000"
TIKTOK_LIKE_URL = "http://localhost:8083"
TIKTOK_COMMENT_URL = "http://localhost:8086"
TIKTOK_VIEW_URL = "http://localhost:8091"  # Host API (view-api.py) — bukan Docker

# ---------------------------------------------------------------------------
# In-memory log buffer
# ---------------------------------------------------------------------------
MAX_LOG_LINES = 200

_log_buffers: dict = {
    "fb_like": deque(maxlen=MAX_LOG_LINES),
    "fb_comment": deque(maxlen=MAX_LOG_LINES),
    "tiktok_like": deque(maxlen=MAX_LOG_LINES),
    "tiktok_comment": deque(maxlen=MAX_LOG_LINES),
    "tiktok_view": deque(maxlen=MAX_LOG_LINES),
    "dashboard": deque(maxlen=MAX_LOG_LINES),
}

_dashboard_subscribers: List[asyncio.Queue] = []

_last_status: dict = {}


def _ts() -> str:
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def _append_log(service: str, level: str, msg: str):
    line = f"{_ts()} [{level}] {msg}"
    if service in _log_buffers:
        _log_buffers[service].append(line)
    # always also append to dashboard
    dash_line = f"{_ts()} [{level}] [{service}] {msg}"
    _log_buffers["dashboard"].append(dash_line)
    # broadcast to dashboard SSE subscribers
    for q in _dashboard_subscribers:
        q.put_nowait(dash_line)


# ---------------------------------------------------------------------------
# Shared async HTTP client
# ---------------------------------------------------------------------------
_client: Optional[httpx.AsyncClient] = None


async def get_client() -> httpx.AsyncClient:
    global _client
    if _client is None or _client.is_closed:
        _client = httpx.AsyncClient(timeout=30.0)
    return _client


@app.on_event("shutdown")
async def shutdown_event():
    global _client
    if _client and not _client.is_closed:
        await _client.aclose()


# ---------------------------------------------------------------------------
# Helper: safe proxy call
# ---------------------------------------------------------------------------
async def proxy_get(url: str, timeout: float = 30.0) -> Dict[str, Any]:
    client = await get_client()
    try:
        resp = await client.get(url, timeout=timeout)
        resp.raise_for_status()
        return resp.json()
    except Exception as exc:
        return {"success": False, "error": str(exc)}


async def proxy_post(url: str, body: Any, timeout: float = 30.0) -> Dict[str, Any]:
    client = await get_client()
    try:
        resp = await client.post(url, json=body, timeout=timeout)
        resp.raise_for_status()
        return resp.json()
    except Exception as exc:
        return {"success": False, "error": str(exc)}


# ---------------------------------------------------------------------------
# GET /api/status — ping all services concurrently
# ---------------------------------------------------------------------------
async def _ping(url: str) -> str:
    client = await get_client()
    try:
        resp = await client.get(url, timeout=3.0)
        return "up" if resp.is_success else "down"
    except Exception:
        return "down"


@app.get("/api/status")
async def api_status():
    global _last_status

    fb_like_task = asyncio.create_task(_ping(f"{FB_LIKE_URL}/api/results"))
    fb_comment_task = asyncio.create_task(_ping(f"{FB_COMMENT_URL}/status"))
    tiktok_like_task = asyncio.create_task(_ping(f"{TIKTOK_LIKE_URL}/status"))
    tiktok_comment_task = asyncio.create_task(_ping(f"{TIKTOK_COMMENT_URL}/status"))
    tiktok_view_task = asyncio.create_task(_ping(f"{TIKTOK_VIEW_URL}/status"))

    results = await asyncio.gather(
        fb_like_task,
        fb_comment_task,
        tiktok_like_task,
        tiktok_comment_task,
        tiktok_view_task,
    )

    service_map = {
        "fb_like": results[0],
        "fb_comment": results[1],
        "tiktok_like": results[2],
        "tiktok_comment": results[3],
        "tiktok_view": results[4],
    }

    for svc, new_status in service_map.items():
        prev = _last_status.get(svc)
        if prev is not None and prev != new_status:
            level = "INFO" if new_status == "up" else "WARNING"
            _append_log(svc, level, f"Service {svc} is now {new_status} (was {prev})")
        _last_status[svc] = new_status

    return {
        "services": {
            "fb_like": {"status": results[0], "port": 8081},
            "fb_comment": {"status": results[1], "port": 8000},
            "tiktok_like": {"status": results[2], "port": 8083},
            "tiktok_comment": {"status": results[3], "port": 8086},
            "tiktok_view": {"status": results[4], "port": 8089},
        }
    }


# ---------------------------------------------------------------------------
# FB Auto-Like endpoints
# ---------------------------------------------------------------------------
@app.post("/api/fb/like")
async def fb_like_run(body: Dict[str, Any] = {}):
    result = await proxy_post(f"{FB_LIKE_URL}/api/run", body)
    if "error" in result:
        _append_log("fb_like", "ERROR", f"Run failed: {result.get('error')}")
    else:
        _append_log("fb_like", "INFO", f"Run triggered: {body}")
    return result


class FbLikeConfig(BaseModel):
    target_url: Optional[str] = None
    max_likes: Optional[int] = None
    min_delay: Optional[float] = None
    max_delay: Optional[float] = None
    headless: Optional[bool] = None


@app.post("/api/fb/like/config")
async def fb_like_config(body: FbLikeConfig):
    result = await proxy_post(f"{FB_LIKE_URL}/api/config", body.dict(exclude_none=True))
    if "error" in result:
        _append_log("fb_like", "ERROR", f"Config update failed: {result.get('error')}")
    else:
        _append_log("fb_like", "INFO", f"Config updated: {body.dict(exclude_none=True)}")
    return result


@app.get("/api/fb/like/accounts")
async def fb_like_accounts():
    return await proxy_get(f"{FB_LIKE_URL}/api/accounts")


@app.get("/api/fb/like/results")
async def fb_like_results():
    return await proxy_get(f"{FB_LIKE_URL}/api/results")


# ---------------------------------------------------------------------------
# FB Auto-Comment endpoints
# ---------------------------------------------------------------------------
class FbCommentBody(BaseModel):
    post_url: str
    headless: Optional[bool] = True
    mode: Optional[str] = None


@app.post("/api/fb/comment")
async def fb_comment_run(body: FbCommentBody):
    result = await proxy_post(f"{FB_COMMENT_URL}/run-autocomment", body.dict(exclude_none=True))
    if "error" in result:
        _append_log("fb_comment", "ERROR", f"Run failed: {result.get('error')}")
    else:
        _append_log("fb_comment", "INFO", f"Comment run started: url={body.post_url}")
    return result


@app.get("/api/fb/comment/status")
async def fb_comment_status():
    return await proxy_get(f"{FB_COMMENT_URL}/status")


@app.get("/api/fb/comment/results")
async def fb_comment_results():
    return await proxy_get(f"{FB_COMMENT_URL}/results")


# ---------------------------------------------------------------------------
# TikTok Auto-Like endpoints
# ---------------------------------------------------------------------------
class TiktokLikeBody(BaseModel):
    url: str
    accounts: List[str]


@app.post("/api/tiktok/like")
async def tiktok_like(body: TiktokLikeBody):
    result = await proxy_post(f"{TIKTOK_LIKE_URL}/like", body.dict())
    if "error" in result:
        _append_log("tiktok_like", "ERROR", f"Run failed: {result.get('error')}")
    else:
        _append_log("tiktok_like", "INFO", f"Like triggered: url={body.url}")
    return result


# ---------------------------------------------------------------------------
# TikTok Auto-Comment endpoints
# ---------------------------------------------------------------------------
class TiktokCommentBody(BaseModel):
    url: str
    accounts: List[str]
    mood: str = "positive"
    context: str = ""
    per_account_comment: bool = True
    custom_prompt: str = ""


@app.post("/api/tiktok/comment")
async def tiktok_comment(body: TiktokCommentBody):
    result = await proxy_post(f"{TIKTOK_COMMENT_URL}/comment", body.dict())
    if "error" in result:
        _append_log("tiktok_comment", "ERROR", f"Run failed: {result.get('error')}")
    else:
        _append_log("tiktok_comment", "INFO", f"Comment triggered: url={body.url}")
    return result


# ---------------------------------------------------------------------------
# TikTok Auto-View endpoints
# ---------------------------------------------------------------------------
class TiktokViewBody(BaseModel):
    url: str
    siklus: int


@app.post("/api/tiktok/view")
async def tiktok_view(body: TiktokViewBody):
    result = await proxy_post(f"{TIKTOK_VIEW_URL}/view", body.dict())
    if "error" in result:
        _append_log("tiktok_view", "ERROR", f"Run failed: {result.get('error')}")
    else:
        _append_log("tiktok_view", "INFO", f"View triggered: url={body.url}, siklus={body.siklus}")
    return result


# ---------------------------------------------------------------------------
# Log endpoints — specific stream routes MUST come before the {service} wildcard
# ---------------------------------------------------------------------------
@app.get("/api/logs/fb_comment/stream")
async def fb_comment_log_stream():
    """Pass-through SSE proxy for http://localhost:8000/stream-logs"""
    async def event_gen():
        client = await get_client()
        try:
            async with client.stream("GET", f"{FB_COMMENT_URL}/stream-logs", timeout=None) as resp:
                async for chunk in resp.aiter_text():
                    if chunk:
                        yield chunk
        except Exception as exc:
            yield f"data: [ERROR] SSE proxy error: {exc}\n\n"
    return StreamingResponse(event_gen(), media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


@app.get("/api/logs/dashboard/stream")
async def dashboard_log_stream():
    """SSE stream of dashboard activity log"""
    queue: asyncio.Queue = asyncio.Queue()
    _dashboard_subscribers.append(queue)

    async def event_gen():
        try:
            # send buffered lines first
            for line in list(_log_buffers["dashboard"]):
                yield f"data: {line}\n\n"
            while True:
                line = await queue.get()
                yield f"data: {line}\n\n"
        finally:
            _dashboard_subscribers.remove(queue)

    return StreamingResponse(event_gen(), media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})


@app.get("/api/logs/{service}")
async def get_logs(service: str, limit: int = 100):
    valid = {"fb_like", "fb_comment", "tiktok_like", "tiktok_comment", "tiktok_view", "dashboard"}
    if service not in valid:
        return {"logs": [], "error": f"Unknown service: {service}"}
    lines = list(_log_buffers[service])
    return {"logs": lines[-limit:]}


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8090, reload=False)
