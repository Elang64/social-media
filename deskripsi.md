# Deskripsi Pekerjaan PKL
## Unified Social Media Automation Dashboard

---

## 1. Tahapan Langkah Kerja Awal

### 1.1 Analisis Sistem yang Ada
Sebelum memulai pengembangan, dilakukan analisis terhadap seluruh service automation yang sudah berjalan di lingkungan produksi. Ditemukan 7 service terpisah yang masing-masing berdiri sendiri tanpa antarmuka terpusat:

| Service | Port | Kondisi Awal |
|---|---|---|
| RDA FB Auto-Like | 8081 | Berjalan stabil |
| RDA FB Auto-Comment | 8000 | Berjalan, AI Groq + Gemini fallback |
| TikTok Auto-Like BE | 8083 | Berjalan stabil |
| TikTok Auto-Like FE | 8084 | Berjalan stabil |
| TikTok Auto-Comment BE | 8086 | Berjalan, akun ter-flag |
| TikTok Auto-View V2 (USB) | 8089 | Berjalan, butuh perangkat USB |
| Nginx Reverse Proxy | 80/443 | Berjalan stabil |

Masalah utama: setiap service dioperasikan secara manual via terminal atau browser terpisah, tidak ada satu tempat untuk memantau dan menjalankan semua service sekaligus.

### 1.2 Perencanaan Solusi
Disepakati untuk membangun **Unified Dashboard** dengan arsitektur:
- **Frontend**: React + Vite + TypeScript + Tailwind CSS (port 3000 dev / 8080 prod)
- **Backend**: Python FastAPI sebagai proxy/orchestrator (port 8090)
- **Deployment**: Docker Compose + Nginx

### 1.3 Persiapan Lingkungan
- Inisialisasi folder `Automatic-SocialMedia/` sebagai project baru
- Setup Git repository dan hubungkan ke GitHub (`Elang64/social-media`)
- Konfigurasi `.gitignore` untuk mengecualikan `node_modules/`, `dist/`, `__pycache__/`

---

## 2. Alat dan Teknologi yang Digunakan

### Frontend
| Teknologi | Versi | Fungsi |
|---|---|---|
| React | 18.2.0 | UI framework |
| TypeScript | 5.3.3 | Type safety |
| Vite | 5.1.0 | Build tool & dev server |
| Tailwind CSS | 3.4.1 | Utility-first styling |
| react-icons | 5.7.0 | Icon library (FaFacebook, SiTiktok, dll) |
| react-router-dom | 6.22.0 | Client-side routing |

### Backend
| Teknologi | Versi | Fungsi |
|---|---|---|
| Python | 3.11 | Runtime |
| FastAPI | 0.111.0 | Web framework |
| uvicorn | 0.29.0 | ASGI server |
| httpx | 0.27.0 | Async HTTP client untuk proxy |
| pydantic | - | Request body validation |

### Infrastructure
| Teknologi | Fungsi |
|---|---|
| Docker & Docker Compose | Containerisasi dashboard |
| Nginx | Reverse proxy + serve static files |
| Git + GitHub | Version control |
| uiautomator2 | Otomasi Android via USB (Auto-View V2) |
| ADB (Android Debug Bridge) | Koneksi perangkat Android |

---

## 3. Proses Pengerjaan

### 3.1 Pembangunan Backend (FastAPI, port 8090)

Backend berfungsi sebagai **proxy orchestrator** — menerima request dari dashboard frontend, meneruskannya ke masing-masing service, dan mengembalikan hasilnya.

**Endpoint yang dibangun:**

| Method | Path | Diteruskan ke |
|---|---|---|
| GET | `/api/status` | Ping semua 5 service secara concurrent |
| POST | `/api/fb/like` | `:8081/api/run` |
| POST | `/api/fb/like/config` | `:8081/api/config` |
| GET | `/api/fb/like/results` | `:8081/api/results` |
| POST | `/api/fb/comment` | `:8000/run-autocomment` |
| GET | `/api/fb/comment/status` | `:8000/status` |
| POST | `/api/tiktok/like` | `:8083/like` |
| POST | `/api/tiktok/comment` | `:8086/comment` |
| POST | `/api/tiktok/view` | `:8091/view` (host API) |
| GET | `/api/logs/{service}` | Buffer log in-memory per service |
| GET | `/api/logs/fb_comment/stream` | SSE proxy dari `:8000/stream-logs` |
| GET | `/api/logs/dashboard/stream` | SSE activity log dashboard |

