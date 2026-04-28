import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { YtDlp } from 'ytdlp-nodejs';
import ffmpegPath from 'ffmpeg-static';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { spawn } from 'child_process';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
  },
});

const ytdlp = new YtDlp({
  ffmpegPath: ffmpegPath
});

app.use(cors());
app.use(express.json());

const clientDistPath = path.join(__dirname, '../client/dist');
const downloadsPath = path.join(__dirname, 'downloads');

if (!fs.existsSync(downloadsPath)) {
  fs.mkdirSync(downloadsPath);
}

app.use(express.static(clientDistPath));

const downloadMap = new Map();

const timeToSeconds = (timeStr) => {
  const [h, m, s] = timeStr.split(':').map(parseFloat);
  return h * 3600 + m * 60 + s;
};

// Helper to format seconds to human-readable time
const formatSeconds = (seconds) => {
  if (seconds === Infinity || isNaN(seconds)) return 'Calculating...';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return h > 0 ? `${h}h ${m}m ${s}s` : m > 0 ? `${m}m ${s}s` : `${s}s`;
};

app.get('/api/info', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  try {
    const info = await ytdlp.getInfoAsync(url.toString());
    const videoId = info.id || url.toString().split('v=')[1]?.split('&')[0];
    const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`;

    res.json({
      title: info.title,
      thumbnail: thumbnailUrl,
      videoId: videoId
    });
  } catch (error) {
    console.error('Error fetching info:', error);
    res.status(500).json({ error: 'Failed to fetch video info' });
  }
});

app.get('/api/download', async (req, res) => {
  const { url, title, socketId } = req.query;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  const id = uuidv4();
  const safeTitle = (title || 'video').toString().replace(/[/\\?%*:|"<>]/g, '-');
  const filename = `${safeTitle}.mp4`;
  const tempFilePath = path.join(downloadsPath, `${id}.mp4`);

  try {
    const info = await ytdlp.getInfoAsync(url.toString());
    const duration = parseFloat(info.duration) || 0;
    const startTime = Date.now();

    const videoFormat = info.formats
      .filter(f => f.vcodec && f.vcodec !== 'none' && f.vcodec !== 'mhtml')
      .sort((a, b) => {
        const hA = parseInt(a.height) || 0;
        const hB = parseInt(b.height) || 0;
        if (hA !== hB) return hB - hA;
        const bA = parseFloat(a.tbr) || parseFloat(a.vbr) || 0;
        const bB = parseFloat(b.tbr) || parseFloat(b.vbr) || 0;
        return bB - bA;
      })[0];

    const audioFormat = info.formats
      .filter(f => f.acodec && f.acodec !== 'none' && f.vcodec === 'none')
      .sort((a, b) => (parseFloat(b.abr) || 0) - (parseFloat(a.abr) || 0))[0] || videoFormat;

    if (!videoFormat) throw new Error('Could not find best video stream');

    const userAgent = info.http_headers?.['User-Agent'] || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36';

    const args = [
      '-hide_banner',
      '-loglevel', 'info',
      '-user_agent', userAgent,
      '-reconnect', '1',
      '-reconnect_streamed', '1',
      '-reconnect_delay_max', '5',
      '-i', videoFormat.url
    ];

    if (audioFormat && audioFormat.url !== videoFormat.url) {
      args.push('-i', audioFormat.url);
    }

    const isH264 = videoFormat.vcodec && (videoFormat.vcodec.includes('avc') || videoFormat.vcodec.includes('h264'));

    args.push(
      '-c:v', isH264 ? 'copy' : 'libx264',
      '-crf', '18',
      '-c:a', 'aac',
      '-b:a', '256k',
      '-ar', '44100',
      '-ac', '2',
      '-preset', 'veryfast',
      '-bsf:a', 'aac_adtstoasc',
      '-f', 'mp4',
      '-movflags', '+faststart',
      tempFilePath
    );

    const ffmpeg = spawn(ffmpegPath, args);

    ffmpeg.stderr.on('data', (data) => {
      const line = data.toString();
      const timeMatch = line.match(/time=(\d{2}:\d{2}:\d{2}\.\d{2})/);
      const bitrateMatch = line.match(/bitrate=\s*(\d+(\.\d+)?)\s*kbits\/s/);

      if (timeMatch && duration > 0 && socketId) {
        const currentTime = timeToSeconds(timeMatch[1]);
        const percentage = Math.min(99, Math.round((currentTime / duration) * 100));

        const elapsedSeconds = (Date.now() - startTime) / 1000;
        const processingSpeed = currentTime / elapsedSeconds; // Video seconds per real second
        const etaSeconds = (duration - currentTime) / (processingSpeed || 1);

        const currentBitrate = bitrateMatch ? `${bitrateMatch[1]} kbps` : 'Muxing...';

        io.to(socketId.toString()).emit('download-progress', {
          id,
          percentage,
          speed: `Speed: ${currentBitrate}`,
          eta: formatSeconds(etaSeconds),
          status: 'Direct URL Muxing'
        });
      }
    });

    ffmpeg.on('exit', (code) => {
      if (code === 0) {
        downloadMap.set(id, {
          path: tempFilePath,
          filename,
          expiry: Date.now() + 1000 * 60 * 60
        });
        if (socketId) {
          io.to(socketId.toString()).emit('download-ready', { id, filename });
        }
      } else {
        if (socketId) {
          io.to(socketId.toString()).emit('download-error', { id, error: 'Processing failed' });
        }
      }
    });

    res.json({ id, status: 'started' });

  } catch (error) {
    if (socketId) {
      io.to(socketId.toString()).emit('download-error', { id: 'unknown', error: error.message });
    }
    if (!res.headersSent) res.status(500).json({ error: 'Failed to start download' });
  }
});

app.get('/api/serve/:id', (req, res) => {
  const { id } = req.params;
  const download = downloadMap.get(id);

  if (!download || !fs.existsSync(download.path)) {
    return res.status(404).send('Download not found or expired');
  }

  res.download(download.path, download.filename, (err) => {
    if (!err) {
      try {
        if (fs.existsSync(download.path)) {
          fs.unlinkSync(download.path);
        }
        downloadMap.delete(id);
      } catch (unlinkErr) { }
    }
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [id, data] of downloadMap.entries()) {
    if (now > data.expiry) {
      if (fs.existsSync(data.path)) {
        try { fs.unlinkSync(data.path); } catch (e) { }
      }
      downloadMap.delete(id);
    }
  }
}, 1000 * 60 * 15);

app.get(/.*/, (req, res) => {
  res.sendFile(path.join(clientDistPath, 'index.html'));
});

import os from 'os';

const getLocalIp = () => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
};

const PORT = process.env.PORT || 5001;
const LOCAL_IP = getLocalIp();

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Client running on http://${LOCAL_IP}:5173`);
});
