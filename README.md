# RDA Social Media Automation Dashboard

Unified dashboard that aggregates all RDA social media automation services into a single React + Python interface.

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Existing Services (host)              │
│                                                         │
│  FB Auto-Like        :8081   ✅ Stable                  │
│  FB Auto-Comment     :8000   ✅ Groq + Gemini fallback  │
│  TikTok Auto-Like BE :8083   ✅ Stable                  │
│  TikTok Auto-Like FE :8084   ✅ Stable                  │
│  TikTok Auto-Comment :8086   ⚠️  Account flagged        │
│  TikTok Auto-View V2 :8089   ⚠️  Requires USB device   │
└────────────────────────┬────────────────────────────────┘
                         │ HTTP (localhost)
                         ▼
            ┌────────────────────────┐
            │  Dashboard Backend     │
            │  Python / FastAPI      │
            │  port 8090             │
            └────────────┬───────────┘
                         │ /api/  (proxy)
                         ▼
            ┌────────────────────────┐
            │  Dashboard Frontend    │
            │  React + Nginx         │
            │  port 8080 (host)      │
            └────────────────────────┘
```

---

## Prerequisites

The existing automation services must already be running from `automation-final/` before starting this dashboard.

| Service | Directory | Port |
|---|---|---|
| RDA FB Auto-Like | `autolike/backend` | 8081 |
| RDA FB Auto-Comment | `autocomment` | 8000 |
| TikTok Auto-Like BE | `autotiktok` | 8083 |
| TikTok Auto-Like FE | `autotiktok-fe` | 8084 |
| TikTok Auto-Comment BE | `autocomment-tiktok` | 8086 |
| TikTok Auto-Comment FE | `fe-acm-tiktok` | 8087 |
| TikTok Auto-View V2 | `views-tiktok-v2` | 8089 |
| Nginx Reverse Proxy | `nginx-proxy-default.conf` | 80/443 |
| **Dashboard Backend** | `Automatic-SocialMedia/backend` | **8090** |
| **Dashboard Frontend** | `Automatic-SocialMedia/frontend` | **8080** |

---

## Development Setup

### Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8090
```

Backend runs at http://localhost:8090.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend dev server runs at http://localhost:3000. It proxies `/api/` to `localhost:8090` (configure in `vite.config.ts`).

---

## Production (Docker)

```bash
docker compose up --build -d
```

Access the dashboard at **http://localhost:8080**.

To stop:

```bash
docker compose down
```

### How the Docker networking works

- `dashboard-backend` uses `network_mode: host` so it can reach the existing services on `localhost` ports (8081, 8000, 8083, 8086, 8089).
- `dashboard-frontend` (Nginx) proxies `/api/` to `host.docker.internal:8090`.
  - On **Docker Desktop (Windows/Mac)** `host.docker.internal` is available automatically.
  - On **Linux** the `extra_hosts: host.docker.internal:host-gateway` entry in `docker-compose.yml` provides the same alias.

---

## Dashboard Backend — API Endpoints

| Method | Path | Body | Proxied to | Notes |
|---|---|---|---|---|
| `GET` | `/api/health` | — | — | Dashboard health check |
| `POST` | `/api/fb/like` | `{ "url": "...", "headless": true }` | `:8081` | FB Auto-Like |
| `POST` | `/api/fb/comment` | `{ "url": "...", "mode": "auto", "headless": true }` | `:8000/run-autocomment` | FB Auto-Comment (Groq→Gemini) |
| `POST` | `/api/tiktok/like` | `{ "url": "..." }` | `:8083` | TikTok Auto-Like |
| `POST` | `/api/tiktok/comment` | `{ "url": "...", ... }` | `:8086` | TikTok Auto-Comment ⚠️ |
| `POST` | `/api/tiktok/view` | `{ "url": "...", "siklus": 5 }` | `:8089/view` | TikTok Auto-View ⚠️ USB required |
| `GET` | `/api/status` | — | all services | Aggregate health of all services |

---

## Notes

- **TikTok Auto-Comment** (`autocomment-tiktok`, port 8086) — the account is flagged; comments are submitted but do not appear publicly.
- **TikTok Auto-View V2** (`views-tiktok-v2`, port 8089) — requires a physical Android device connected via USB. The endpoint will return an error if no device is detected.
- **AI priority** for FB Auto-Comment: Groq is used first; Gemini is the fallback. This is handled inside `bot.py` in the `autocomment` service, not in this dashboard.
- Do not modify anything inside `automation-final/` — those services are independent and stable.
