# Review — Unified Social Media Automation Dashboard

## Requirement Checklist

| # | Requirement | Result |
|---|---|---|
| 1 | `backend/main.py` — valid Python FastAPI | ✅ Pass |
| 1a | `GET /api/status` returning health of all 5 services | ✅ Pass |
| 1b | `POST /api/fb/like` | ✅ Pass |
| 1c | `POST /api/fb/comment` | ✅ Pass |
| 1d | `POST /api/tiktok/like` | ✅ Pass |
| 1e | `POST /api/tiktok/comment` | ✅ Pass |
| 1f | `POST /api/tiktok/view` | ✅ Pass |
| 1g | `GET /api/logs/{service}` | ✅ Pass |
| 1h | CORS middleware | ✅ Pass |
| 1i | httpx for async proxying | ✅ Pass |
| 1j | Graceful error handling (no 500 on service-down) | ✅ Pass — `proxy_post`/`proxy_get` catch all exceptions and return `{"success": false, "error": "..."}` |
| 2 | `backend/requirements.txt` with fastapi, uvicorn, httpx | ✅ Pass |
| 3 | `frontend/src/App.tsx` with Sidebar + all 6 routes | ✅ Pass |
| 4a | `pages/Dashboard.tsx` | ✅ Pass |
| 4b | `pages/FbLike.tsx` | ✅ Pass |
| 4c | `pages/FbComment.tsx` | ✅ Pass |
| 4d | `pages/TikTokLike.tsx` | ✅ Pass |
| 4e | `pages/TikTokComment.tsx` | ✅ Pass |
| 4f | `pages/TikTokView.tsx` | ✅ Pass |
| 5 | `frontend/src/components/Sidebar.tsx` with navigation | ✅ Pass |
| 6 | `frontend/src/hooks/useStatus.ts` polling every 10 s | ⚠️ **See Blocker B-1** |
| 7 | `docker-compose.yml` | ✅ Pass |
| 8 | `nginx.conf` | ✅ Pass |
| 9 | `README.md` | ✅ Pass |
| 10 | Nothing in `automation-final/` modified | ✅ Pass — no files touched |

---

## Blockers

### B-1 — `useStatus.ts`: wrong JSON path causes all statuses to show "Unknown" permanently

**File:** `frontend/src/hooks/useStatus.ts`, lines 33–38

**Evidence:**

The backend `/api/status` endpoint returns this shape (confirmed in `backend/main.py` lines 93–101):

```json
{
  "services": {
    "fb_like":       {"status": "up",   "port": 8081},
    "fb_comment":    {"status": "down", "port": 8000},
    "tiktok_like":   {"status": "up",   "port": 8083},
    "tiktok_comment":{"status": "down", "port": 8086},
    "tiktok_view":   {"status": "up",   "port": 8089}
  }
}
```

`useStatus.ts` reads the response like this:

```ts
setStatus({
  fb_like:       data.fb_like       ?? 'unknown',
  fb_comment:    data.fb_comment    ?? 'unknown',
  tiktok_like:   data.tiktok_like   ?? 'unknown',
  tiktok_comment:data.tiktok_comment?? 'unknown',
  tiktok_view:   data.tiktok_view   ?? 'unknown',
})
```

`data.fb_like` is always `undefined` because the keys live under `data.services`, not at the root. Every `?? 'unknown'` fallback fires unconditionally, so the Dashboard always shows every service as "Unknown" regardless of actual service health.

**User-visible consequence:** The Dashboard's service-status cards never reflect real state; the core monitoring feature of the dashboard does not work.

**Correction:** Change the five reads to use the correct path and field:

```ts
const s = data.services
setStatus({
  fb_like:        s.fb_like?.status        ?? 'unknown',
  fb_comment:     s.fb_comment?.status     ?? 'unknown',
  tiktok_like:    s.tiktok_like?.status    ?? 'unknown',
  tiktok_comment: s.tiktok_comment?.status ?? 'unknown',
  tiktok_view:    s.tiktok_view?.status    ?? 'unknown',
})
```

---

## Verdict

**CHANGES_REQUESTED** — one blocker (B-1) must be fixed before approval.
