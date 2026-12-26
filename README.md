<div align="center">

# 🌌 AURORA Gallery · 极光画廊

### 二次元高清壁纸与官方立绘聚合管理系统
**A Modern, Responsive, Self-Hosted Anime Wallpaper & Character Art Gallery Curator**

<p align="center">
  <a href="README_EN.md"><img src="https://img.shields.io/badge/Language-English-blue?style=flat-square" alt="English Documentation"></a>
  <a href="README.md"><img src="https://img.shields.io/badge/语言-简体中文-red?style=flat-square" alt="中文文档"></a>
  <a href="https://fastapi.tiangolo.com"><img src="https://img.shields.io/badge/FastAPI-0.115+-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI"></a>
  <a href="https://python.org"><img src="https://img.shields.io/badge/Python-3.11%20%7C%203.12-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python"></a>
  <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/TailwindCSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="TailwindCSS"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License"></a>
  <a href="#-内容合规与免责声明"><img src="https://img.shields.io/badge/Content-SFW%20Strict-emerald?style=flat-square" alt="Content"></a>
</p>

[✨ 功能特性](#-核心特性) •
[🚀 快速部署](#-快速上手) •
[🛠️ 架构设计](#️-技术架构) •
[⚙️ 配置说明](#️-配置参数) •
[📜 免责声明](DISCLAIMER.md)

</div>

---

## 📖 项目简介

**AURORA Gallery** 是一套专为二次元壁纸爱好者、官方立绘收集者打造的高性能自托管画廊系统。系统采用轻量异步 Python (FastAPI) 后端搭配纯原生现代化前端技术栈，集成了多图源并发聚合检索、视觉感知哈希（pHash）跨平台去重、流式批次上屏、邀请码注册与多用户隔离系统，并在界面上呈现出灵动通透的**液体毛玻璃（Liquid Acrylic Glassmorphism）**未来感视觉风格。

> [!NOTE]
> 本项目遵循技术中立原则，代码库本身**不携带、不分发任何受版权保护的图片文件**。本项目仅供个人离线学习、技术研究与审美收藏使用。详见 [免责声明 (DISCLAIMER.md)](DISCLAIMER.md)。

---

## ✨ 核心特性

### 🎨 灵动视觉与极致响应
- **液体玻璃拟态美学**：融合终末地（Endfield）硬朗科技工业风与阿米娅（Amiya）柔和水色光效，自适应暗色与光泽质感。
- **4K 动态壁纸引擎**：支持内嵌 4K 动态视频壁纸背景，可在控制面板中秒级无缝切换偏好，配备无感过渡蒙版。
- **零抖动渲染（CLS 优化）**：基于图片真实宽高比预设弹性骨架屏（Skeleton Shimmer），瀑布流排版彻底告别图片加载挤压。
- **移动端深度适配**：支持单列大图沉浸画卷、双列杂志卡片、紧凑瀑布流多形态自由切换，手机端操作顺畅如原生 App。

### ⚡ 智能聚合与智能去重
- **主流开放图源适配**：原生支持 Safebooru, Danbooru, Yande.re, Zerochan, Pixiv, Twitter (X) 等权威公开二次元站点。
- **感知哈希跨源去重**：基于 `pHash` / `dHash` 图像视觉指纹算法，在毫秒内比对不同分辨率、不同水印或轻微剪裁的同源作品，精准剔除重复项。
- **流式分批实时入库**：采用渐进式轮询与分批胶囊分界线（Batch Capsule Divider），抓取进行的同时即可流畅浏览已入库图片。

### 🔒 安全隔离与多租户权限
- **JWT 身份认证与数据隔离**：普通用户间收藏夹、抓取任务完全物理隔离，互不干扰。
- **邀请码防滥用机制**：支持管理员后台一键生成专属邀请码，防止公开部署时被恶意刷量。
- **严格全年龄（SFW）模式**：移除非全年龄向内容，内置敏感标签词表，打造纯净健康的艺术壁纸库。
- **磁盘配额与健康监控**：实时监测服务器硬盘负载与缓存占用，支持一键清空临时抓取与空间预警。

---

## 🚀 快速上手

### 方式一：Docker Compose（推荐，一行命令启动）

1. **克隆代码仓库**
   ```bash
   git clone https://github.com/krantjohn/aurora-gallery.git
   cd aurora-gallery
   ```

2. **配置环境变量**
   ```bash
   cp .env.example .env
   # 按需修改 .env 中的配置（如端口、数据目录等）
   ```

3. **启动容器**
   ```bash
   docker-compose up -d
   ```

4. **访问系统**
   在浏览器中打开：`http://localhost:8088`
   - 默认管理员账号：`admin`
   - 默认初始密码：`admin123`（初次登录后请在设置面板中立即修改）

---

### 方式二：裸机本地部署（Python 3.11+）

1. **安装环境依赖**
   ```bash
   # 克隆项目
   git clone https://github.com/krantjohn/aurora-gallery.git
   cd aurora-gallery

   # 创建 Python 虚拟环境
   python3 -m venv venv
   source venv/bin/activate  # Windows 用户运行: venv\Scriptsctivate

   # 安装依赖
   pip install --upgrade pip
   pip install -r requirements.txt
   ```

2. **初始化配置**
   ```bash
   cp .env.example .env
   ```

3. **启动 Uvicorn 服务**
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8088 --reload
   ```

---


## 🖥️ 使用说明与访问入口

1. 按上文「快速上手」启动服务后，在浏览器访问 `http://localhost:8088`（远程服务器请将 `localhost` 替换为服务器 IP 或域名）。
2. **登录与账号**：系统具备多用户与权限隔离体系（路由见 `api/auth.py`、`api/google_auth.py`），首次部署后请在登录页注册/登录管理员账号，并在 `.env` 中配置好加密密钥。
3. **检索与抓取**：在画廊页输入角色名、作品名或标签发起检索，后端会并行聚合多个图站数据源（`providers/` 内置 Danbooru、Safebooru、Yande.re、Pixiv、Zerochan、Twitter、Google Photos 等，以界面实际启用项为准），并在入库时通过感知哈希（pHash）自动去除高相似图片。
4. **收藏与管理**：支持图片灯箱预览、收藏夹整理、角色分类浏览与存储统计查看（对应接口前缀 `/api/images`、`/api/characters`、`/api/storage`、`/api/tasks`）。
5. **内容安全**：默认启用 SFW 过滤，请勿用于商业用途或分发违规内容。

### 效果展示

> 当前仓库未附带后台界面截图，以下为仓库自带的内置壁纸/背景素材预览（`static/wallpapers/`）：

| 预览素材 A | 预览素材 B |
| :---: | :---: |
| ![预览素材 A](static/wallpapers/amiya_preview.jpg) | ![预览素材 B](static/wallpapers/arona_preview.jpg) |

## 🛠️ 技术架构

```mermaid
graph TD
    User["🌐 浏览器 Web 客户端 (Tailwind + Lucide)"]
    API["⚡ FastAPI 异步网关 (ASGI)"]
    Auth["🔐 Auth 服务 (JWT + 密码散列)"]
    Task["🔄 TaskManager 并发调度池"]
    DB[("💾 SQLite 3 结构化数据库")]
    PHash["👁️ 感知哈希去重引擎 (ImageHash)"]
    Storage["📁 本地存储挂载点 (/data/anime-gallery)"]
    Remote["🌍 公开图源 (Safebooru / Pixiv / Danbooru / Yande)"]

    User -->|HTTP / REST| API
    API --> Auth
    API --> Task
    Task -->|异步 aiohttp 抓取| Remote
    Task --> PHash
    PHash --> Storage
    Task --> DB
    Auth --> DB
```

### 核心技术栈
| 层次 | 选用技术 | 说明 |
| :--- | :--- | :--- |
| **后端框架** | FastAPI + Uvicorn | 异步高性能 ASGI，极速路由与自动文档 |
| **数据库** | SQLite 3 (WAL 模式) | 轻量免运维，内嵌并发优化与自动版本迁移 |
| **图像去重** | Pillow + ImageHash | 64-bit 视觉感知哈希（pHash / dHash） |
| **前端呈现** | 原生 ES6+ / TailwindCSS v4 | 无繁重打包依赖，现代语义化与极速首屏加载 |
| **图标库** | Lucide Icons | 矢量清爽线性图标 |

---

## ⚙️ 配置参数

在根目录 `.env` 文件中可自定义如下运行参数：

| 环境变量 | 默认值 | 说明 |
| :--- | :--- | :--- |
| `HOST` | `0.0.0.0` | 监听网络接口（`config.py` 读取 `HOST`） |
| `PORT` | `8088` | HTTP 服务端口（`config.py` 与 `docker-compose.yml` 实际使用 `PORT`） |
| `ANIME_DATA_DIR` | `/data/anime-gallery` | 本地媒体与数据库持久化挂载根目录 |
| `SECRET_KEY` / 鉴权配置 | - | 用于生成 JWT Token 的密钥（详见 `api/auth.py` 与 `config.py`，首次部署请设置强随机值） |
| `DEFAULT_SEARCH_LIMIT` | `100` | 单次任务默认请求图片数（代码默认值见 `config.py`） |
| `MAX_SEARCH_LIMIT` | `300` | 单次抓取最大上限 |
| `PIXIV_REFRESH_TOKEN` | (可选) | 若需要使用 Pixiv 官方源，可在此配置 Refresh Token |

---

## ⚖️ 内容合规与免责声明

1. **非商业用途**：本项目为非盈利个人学习与技术探索项目，遵循《中华人民共和国著作权法》第二十四条及相关合理使用规定，**严禁用于任何商业盈利、付费订阅或违规分发**。
2. **版权声明**：本系统检索呈现的所有作品著作权均属于原作者、画师及其官方版权方。
3. **内容安全**：本开源仓库已严格实施全年龄安全过滤（SFW Strict）。

完整法律条款与 DMCA 侵权投诉流程请参阅 [DISCLAIMER.md](DISCLAIMER.md)。

---

## 📄 开源许可证

本项目采用 [MIT License](LICENSE) 开源许可协议发布。
