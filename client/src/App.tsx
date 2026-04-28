import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { io, Socket } from 'socket.io-client';

const BACKEND_URL = `http://${window.location.hostname}:5001`;

interface VideoInfo {
  title: string;
  thumbnail: string;
  videoId: string;
  url?: string;
}

interface ProgressData {
  percentage: number;
  speed: string;
  eta: string;
  status?: string;
}

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface QueuedItem {
  id: string;
  url: string;
  status: 'pending' | 'analyzing' | 'downloading' | 'completed' | 'error';
  title?: string;
  thumbnail?: string;
}

const Spinner = () => <div className="spinner mr-2 inline-block"></div>;

export function App() {
  const [mode, setMode] = useState<'single' | 'multi'>('single');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [progress, setProgress] = useState<ProgressData | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloadFinished, setDownloadFinished] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // Multi-download state
  const [queue, setQueue] = useState<QueuedItem[]>([]);
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);
  const [multiInput, setMultiInput] = useState('');

  const isProcessingQueueRef = useRef(isProcessingQueue);
  useEffect(() => { isProcessingQueueRef.current = isProcessingQueue; }, [isProcessingQueue]);

  const addToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const triggerDownload = (id: string, filename: string) => {
    const serveUrl = `${BACKEND_URL}/api/serve/${id}`;
    const link = document.createElement('a');
    link.href = serveUrl;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadThumbnail = async (info: VideoInfo) => {
    try {
      const response = await axios.get(info.thumbnail, { responseType: 'blob' });
      const blob = new Blob([response.data], { type: 'image/jpeg' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `${info.title}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast('Thumbnail saved.', 'success');
      return true;
    } catch (error) {
      addToast('Failed to save thumbnail.', 'error');
      return false;
    }
  };

  useEffect(() => {
    const newSocket = io(BACKEND_URL);
    setSocket(newSocket);

    newSocket.on('download-progress', (data: ProgressData) => {
      setProgress(data);
    });

    newSocket.on('download-ready', (data: { id: string, filename: string }) => {
      setProgress({ percentage: 100, speed: 'DONE', eta: '0s', status: 'READY' });

      if (!isProcessingQueueRef.current) {
        setDownloading(false);
        setDownloadFinished(true);
        addToast('Download complete!', 'success');
        triggerDownload(data.id, data.filename);
      } else {
        setQueue(prev => prev.map(item =>
          item.status === 'downloading' ? { ...item, status: 'completed' } : item
        ));
        triggerDownload(data.id, data.filename);
        setDownloading(false);
      }
    });

    newSocket.on('download-error', (data: { error: string }) => {
      addToast(`Error: ${data.error}`, 'error');
      if (isProcessingQueueRef.current) {
        setQueue(prev => prev.map(item =>
          item.status === 'downloading' ? { ...item, status: 'error' } : item
        ));
        setDownloading(false);
      } else {
        setDownloading(false);
      }
      setProgress(null);
    });

    return () => {
      newSocket.disconnect();
    };
  }, [addToast]);

  // Queue Processing Engine
  useEffect(() => {
    if (!isProcessingQueue || downloading) return;

    const nextItem = queue.find(item => item.status === 'pending');
    if (!nextItem) {
      setIsProcessingQueue(false);
      addToast('Batch extraction finished.', 'success');
      setProgress(null);
      return;
    }

    const startNext = async () => {
      setDownloading(true);
      setQueue(prev => prev.map(item =>
        item.id === nextItem.id ? { ...item, status: 'analyzing' } : item
      ));

      try {
        const infoRes = await axios.get(`${BACKEND_URL}/api/info`, { params: { url: nextItem.url } });
        const videoInfoObj: VideoInfo = {
          title: infoRes.data.title,
          thumbnail: infoRes.data.thumbnail,
          videoId: infoRes.data.videoId,
          url: nextItem.url
        };

        setQueue(prev => prev.map(item =>
          item.id === nextItem.id ? { ...item, status: 'downloading', title: videoInfoObj.title, thumbnail: videoInfoObj.thumbnail } : item
        ));

        // First: Download Thumbnail
        await handleDownloadThumbnail(videoInfoObj);

        // Second: Download Video
        await axios.get(`${BACKEND_URL}/api/download`, {
          params: { url: nextItem.url, title: videoInfoObj.title, socketId: socket?.id }
        });
      } catch (err) {
        setQueue(prev => prev.map(item =>
          item.id === nextItem.id ? { ...item, status: 'error' } : item
        ));
        setDownloading(false);
      }
    };

    startNext();
  }, [isProcessingQueue, queue, downloading, socket, addToast]);

  const handleAnalyze = async () => {
    if (!url) return;
    setLoading(true);
    setVideoInfo(null);
    setProgress(null);
    try {
      const response = await axios.get(`${BACKEND_URL}/api/info`, { params: { url } });
      setVideoInfo(response.data);
    } catch (error) {
      addToast('Analysis failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleFullDownload = async () => {
    if (!videoInfo || !socket || downloading) return;
    setDownloading(true);
    setProgress({ percentage: 0, speed: 'INIT', eta: '...' });

    // First: Download Thumbnail
    await handleDownloadThumbnail(videoInfo);

    // Second: Download Video
    try {
      await axios.get(`${BACKEND_URL}/api/download`, {
        params: { url, title: videoInfo.title, socketId: socket.id }
      });
    } catch (error) {
      addToast('System busy.', 'error');
      setDownloading(false);
    }
  };

  const startMultiDownload = () => {
    if (!multiInput) return;
    const urls = multiInput.split('\n').filter(u => u.trim());
    if (urls.length === 0) return;

    const newItems: QueuedItem[] = urls.map(u => ({
      id: Math.random().toString(36).substring(2, 9),
      url: u.trim(),
      status: 'pending'
    }));

    setQueue(newItems);
    setMultiInput('');
    setIsProcessingQueue(true);
    addToast(`Starting batch of ${newItems.length} videos.`, 'info');
  };

  const activeItem = queue.find(item => item.status === 'analyzing' || item.status === 'downloading');

  return (
    <div className="min-h-screen flex flex-col items-center py-16 px-6 bg-white text-youtube-black">
      {/* Toast Container */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <span className="font-black">[{toast.type.toUpperCase()}]</span>
            <span className="font-bold">{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Global Title */}
      <div className="w-full max-w-4xl text-center mb-12">
        <h1 className="text-4xl font-black tracking-tight mb-2 uppercase">
          <span className="text-youtube-red">YT</span> DOWNLOADER
        </h1>
        <div className="h-1 w-24 bg-youtube-red mx-auto mb-8"></div>

        {/* Mode Switcher */}
        <div className="inline-flex border-2 border-youtube-black rounded-md overflow-hidden font-black uppercase text-xs">
          <button
            className={`px-6 py-2 cursor-pointer transition-colors ${mode === 'single' ? 'bg-youtube-black text-white' : 'bg-white text-youtube-black'}`}
            onClick={() => { setMode('single'); setDownloadFinished(false); }}
          >
            Single Download
          </button>
          <button
            className={`px-6 py-2 cursor-pointer transition-colors ${mode === 'multi' ? 'bg-youtube-black text-white' : 'bg-white text-youtube-black'}`}
            onClick={() => setMode('multi')}
          >
            Multi Download
          </button>
        </div>
      </div>

      <div className="w-full max-w-4xl space-y-12">
        {mode === 'single' ? (
          <div className="space-y-8 max-w-2xl mx-auto">
            <div className="flex flex-col md:flex-row gap-4">
              <input
                type="text"
                className="flat-input flex-1"
                placeholder="Paste video link..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAnalyze()}
              />
              <button className="flat-button flex items-center justify-center min-w-[120px]" onClick={handleAnalyze} disabled={loading}>
                {loading ? <><Spinner /> SEARCHING</> : 'SEARCH'}
              </button>
            </div>

            {videoInfo && (
              <div className="flat-card animate-fade-in">
                <div className="flex flex-col md:flex-row">
                  <div className="md:w-1/2 border-b-2 md:border-b-0 md:border-r-2 border-youtube-black">
                    <img src={videoInfo.thumbnail} alt="Thumbnail" className="w-full aspect-video object-cover" />
                  </div>
                  <div className="md:w-1/2 p-8 flex flex-col justify-between gap-6">
                    <div className="space-y-4">
                      <h2 className="text-xl font-black uppercase leading-tight">{videoInfo.title}</h2>
                      <div className="flex gap-2 font-bold text-[10px] uppercase">
                        <span className="px-2 py-1 border border-youtube-black">1080p_HD</span>
                        <span className="px-2 py-1 border border-youtube-black">256kbps</span>
                      </div>
                    </div>
                    {downloadFinished ? (
                      <button
                        className="flat-button w-full bg-youtube-black border-youtube-black hover:bg-gray-800"
                        onClick={() => window.location.reload()}
                      >
                        DOWNLOAD ANOTHER ⟳
                      </button>
                    ) : (
                      <button className="flat-button w-full flex items-center justify-center" onClick={handleFullDownload} disabled={downloading}>
                        {downloading ? <><Spinner /> PROCESSING</> : 'DOWNLOAD'}
                      </button>
                    )}
                  </div>
                </div>
                {progress && (
                  <div className="p-8 border-t-2 border-youtube-black bg-gray-50">
                    <div className="flex justify-between items-end mb-4 font-black text-xs uppercase">
                      <span>Status: {progress.status || 'Extracting'}</span>
                      <span className="text-xl">{Math.round(progress.percentage)}%</span>
                    </div>
                    <div className="flat-progress-bg"><div className="flat-progress-fill" style={{ width: `${progress.percentage}%` }}></div></div>
                    <div className="flex justify-between mt-2 text-[10px] font-black opacity-40 uppercase">
                      <span>SPD: {progress.speed}</span>
                      <span>ETA: {progress.eta}</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left: Input & Active */}
            <div className="space-y-6">
              <div className="flat-card p-6">
                <h3 className="font-black uppercase mb-4 text-sm border-b-2 border-youtube-black pb-2">Batch Input</h3>
                <textarea
                  className="flat-input h-32 resize-none text-sm mb-4"
                  placeholder="Paste multiple URLs here..."
                  value={multiInput}
                  onChange={(e) => setMultiInput(e.target.value)}
                />
                <button
                  className="flat-button w-full flex items-center justify-center"
                  onClick={startMultiDownload}
                  disabled={isProcessingQueue || !multiInput.trim()}
                >
                  {isProcessingQueue ? <><Spinner /> PROCESSING BATCH</> : 'START DOWNLOAD'}
                </button>
              </div>

              {/* Active Progress Card */}
              {activeItem && (
                <div className="flat-card animate-fade-in border-youtube-red">
                  <div className="p-4 bg-youtube-red text-white font-black text-[10px] uppercase tracking-widest">
                    Extraction In Progress
                  </div>
                  <div className="flex flex-col sm:flex-row">
                    <div className="sm:w-1/3 border-b-2 sm:border-b-0 sm:border-r-2 border-youtube-black bg-black">
                      {activeItem.thumbnail ? (
                        <img src={activeItem.thumbnail} alt="" className="w-full h-full object-cover opacity-80" />
                      ) : (
                        <div className="w-full aspect-video flex items-center justify-center text-[10px] text-white opacity-40 uppercase">Analyzing...</div>
                      )}
                    </div>
                    <div className="flex-1 p-4 flex flex-col justify-center">
                      <h4 className="text-sm font-black uppercase truncate mb-2">{activeItem.title || activeItem.url}</h4>
                      <div className="flex gap-2 font-bold text-[8px] uppercase opacity-60">
                        <span>Status: {activeItem.status}</span>
                        <span>•</span>
                        <span>1080P_MP4</span>
                      </div>
                    </div>
                  </div>
                  {progress && (
                    <div className="p-4 border-t-2 border-youtube-black bg-red-50">
                      <div className="flex justify-between items-end mb-2 font-black text-[10px] uppercase">
                        <span>{progress.status}</span>
                        <span className="text-lg">{Math.round(progress.percentage)}%</span>
                      </div>
                      <div className="flat-progress-bg h-3"><div className="flat-progress-fill" style={{ width: `${progress.percentage}%` }}></div></div>
                      <div className="flex justify-between mt-2 text-[8px] font-black opacity-50 uppercase">
                        <span>SPD: {progress.speed}</span>
                        <span>ETA: {progress.eta}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flat-card p-6">
                <h3 className="font-black uppercase mb-4 text-sm border-b-2 border-youtube-black pb-2">
                  Queue ({queue.filter(i => i.status === 'pending').length})
                </h3>
                <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
                  {queue.filter(i => i.status === 'pending').map(item => (
                    <div key={item.id} className="p-3 border-2 border-youtube-black flex justify-between items-center opacity-60">
                      <div className="flex-1 truncate mr-4">
                        <div className="text-[10px] font-black opacity-40 truncate">{item.url}</div>
                        <div className="text-xs font-bold truncate">Waiting...</div>
                      </div>
                      <div className="text-[10px] font-black uppercase px-2 py-1 border border-youtube-black">
                        {item.status}
                      </div>
                    </div>
                  ))}
                  {queue.filter(i => i.status === 'pending').length === 0 && (
                    <div className="text-center py-8 text-xs font-bold opacity-30 italic">No pending items.</div>
                  )}
                </div>
              </div>
            </div>

            {/* Right: History */}
            <div className="space-y-6">
              <div className="flat-card p-6 h-full flex flex-col">
                <h3 className="font-black uppercase mb-4 text-sm border-b-2 border-youtube-black pb-2">
                  History ({queue.filter(i => i.status === 'completed' || i.status === 'error').length})
                </h3>
                <div className="space-y-4 flex-1 overflow-y-auto pr-2">
                  {queue.filter(i => i.status === 'completed' || i.status === 'error').map(item => (
                    <div key={item.id} className="flex gap-4 p-2 border border-gray-100 animate-fade-in">
                      <img src={item.thumbnail} className="w-20 aspect-video object-cover border border-youtube-black bg-black" alt="" />
                      <div className="flex-1 truncate">
                        <div className="text-xs font-bold truncate mb-1">{item.title || item.url}</div>
                        <div className={`text-[10px] font-black uppercase ${item.status === 'completed' ? 'text-green-600' : 'text-red-600'}`}>
                          {item.status === 'completed' ? '✓ Completed' : '✕ Failed'}
                        </div>
                      </div>
                    </div>
                  ))}
                  {queue.filter(i => i.status === 'completed' || i.status === 'error').length === 0 && (
                    <div className="text-center py-12 text-xs font-bold opacity-30 italic">No history yet.</div>
                  )}
                </div>
                <button
                  className="mt-6 text-[10px] font-black uppercase hover:text-youtube-red transition-colors text-left cursor-pointer"
                  onClick={() => setQueue(prev => prev.filter(i => i.status !== 'completed' && i.status !== 'error'))}
                >
                  {'>'} Clear History
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-auto pt-16 text-[10px] font-black uppercase tracking-[0.2em] opacity-60 text-center">
        © 2026 ALL RIGHTS RESERVED // DEVELOPED BY{' '}
        <a 
          href="https://webdevshihab.netlify.app/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="text-youtube-red hover:underline cursor-pointer"
        >
          SHIHAB HASAN
        </a>
      </div>
    </div>
  );
}

export default App;