**Fitur tambahan backend:**
- In-memory log buffer (deque, 200 baris per service) — otomatis terisi setiap ada action
- CORS terbuka untuk semua origin
- Semua error downstream ditangkap dan dikembalikan sebagai `{"success": false, "error": "..."}` — tidak ada 500 yang tidak tertangani

### 3.2 Pembangunan Frontend (React)

**Struktur halaman:**
```
/              → Dashboard — status card semua service
/fb/like       → FB Auto-Like — config form + run + results
/fb/comment    → FB Auto-Comment — form + SSE live log
/tiktok/like   → TikTok Auto-Like — form + browser status
/tiktok/comment → TikTok Auto-Comment — form (dengan warning akun ter-flag)
/tiktok/view   → TikTok Auto-View V2 — form (dengan warning USB)
/logs          → Logs — semua service log dalam satu halaman (tab)
```

**Komponen utama yang dibangun:**
- `Sidebar.tsx` — navigasi dengan react-icons, section Facebook (biru) dan TikTok (pink)
- `ServiceCard.tsx` — card status service dengan glow effect per kondisi
- `LogPanel.tsx` — panel log dengan auto-scroll, warna per severity, tombol clear
- `useStatus.ts` — hook polling `GET /api/status` tiap 10 detik
- `useLogs.ts` — hook polling log tiap 5 detik
- `useSSELogs.ts` — hook SSE untuk live log real-time

**Desain UI:**
- Glassmorphism: `backdrop-blur-xl`, `bg-white/5`, `border border-white/10`
- Background: dark gradient `#0a0a1a → #0d1117`
- Layout per halaman: **split dua kolom** — form di kiri, log panel di kanan
- Accent color: biru untuk Facebook, pink/merah untuk TikTok

### 3.3 Penanganan Kasus Khusus: TikTok Auto-View V2

Ditemukan masalah arsitektur: script Auto-View V2 menggunakan ADB untuk mengontrol HP via USB, sehingga tidak bisa dijalankan dari dalam Docker container. Solusi yang diterapkan:

1. Dibuat `view-api.py` — FastAPI kecil yang berjalan di **host** (bukan Docker) pada port 8091
2. `view-api.py` menerima request `{ url, siklus }`, cek koneksi ADB, lalu jalankan `tiktok_mobile.py` via subprocess
3. Dashboard backend (`port 8090`) diubah untuk proxy ke `localhost:8091` (host API) bukan ke Docker container

**Alur akhir:**
```
FE → POST /api/tiktok/view (8090)
   → proxy ke localhost:8091/view (view-api.py di host)
   → subprocess python3 tiktok_mobile.py <url> <siklus>
   → uiautomator2 → ADB → HP USB → TikTok
```

### 3.4 Perbaikan Script Auto-View

Script `tiktok_mobile.py` diperbarui ke versi terbaru (`auto-views-script-v2`) yang memiliki perbaikan:
- Tidak ada gesture saat menonton (mencegah video ter-pause tidak sengaja)
- Deteksi dan resume pause otomatis (`sedang_pause()` + `resume_kalau_pause()`)
- Support argumen CLI: `python3 tiktok_mobile.py <url> <siklus>`

---

## 4. Pengujian Sistem

### 4.1 Pengujian Backend

| Test | Metode | Hasil |
|---|---|---|
| TypeScript compile | `npx tsc --noEmit` | ✅ 0 error |
| Production build | `npm run build` | ✅ 210 kB bundle, 0 error |
| Endpoint `/api/status` | Manual curl | ✅ Return status semua service |
| Proxy FB Comment | POST `/api/fb/comment` | ✅ Diteruskan ke port 8000 |
| Proxy TikTok View | POST `/api/tiktok/view` | ✅ Diteruskan ke port 8091 |
| Error handling | Service dimatikan | ✅ Return `{"success": false}` bukan 500 |

### 4.2 Pengujian Frontend

| Test | Hasil |
|---|---|
| Status polling tiap 10 detik | ✅ Card update otomatis |
| Log panel SSE (FB Comment) | ✅ Live stream dari port 8000 |
| Log panel polling (service lain) | ✅ Update tiap 5 detik |
| Split layout (form + log) | ✅ Log panel sticky di kanan |
| Warning banner akun ter-flag | ✅ Muncul di TikTok Comment & View |
| Warning banner USB | ✅ Muncul di TikTok View |
| Responsive sidebar navigation | ✅ Active state per route |

### 4.3 Pengujian Auto-View V2

