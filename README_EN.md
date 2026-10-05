<div align="center">

# 🌌 AURORA Gallery

### Self-Hosted Anime Wallpaper & Character Art Gallery Curator
**A Modern, Responsive, Self-Hosted Anime Wallpaper & Character Art Gallery Curator**

<p align="center">
  <a href="README_EN.md"><img src="https://img.shields.io/badge/Language-English-blue?style=flat-square" alt="English Documentation"></a>
  <a href="README.md"><img src="https://img.shields.io/badge/语言-简体中文-red?style=flat-square" alt="Chinese Documentation"></a>
  <a href="https://fastapi.tiangolo.com"><img src="https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI"></a>
  <a href="https://python.org"><img src="https://img.shields.io/badge/Python-3.11%20%7C%203.12-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python"></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/TailwindCSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="TailwindCSS"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License"></a>
  <a href="#-content-compliance--disclaimer"><img src="https://img.shields.io/badge/Content-SFW%20Strict-emerald?style=flat-square" alt="Content"></a>
</p>

[✨ Features](#-key-features) •
[🚀 Quick Deployment](#-quick-deployment) •
[🛠️ Architecture](#️-technical-architecture) •
[⚙️ Configuration](#️-configuration) •
[📜 Disclaimer](DISCLAIMER.md)

</div>

---

## 📖 Overview

**AURORA Gallery** is a high-performance, self-hosted anime wallpaper and character illustration curation system tailored for art collectors and enthusiasts. Powered by a lightweight asynchronous Python (FastAPI) backend and a modern vanilla frontend stack, it delivers multi-source concurrent crawling, visual perceptual hashing (`pHash`) deduplication across platforms, streaming batch arrivals, invite-code registration, and multi-tenant isolation—all wrapped in a sleek **Liquid Acrylic Glassmorphism** aesthetic.

> [!NOTE]
> This project adheres to technical neutrality. The repository itself **does not host or distribute copyrighted media files**. It is intended strictly for personal offline study, technical research, and aesthetic appreciation. See [DISCLAIMER.md](DISCLAIMER.md).

---

## ✨ Key Features

### 🎨 Fluid Aesthetics & Instant Response
- **Liquid Glassmorphism Aesthetics**: Merges high-tech industrial cyber themes with soft aqua-luminous effects, featuring adaptive dark modes and glowing textures.
- **4K Live Wallpaper Engine**: Embeds 4K video wallpaper backgrounds with instant preference switching and seamless transition masks.
- **Zero-Jitter Rendering (CLS Optimization)**: Skeleton shimmer placeholders based on genuine aspect ratios prevent layout shifts during masonry loading.
- **Deep Mobile Adaptation**: Seamlessly toggle between single-column immersive scroll, two-column magazine view, and compact masonry layouts.

### ⚡ Smart Aggregation & Perceptual Deduplication
- **Authoritative Provider Adapters**: Native support for Safebooru, Danbooru, Yande.re, Zerochan, Pixiv, and Twitter (X).
- **Perceptual Hashing (pHash / dHash)**: 64-bit visual perceptual fingerprinting matches identical artworks across resolutions, minor watermarks, and light crops within milliseconds.
- **Streaming Batch Ingestion**: Progressive polling with Batch Capsule Dividers enables browsing incoming artworks while indexing continues in the background.

### 🔒 Security, Multi-Tenancy & Resource Management
- **JWT Authentication & Tenant Isolation**: Physical data isolation between individual user bookmarks and scraping tasks.
- **Invite Code Anti-Abuse**: Admin backend generates unique single-use invite codes to safeguard public server deployments.
- **SFW Strict Mode**: Sensitive tag filtering ensures a safe and clean art environment.
- **Disk Quotas & Health Telemetry**: Monitors server storage load and thumbnail caches, with one-click cleanup routines and capacity alerts.

---

## 🚀 Quick Deployment

### Method 1: Docker Compose (Recommended)

1. **Clone the repository**:
   ```bash
   git clone https://github.com/krantjohn/aurora-gallery.git
   cd aurora-gallery
   ```

2. **Configure environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env for custom ports, storage paths, etc.
   ```

3. **Start containers**:
   ```bash
   docker-compose up -d
   ```

4. **Access the application**:
   Open `http://localhost:8088` in your browser.
   - Default Administrator: `admin`
   - Default Password: `admin123` *(Please change immediately in Settings after first login)*

---

### Method 2: Bare Metal Deployment (Python 3.11+)

1. **Install dependencies**:
   ```bash
   git clone https://github.com/krantjohn/aurora-gallery.git
   cd aurora-gallery

   python3 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scriptsctivate

   pip install --upgrade pip
   pip install -r requirements.txt
   ```

2. **Initialize configuration**:
   ```bash
   cp .env.example .env
   ```

3. **Launch Uvicorn server**:
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8088 --reload
   ```

---

## 🛠️ Technical Architecture

```mermaid
graph TD
    User["🌐 Web Browser (Tailwind + Lucide)"]
    API["⚡ FastAPI Async Gateway (ASGI)"]
    Auth["🔐 Auth Service (JWT + Passlib)"]
    Task["🔄 TaskManager Async Worker Pool"]
    DB[("💾 SQLite 3 Structured DB")]
    PHash["👁️ Perceptual Hashing Engine (ImageHash)"]
    Storage["📁 Local Storage Mount (/data/anime-gallery)"]
    Remote["🌍 Public Providers (Safebooru / Pixiv / Danbooru / Yande)"]

    User -->|HTTP / REST| API
    API --> Auth
    API --> Task
    Task -->|Async aiohttp crawler| Remote
    Task --> PHash
    PHash --> Storage
    Task --> DB
    Auth --> DB
```

### Core Stack
| Layer | Technology | Details |
| :--- | :--- | :--- |
| **Backend Framework** | FastAPI + Uvicorn | Asynchronous high-performance ASGI, fast routing, auto-docs |
| **Database** | SQLite 3 (WAL Mode) | Lightweight zero-config, embedded concurrency and migrations |
| **Image Deduplication** | Pillow + ImageHash | 64-bit visual perceptual hash (pHash / dHash) |
| **Frontend Presentation** | Vanilla ES6+ / TailwindCSS v4 | Zero bundler overhead, semantic markup, instant First Contentful Paint |
| **Iconography** | Lucide Icons | Clean SVG vector icons |

---

## ⚙️ Configuration

Customizable parameters in `.env`:

| Environment Variable | Default | Description |
| :--- | :--- | :--- |
| `SERVER_HOST` | `0.0.0.0` | Network binding interface |
| `SERVER_PORT` | `8088` | HTTP listening port |
| `ANIME_DATA_DIR` | `/data/anime-gallery` | Root persistent storage mount for media & database |
| `API_SECRET_KEY` | - | Secret key salt for JWT tokens |
| `DEFAULT_SEARCH_LIMIT` | `50` | Default image request batch count |
| `MAX_SEARCH_LIMIT` | `300` | Maximum single-task image ingestion cap |
| `PIXIV_REFRESH_TOKEN` | (Optional) | OAuth refresh token for official Pixiv provider |

---

## ⚖️ Content Compliance & Disclaimer

1. **Non-Commercial Educational Purpose**: This project is intended strictly for personal study, technical research, and aesthetic exploration under fair-use principles. **Commercial redistribution or monetization is prohibited**.
2. **Copyright Notice**: All copyrights of retrieved artworks belong to their original artists and respective rights holders.
3. **Safety Compliance**: This repository enforces strict all-ages content filtering (SFW Strict).

For detailed terms and DMCA notice procedures, see [DISCLAIMER.md](DISCLAIMER.md).

---

## 📄 License

Distributed under the [MIT License](LICENSE).
