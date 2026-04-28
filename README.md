# 🎥 YT DOWNLOADER

A high-fidelity YouTube video extraction engine with support for 1080p, metadata indexing, and batch processing.

## 🚀 Quick Start (Windows)

The easiest way to get started is to use the automated setup script:

1.  **Run `setup.bat`**: Double-click the `setup.bat` file in the root directory for the first-time setup (installs Node.js and dependencies).
2.  **Run `YT Downloader.bat`**: Double-click the `YT Downloader.bat` file to launch the application instantly.

## 🛠️ Manual Installation

If you prefer to set up the system manually:

1.  **Install Dependencies**:
    ```bash
    npm run install:all
    ```
2.  **Start Application**:
    ```bash
    npm run yt
    ```
    - Client: `http://localhost:5173`
    - Server: `http://localhost:5001`

## ✨ Features

- **1080p High Fidelity**: Forces the highest bitrate 1080p stream discovery.
- **Proper Muxing**: Faststart indexing for perfectly seekable MP4 files.
- **Batch Processing**: Sequential multi-download support with real-time queue tracking.
- **Auto Thumbnail**: Automatically saves high-res (maxresdefault) cover art with every video.
- **Auto Cleanup**: Temporary files are purged automatically from the server to save space.

---
**Developed by [Shihab Hasan](https://webdevshihab.netlify.app/)**
