import React, { useState, useRef, useCallback, useEffect } from 'react';
import Canvas from './components/Canvas.jsx';
import Toolbar from './components/Toolbar.jsx';
import Gallery from './components/Gallery.jsx';

const STORAGE_KEY = 'savedDrawings';

export default function App() {
  // ── Tool state ──
  const [activeTool, setActiveTool] = useState('pen');
  const [color, setColor] = useState('#1a1820');
  const [brushSize, setBrushSize] = useState(4);

  // ── History (undo) ──
  // Each entry is a canvas dataURL taken after each completed stroke
  const [history, setHistory] = useState([]);

  // ── Gallery (localStorage) ──
  const [savedDrawings, setSavedDrawings] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (_) {
      return [];
    }
  });

  // ── Sidebar toggle ──
  const [showGallery, setShowGallery] = useState(false);

  // ── Canvas ref (imperative handle) ──
  const canvasRef = useRef(null);

  // ── Expose window.getCanvasDataURL for automated tests ──
  useEffect(() => {
    window.getCanvasDataURL = () => {
      return canvasRef.current?.toDataURL() ?? '';
    };
    return () => { delete window.getCanvasDataURL; };
  }, []);

  // ── Called after each completed stroke — push to history ──
  const handleStrokeComplete = useCallback((dataURL) => {
    setHistory(prev => [...prev, dataURL]);
  }, []);

  // ── Undo ──
  const handleUndo = useCallback(() => {
    setHistory(prev => {
      if (prev.length === 0) return prev;
      const next = prev.slice(0, -1);
      // Restore to state before the last action
      if (next.length === 0) {
        canvasRef.current?.clearCanvas();
      } else {
        canvasRef.current?.loadDataURL(next[next.length - 1]);
      }
      return next;
    });
  }, []);

  // ── Clear canvas ──
  const handleClear = useCallback(() => {
    canvasRef.current?.clearCanvas();
    setHistory([]);
  }, []);

  // ── Save to localStorage ──
  const handleSave = useCallback(() => {
    const dataURL = canvasRef.current?.toDataURL();
    if (!dataURL) return;
    const updated = [...savedDrawings, dataURL];
    setSavedDrawings(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn('localStorage save failed:', e);
    }
  }, [savedDrawings]);

  // ── Load from gallery ──
  const handleLoad = useCallback((dataURL) => {
    canvasRef.current?.loadDataURL(dataURL);
    setHistory([dataURL]);
  }, []);

  // ── Delete gallery item ──
  const handleDelete = useCallback((index) => {
    const updated = savedDrawings.filter((_, i) => i !== index);
    setSavedDrawings(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }, [savedDrawings]);

  // ── Export as PNG ──
const handleExport = useCallback(() => {
  const sourceCanvas = canvasRef.current?.getCanvas();
  if (!sourceCanvas) return;

  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = sourceCanvas.width;
  exportCanvas.height = sourceCanvas.height;
  const exportCtx = exportCanvas.getContext('2d');

  exportCtx.fillStyle = '#ffffff';          // white background
  exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
  exportCtx.drawImage(sourceCanvas, 0, 0);  // drawing on top

  const dataURL = exportCanvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = dataURL;
  a.download = `canvas-drawing-${Date.now()}.png`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}, []);

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ background: '#0f0e11' }}>

      {/* ── Left: Toolbar ── */}
      <Toolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        color={color}
        onColorChange={setColor}
        brushSize={brushSize}
        onBrushSizeChange={setBrushSize}
        onUndo={handleUndo}
        onClear={handleClear}
        onSave={handleSave}
        onExport={handleExport}
        canUndo={history.length > 0}
      />

      {/* ── Center: Canvas area ── */}
      <main className="flex flex-col flex-1 min-w-0">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-2 flex-shrink-0 border-b"
          style={{ borderColor: '#2a2730', background: '#1a1820' }}>
          <div className="flex items-center gap-3">
            <span className="text-sm font-bold" style={{ fontFamily: 'DM Mono, monospace', color: '#e8543a' }}>
              ◈ CANVAS DRAW
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded"
              style={{ background: '#2a2730', color: '#8a8278', fontFamily: 'DM Mono, monospace' }}>
              {activeTool.toUpperCase()}
            </span>
          </div>
          <div className="flex items-center gap-2">
            {/* Quick color swatch */}
            <div className="w-4 h-4 rounded-sm border" style={{ background: color, borderColor: '#2a2730' }} />
            <span className="text-[10px]" style={{ color: '#8a8278', fontFamily: 'DM Mono, monospace' }}>
              {color.toUpperCase()} · {brushSize}px
            </span>
            {/* Toggle gallery panel */}
            <button
              onClick={() => setShowGallery(g => !g)}
              className="ml-2 text-[10px] px-2 py-1 rounded"
              style={{
                background: showGallery ? '#e8543a' : '#2a2730',
                color: showGallery ? '#fff' : '#8a8278',
                fontFamily: 'DM Mono, monospace',
              }}
            >
              🖼 Gallery {savedDrawings.length > 0 && `(${savedDrawings.length})`}
            </button>
          </div>
        </div>

        {/* Canvas + optional gallery panel */}
        <div className="flex flex-1 min-h-0">
          {/* Canvas wrapper — fills all available space */}
          <div className="flex-1 relative min-w-0 min-h-0" style={{ background: '#2a2730' }}>
            <Canvas
              ref={canvasRef}
              tool={activeTool}
              color={color}
              brushSize={brushSize}
              onStrokeComplete={handleStrokeComplete}
            />
          </div>

          {/* Gallery panel */}
          {showGallery && (
            <div className="w-48 flex-shrink-0 panel border-l overflow-y-auto"
              style={{ borderColor: '#2a2730' }}>
              <Gallery
                drawings={savedDrawings}
                onLoad={handleLoad}
                onDelete={handleDelete}
              />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
