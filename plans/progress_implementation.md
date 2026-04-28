# 📊 Antigravity Project Brief: Real-Time Progress System

**Objective:** Implement a WebSocket-based real-time progress tracking system for the YouTube downloader.

---

## 🛠 Tech Stack Additions
- **Backend:** `socket.io`
- **Frontend:** `socket.io-client`

---

## 📋 Implementation Steps

### 1. Backend: Socket.io Integration (`backend/index.js`)
- **Server Setup:** Wrap the Express app with the Node `http` module to enable WebSockets.
- **Connection Logic:** Handle `io.on('connection')` to log user connectivity.
- **Stream Hooks:** - Modify the `/api/download` route to accept a `socketId` query parameter.
    - Attach a `.on('progress', ...)` listener to the `ytdlp.stream()`.
    - Use `io.to(socketId).emit('downloadProgress', ...)` to send `percentage`, `speed`, and `eta` back to the specific client.

### 2. Frontend: Progress UI (`frontend/src/App.jsx`)
- **Connection:** Initialize a socket connection to the backend.
- **State Management:** Create a `progressData` state object `{ percentage: 0, speed: '', eta: '' }`.
- **Listener:** Use a `useEffect` hook to listen for the `downloadProgress` event and update the state.
- **Visuals:** - Build a dynamic Tailwind CSS progress bar (e.g., `bg-red-600` width tied to state).
    - Display "Speed: 5MB/s" and "ETA: 10s" beneath the bar.

---

## 🤖 Instructions for Antigravity Agent
1. Install `socket.io` in the backend and `socket.io-client` in the frontend.
2. Refactor the backend server initialization to support `http` server wrapping.
3. Update the download trigger in React to pass the current `socket.id` as a URL parameter.
4. Ensure the progress bar only appears when a download is actively in progress.
