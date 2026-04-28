# Skill: Media Streaming & FFmpeg Muxing
# ID: media_streaming_expert

## Context
When processing YouTube downloads, the agent must never attempt to save separate audio and video files to disk before merging.

## Protocol
1. ALWAYS use `ffmpeg-static` to provide the binary path.
2. ALWAYS use `ytdlp.stream()` for memory efficiency.
3. Use the following stream configuration for high-quality MP4:
   - format: 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best'
4. Pipe the output of the FFmpeg command directly into the Express `res` object.
5. Set `Content-Type` to `video/mp4` and provide a sanitized `Content-Disposition` filename.