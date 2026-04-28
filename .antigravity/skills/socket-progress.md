# Skill: Real-Time WebSocket Progress
# ID: socket_progress_expert

## Context
The agent must implement real-time UI updates for download percentages using Socket.io.

## Protocol
1. Initialize Socket.io on the backend by wrapping the Express app in a native Node `http` server.
2. In the React frontend, use the `socket.io-client` hook to capture the `downloadProgress` event.
3. Every download request MUST include a `socketId` in the query params.
4. The backend must use `io.to(socketId).emit()` to ensure progress is only sent to the specific user who started that download.
5. Provide data objects containing: `percentage`, `speed`, and `eta`.