# 🚀 Antigravity Project Brief: YT Downloader Pro

**System Role:** Senior Full-Stack Developer
**Objective:** Build a local-first, zero-config YouTube Video & Thumbnail downloader using React and Node.js.

---

## 🛠 Project Architecture
- **Frontend:** React (Vite) + Tailwind CSS
- **Backend:** Node.js (Express)
- **Core Engine:** `ytdlp-nodejs` + `ffmpeg-static` (Zero-install binaries)

---

## 📋 Implementation Steps

### 1. Workspace Setup
- Initialize two folders: `/frontend` and `/backend`.
- In `/backend`, install: `express`, `cors`, `ytdlp-nodejs`, `ffmpeg-static`.
- In `/frontend`, install: `axios`, `tailwindcss`.

### 2. Backend Logic (`backend/index.js`)
- **Metadata Engine:** Create an `/api/info` endpoint.
    - Input: `url` (YouTube link).
    - Logic: Use `ytdlp.getInfoAsync()` to get the title.
    - Logic: Extract Video ID and return `maxresdefault.jpg` URL from YouTube's i.ytimg.com CDN.
- **Download Engine:** Create an `/api/download` endpoint.
    - Input: `url`, `title`.
    - Logic: Set header `Content-Disposition` to `attachment; filename="video.mp4"`.
    - Technical Requirement: Use `ffmpeg-static` path to merge `bestvideo[ext=mp4]+bestaudio[ext=m4a]`.
    - Stream the output directly to the response.

### 3. Frontend UI (`frontend/src/App.jsx`)
- **Layout:** Dark mode (Slate-900), clean centered input, and a high-fidelity preview card.
- **Features:**
    - **Analysis:** Fetch and display thumbnail/title upon link entry.
    - **Video Download:** Direct link to backend streaming endpoint.
    - **Thumbnail Download:** Fetch the image as a `blob` and trigger a `window.URL.createObjectURL` download to ensure it saves as a file.

### 4. Developer Experience (Zero-Config)
- Ensure all logic references `node_modules` binaries. No system-level `PATH` dependencies allowed.

---

## 🤖 Instructions for Antigravity Agent
1. **Initialize** the project structure and install all dependencies.
2. **Generate** the backend code first and verify the API with a test URL.
3. **Build** the React UI with Tailwind responsive classes.
4. **Link** the two using a proxy or explicit local URLs (`localhost:5000`).
5. **Run** the development environment and provide the local access links.