| Test | Hasil |
|---|---|
| ADB device detection | ✅ Terdeteksi via `adb devices` |
| Script via CLI | ✅ `python3 tiktok_mobile.py <url> 5` berjalan 5/5 siklus |
| view-api.py endpoint | ✅ Menerima `{ url, siklus }`, menjalankan subprocess |
| Resume pause otomatis | ✅ Terdeteksi dan di-resume saat video pause |

### 4.4 Pengujian Deployment

| Test | Hasil |
|---|---|
| `docker compose up --build` | ✅ Semua container naik |
| Dashboard akses di port 8080 | ✅ Nginx serve React build |
| Nginx proxy `/api/` ke backend | ✅ Request diteruskan |
| Backend reach service existing | ✅ via `network_mode: host` |

---

## 5. Data Hasil Pekerjaan Akhir

### 5.1 File yang Dihasilkan

```
Automatic-SocialMedia/
├── backend/
│   ├── main.py              ← FastAPI proxy dashboard (14 endpoint)
│   ├── requirements.txt     ← fastapi, uvicorn, httpx, pydantic
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── App.tsx          ← Routing + layout utama
│   │   ├── components/
│   │   │   ├── Sidebar.tsx      ← Navigasi glassmorphism + react-icons
│   │   │   ├── ServiceCard.tsx  ← Card status per service
│   │   │   └── LogPanel.tsx     ← Panel log auto-scroll + color-coded
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx    ← Status semua service
│   │   │   ├── FbLike.tsx       ← FB Auto-Like
│   │   │   ├── FbComment.tsx    ← FB Auto-Comment + SSE log
│   │   │   ├── TikTokLike.tsx   ← TikTok Auto-Like + browser status
│   │   │   ├── TikTokComment.tsx← TikTok Auto-Comment
│   │   │   ├── TikTokView.tsx   ← TikTok Auto-View V2
│   │   │   └── Logs.tsx         ← Semua log dalam satu halaman
│   │   └── hooks/
│   │       ├── useStatus.ts     ← Polling status hook
│   │       ├── useLogs.ts       ← Polling log hook
│   │       └── useSSELogs.ts    ← SSE live log hook
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── Dockerfile
├── docker-compose.yml
├── nginx.conf
├── README.md
└── deskripsi.md             ← (file ini)

automation-final/views-tiktok-v2/
├── view-api.py              ← Host API baru (port 8091, subprocess ke tiktok_mobile.py)
└── source/
    ├── main.py              ← Diperbarui: terima url + siklus dari request body
    └── tiktok_mobile.py     ← Script Auto-View V2 (fix pause + CLI args)
```

### 5.2 Ringkasan Kontribusi

| Komponen | Deskripsi | Status |
|---|---|---|
| Dashboard Backend | FastAPI proxy 14 endpoint, in-memory log buffer, SSE stream | ✅ Selesai |
| Dashboard Frontend | React 7 halaman, glassmorphism UI, react-icons, split layout | ✅ Selesai |
| Log System | LogPanel, useLogs, useSSELogs, halaman Logs terpadu | ✅ Selesai |
| Auto-View V2 Fix | view-api.py host, main.py terima body, routing dari 8088 → 8091 | ✅ Selesai |
| Docker & Nginx | docker-compose.yml, nginx.conf, Dockerfile BE + FE | ✅ Selesai |
| Git & CI | Repository GitHub, .gitignore bersih, semua commit terdokumentasi | ✅ Selesai |

### 5.3 Metrik Teknis

| Metrik | Nilai |
|---|---|
| Jumlah halaman dashboard | 7 halaman |
| Jumlah endpoint backend | 14 endpoint |
| Bundle size frontend (gzip) | 64 kB |
| TypeScript errors | 0 |
| Service yang terintegrasi | 5 service |
| Port yang dikelola dashboard | 8090 (BE), 8080 (FE prod), 3000 (FE dev), 8091 (view host API) |

### 5.4 Kendala dan Solusi

| Kendala | Solusi |
|---|---|
| Auto-View V2 butuh ADB (tidak bisa di Docker) | Buat `view-api.py` di host (port 8091), backend proxy ke sana |
| Dashboard backend proxy ke port 8088 (v1 lama) | Update `TIKTOK_VIEW_URL` ke `localhost:8091` |
| `node_modules` ter-track di Git | `git rm --cached` + perbaiki `.gitignore` |
| Nested Git repository (`automation-final` di dalam repo luar) | Jalankan commit dari masing-masing repo secara terpisah |
| Status card selalu `unknown` | Fix `useStatus.ts` — baca `data.services.<key>.status` bukan `data.<key>` |
