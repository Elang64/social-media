import asyncio
import json
import os
from pathlib import Path
from typing import Any, Dict, List, Optional

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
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
TIKTOK_VIEW_URL = "http://localhost:8089"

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
    return await proxy_post(f"{FB_LIKE_URL}/api/run", body)


class FbLikeConfig(BaseModel):
    target_url: Optional[str] = None
    max_likes: Optional[int] = None
    min_delay: Optional[float] = None
    max_delay: Optional[float] = None
    headless: Optional[bool] = None


@app.post("/api/fb/like/config")
async def fb_like_config(body: FbLikeConfig):
    return await proxy_post(f"{FB_LIKE_URL}/api/config", body.dict(exclude_none=True))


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
    return await proxy_post(f"{FB_COMMENT_URL}/run-autocomment", body.dict(exclude_none=True))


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
    return await proxy_post(f"{TIKTOK_LIKE_URL}/like", body.dict())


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
    return await proxy_post(f"{TIKTOK_COMMENT_URL}/comment", body.dict())


# ---------------------------------------------------------------------------
# TikTok Auto-View endpoints
# ---------------------------------------------------------------------------
class TiktokViewBody(BaseModel):
    url: str
    siklus: int


@app.post("/api/tiktok/view")
async def tiktok_view(body: TiktokViewBody):
    return await proxy_post(f"{TIKTOK_VIEW_URL}/view", body.dict())


# ---------------------------------------------------------------------------
# GET /api/logs/{service}
# ---------------------------------------------------------------------------
FB_LIKE_RESULTS_PATH = Path(
    r"c:\Documents\.PKL\Automatic-Sos\automation-final\autolike\backend\results.json"
)

LOG_SERVICES = {"fb_like", "fb_comment", "tiktok_like", "tiktok_comment", "tiktok_view"}


@app.get("/api/logs/{service}")
async def get_logs(service: str):
    if service not in LOG_SERVICES:
        return {"service": service, "lines": [], "note": "Unknown service"}

    if service == "fb_like":
        if FB_LIKE_RESULTS_PATH.exists():
            try:
                data = json.loads(FB_LIKE_RESULTS_PATH.read_text(encoding="utf-8"))
                return {"service": service, "data": data}
            except Exception as exc:
                return {"service": service, "lines": [], "note": f"Failed to read results.json: {exc}"}
        return {"service": service, "lines": [], "note": "No log file found"}

    if service == "fb_comment":
        return await proxy_get(f"{FB_COMMENT_URL}/results")

    if service == "tiktok_like":
        return {"service": service, "note": "Check Docker logs for autotiktok-be container"}

    if service == "tiktok_comment":
        return {"service": service, "note": "Check Docker logs for autocomment-tiktok-be container"}

    if service == "tiktok_view":
        return {"service": service, "note": "Check Docker logs for views-tiktok-be container"}

    return {"service": service, "lines": [], "note": "No log file found"}


# ---------------------------------------------------------------------------
# Entry point
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=8090, reload=False)
