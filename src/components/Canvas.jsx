import React, { useRef, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';

/**
 * Canvas component — handles all drawing logic imperatively.
 * React only manages the element; pixel state lives in the canvas bitmap.
 */
const Canvas = forwardRef(function Canvas(
  { tool, color, brushSize, onStrokeComplete, historyRef },
  ref
) {
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const isDrawing = useRef(false);
  const startPos = useRef({ x: 0, y: 0 });
  // Snapshot taken at mousedown for shape previews (line/rect/circle)
  const snapshotRef = useRef(null);

  // Expose canvas element via ref so App can call toDataURL, etc.
  useImperativeHandle(ref, () => ({
    getCanvas: () => canvasRef.current,
    getContext: () => ctxRef.current,
    clearCanvas: () => {
      const canvas = canvasRef.current;
      const ctx = ctxRef.current;
      if (!canvas || !ctx) return;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    },
    loadDataURL: (dataURL) => {
      const canvas = canvasRef.current;
      const ctx = ctxRef.current;
      if (!canvas || !ctx) return;
      const img = new Image();
      img.onload = () => {
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0);
      };
      img.src = dataURL;
    },
    toDataURL: () => canvasRef.current?.toDataURL('image/png') ?? '',
  }));

  // ── Setup canvas & handle resize ──
  useEffect(() => {
    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;

    const resize = () => {
      const container = canvas.parentElement;
      const w = container.clientWidth;
      const h = container.clientHeight;

      // Save current drawing before resize clears it
      let savedData = null;
      if (canvas.width > 0 && canvas.height > 0) {
        try { savedData = canvas.toDataURL(); } catch (_) {}
      }

      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      ctxRef.current = ctx;

      // Restore drawing after resize
      if (savedData) {
        const img = new Image();
        img.onload = () => ctx.drawImage(img, 0, 0, w, h);
        img.src = savedData;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas.parentElement);
    return () => ro.disconnect();
  }, []);

  // ── Coordinate helpers ──
  const getPos = useCallback((e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }, []);

  // ── Drawing helpers ──
  const applyTool = useCallback((ctx, tool, color, brushSize) => {
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
    }
  }, []);

  // ── Start drawing ──
  const startDrawing = useCallback((e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    isDrawing.current = true;
    const pos = getPos(e);
    startPos.current = pos;

    // Snapshot for shape tools so we can redraw preview
    if (['line', 'rectangle', 'circle'].includes(tool)) {
      snapshotRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height);
    }

    applyTool(ctx, tool, color, brushSize);

    if (tool === 'pen' || tool === 'eraser') {
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
    }
  }, [tool, color, brushSize, getPos, applyTool]);

  // ── Draw while moving ──
  const draw = useCallback((e) => {
    e.preventDefault();
    if (!isDrawing.current) return;
    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    const pos = getPos(e);
    applyTool(ctx, tool, color, brushSize);

    if (tool === 'pen' || tool === 'eraser') {
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === 'line') {
      ctx.putImageData(snapshotRef.current, 0, 0);
      ctx.beginPath();
      ctx.moveTo(startPos.current.x, startPos.current.y);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();
    } else if (tool === 'rectangle') {
      ctx.putImageData(snapshotRef.current, 0, 0);
      ctx.beginPath();
      ctx.strokeRect(
        startPos.current.x,
        startPos.current.y,
        pos.x - startPos.current.x,
        pos.y - startPos.current.y
      );
    } else if (tool === 'circle') {
      ctx.putImageData(snapshotRef.current, 0, 0);
      const rx = Math.abs(pos.x - startPos.current.x) / 2;
      const ry = Math.abs(pos.y - startPos.current.y) / 2;
      const cx = startPos.current.x + (pos.x - startPos.current.x) / 2;
      const cy = startPos.current.y + (pos.y - startPos.current.y) / 2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI);
      ctx.stroke();
    }
  }, [tool, color, brushSize, getPos, applyTool]);

  // ── End drawing — push to history ──
  const stopDrawing = useCallback((e) => {
    e?.preventDefault();
    if (!isDrawing.current) return;
    isDrawing.current = false;

    const canvas = canvasRef.current;
    const ctx = ctxRef.current;
    if (!canvas || !ctx) return;

    ctx.globalCompositeOperation = 'source-over';

    // Save state to history after each completed stroke
    const dataURL = canvas.toDataURL('image/png');
    onStrokeComplete(dataURL);
  }, [onStrokeComplete]);

  // ── Attach event listeners ──
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseleave', stopDrawing);
    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);

    return () => {
      canvas.removeEventListener('mousedown', startDrawing);
      canvas.removeEventListener('mousemove', draw);
      canvas.removeEventListener('mouseup', stopDrawing);
      canvas.removeEventListener('mouseleave', stopDrawing);
      canvas.removeEventListener('touchstart', startDrawing);
      canvas.removeEventListener('touchmove', draw);
      canvas.removeEventListener('touchend', stopDrawing);
    };
  }, [startDrawing, draw, stopDrawing]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="drawing-canvas"
      className="block cursor-crosshair touch-none"
      style={{ background: '#ffffff' }}
    />
  );
});

export default Canvas;
