import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Upload, Camera, Video, Image, Play, Square, History } from 'lucide-react';
import api from '../services/api';
import DetectionCanvas from '../components/DetectionCanvas';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useAppStore } from '../store/appStore';
import { formatDate, categoryLabel, severityColor } from '../utils/format';

export default function DetectionPage() {
  const [mode, setMode] = useState('upload');
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [liveActive, setLiveActive] = useState(false);
  const [history, setHistory] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const fileRef = useRef(null);
  const liveInterval = useRef(null);
  const { showToast } = useAppStore();

  useEffect(() => {
    api.get('/detections?limit=10').then((res) => setHistory(res.data.data || []));
    return () => clearInterval(liveInterval.current);
  }, []);

  const handleUpload = async (file) => {
    if (!file) return;
    setLoading(true);
    setPreview(URL.createObjectURL(file));

    const formData = new FormData();
    formData.append('file', file);
    formData.append('sourceType', file.type.startsWith('video') ? 'video' : 'image');

    try {
      const { data } = await api.post('/detections/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResult(data.data);
      setTimeline((t) => [{ time: new Date(), ...data.data }, ...t].slice(0, 20));
      showToast({
        type: data.data.isAnomaly ? 'error' : 'success',
        title: data.data.isAnomaly ? 'Anomaly Detected' : 'All Clear',
        message: `${data.data.anomalies?.length || 0} issues found`,
      });
      setHistory((h) => [data.data, ...h].slice(0, 10));
    } catch (err) {
      showToast({ type: 'error', title: 'Detection Failed', message: err.response?.data?.message || 'Error' });
    } finally {
      setLoading(false);
    }
  };

  const startLive = () => {
    setLiveActive(true);
    setMode('live');
    const run = async () => {
      try {
        const { data } = await api.post('/detections/live');
        setResult(data.data);
        setTimeline((t) => [{ time: new Date(), ...data.data }, ...t].slice(0, 20));
        if (data.data.isAnomaly) {
          showToast({ type: 'error', title: 'Live Anomaly', message: data.data.anomalies?.[0]?.label });
        }
      } catch {
        /* ignore */
      }
    };
    run();
    liveInterval.current = setInterval(run, 3000);
  };

  const stopLive = () => {
    setLiveActive(false);
    clearInterval(liveInterval.current);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display">AI Detection</h1>
        <p className="text-gray-500 text-sm">Upload media or start live camera simulation</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'upload', icon: Upload, label: 'Upload' },
          { id: 'live', icon: Camera, label: 'Live Camera' },
        ].map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => { setMode(id); if (id !== 'live') stopLive(); }}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
              mode === id ? 'bg-industrial-accent/20 text-industrial-accent border border-industrial-accent/30' : 'glass-card hover:bg-white/5'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {mode === 'upload' && (
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); handleUpload(e.dataTransfer.files[0]); }}
              className="glass-card border-2 border-dashed border-white/10 p-12 text-center cursor-pointer hover:border-industrial-accent/30 transition-colors"
            >
              <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={(e) => handleUpload(e.target.files[0])} />
              <Upload className="w-12 h-12 text-industrial-accent mx-auto mb-4" />
              <p className="font-medium">Drop image or video here</p>
              <p className="text-sm text-gray-500 mt-1">Supports JPG, PNG, MP4, WebM</p>
              <div className="flex justify-center gap-4 mt-4">
                <span className="flex items-center gap-1 text-xs text-gray-500"><Image className="w-4 h-4" /> Images</span>
                <span className="flex items-center gap-1 text-xs text-gray-500"><Video className="w-4 h-4" /> Videos</span>
              </div>
            </div>
          )}

          {mode === 'live' && (
            <div className="glass-card p-6">
              <div className="aspect-video bg-industrial-900 rounded-xl relative overflow-hidden mb-4">
                <div className="absolute inset-0 bg-gradient-to-br from-industrial-800 to-industrial-950 flex items-center justify-center">
                  {liveActive ? (
                    <motion.div animate={{ opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 2 }} className="text-industrial-accent font-mono">
                      ● LIVE FEED SIMULATION
                    </motion.div>
                  ) : (
                    <Camera className="w-16 h-16 text-gray-700" />
                  )}
                </div>
                {result && liveActive && (
                  <DetectionCanvas anomalies={result.anomalies} heatmapData={result.heatmapData} width={640} height={360} />
                )}
              </div>
              {!liveActive ? (
                <button onClick={startLive} className="btn-primary flex items-center gap-2 w-full justify-center">
                  <Play className="w-5 h-5" /> Start Live Simulation
                </button>
              ) : (
                <button onClick={stopLive} className="w-full py-3 bg-industrial-danger/20 text-industrial-danger rounded-xl flex items-center justify-center gap-2">
                  <Square className="w-5 h-5" /> Stop Simulation
                </button>
              )}
            </div>
          )}

          {loading && (
            <div className="flex justify-center py-8">
              <LoadingSpinner size="lg" />
              <span className="ml-3 text-gray-400">Analyzing with AI...</span>
            </div>
          )}

          {result && !loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-5">
              <DetectionCanvas anomalies={result.anomalies} heatmapData={result.heatmapData} imageUrl={preview} />
              <div className="mt-4 flex flex-wrap gap-2">
                {result.anomalies?.map((a, i) => (
                  <span key={i} className={`px-3 py-1 rounded-lg text-xs border ${severityColor(a.severity)}`}>
                    {a.label} — {(a.confidence * 100).toFixed(0)}%
                  </span>
                ))}
                {(!result.anomalies || result.anomalies.length === 0) && (
                  <span className="text-industrial-neon text-sm">No anomalies detected</span>
                )}
              </div>
              <p className="text-sm text-gray-500 mt-2">
                Overall confidence: {(result.overallConfidence * 100).toFixed(1)}% · Processing: {result.processingTimeMs}ms
              </p>
            </motion.div>
          )}
        </div>

        <div className="space-y-4">
          <div className="glass-card p-5">
            <h3 className="font-semibold flex items-center gap-2 mb-4"><History className="w-4 h-4" /> Detection Timeline</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {timeline.length === 0 ? (
                <p className="text-sm text-gray-500">No detections yet</p>
              ) : (
                timeline.map((t, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm p-2 rounded hover:bg-white/5">
                    <div className={`w-2 h-2 rounded-full ${t.isAnomaly ? 'bg-industrial-danger' : 'bg-industrial-neon'}`} />
                    <span className="flex-1 truncate">{t.anomalies?.[0]?.label || 'Normal'}</span>
                    <span className="text-xs text-gray-500">{new Date(t.time).toLocaleTimeString()}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="glass-card p-5">
            <h3 className="font-semibold mb-4">Recent History</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {history.map((h) => (
                <div key={h._id} className="p-2 rounded-lg hover:bg-white/5 text-sm">
                  <div className="flex justify-between">
                    <span className="truncate">{h.fileName || h.sourceType}</span>
                    <span className={h.isAnomaly ? 'text-industrial-danger' : 'text-industrial-neon'}>
                      {h.isAnomaly ? 'FAIL' : 'PASS'}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">{formatDate(h.createdAt)}</p>
                  {h.anomalies?.[0] && (
                    <p className="text-xs text-gray-400">{categoryLabel(h.anomalies[0].category)}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
