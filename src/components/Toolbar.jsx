import React from 'react';

const TOOLS = [
  { id: 'pen',       label: 'Pen',    testId: 'tool-pen',       icon: '✏️' },
  { id: 'eraser',    label: 'Eraser', testId: 'tool-eraser',    icon: '⬜' },
  { id: 'line',      label: 'Line',   testId: 'tool-line',      icon: '╱' },
  { id: 'rectangle', label: 'Rect',   testId: 'tool-rectangle', icon: '▭' },
  { id: 'circle',    label: 'Circle', testId: 'tool-circle',    icon: '◯' },
];

export default function Toolbar({
  activeTool, onToolChange,
  color, onColorChange,
  brushSize, onBrushSizeChange,
  onUndo, onClear, onSave, onExport,
  canUndo,
}) {
  return (
    <aside className="panel flex flex-col h-full w-[72px] py-4 px-2 gap-1 overflow-y-auto">
      {/* Logo */}
      <div className="text-center mb-3">
        <div className="text-lg font-bold" style={{ fontFamily: "'DM Mono', monospace", color: '#e8543a' }}>
          ◈
        </div>
        <div className="text-[9px] mt-0.5" style={{ color: '#8a8278' }}>DRAW</div>
      </div>

      {/* Divider */}
      <Divider label="TOOLS" />

      {/* Tool buttons */}
      {TOOLS.map(t => (
        <button
          key={t.id}
          data-testid={t.testId}
          onClick={() => onToolChange(t.id)}
          className={`tool-btn ${activeTool === t.id ? 'active' : ''}`}
          title={t.label}
        >
          <span className="text-base leading-none">{t.icon}</span>
          <span className="text-[9px]">{t.label}</span>
        </button>
      ))}

      <Divider label="COLOR" />

      {/* Color picker */}
      <div className="flex flex-col items-center gap-1">
        <label className="text-[9px]" style={{ color: '#8a8278' }}>Pick</label>
        <div className="relative w-9 h-9 rounded-lg overflow-hidden cursor-pointer border-2"
          style={{ borderColor: color }}>
          <input
            type="color"
            data-testid="color-picker"
            value={color}
            onChange={e => onColorChange(e.target.value)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            title="Pick color"
          />
          <div className="w-full h-full rounded" style={{ background: color }} />
        </div>
        <span className="text-[8px]" style={{ color: '#8a8278', fontFamily: 'DM Mono, monospace' }}>
          {color.toUpperCase()}
        </span>
      </div>

      <Divider label="SIZE" />

      {/* Brush size */}
      <div className="flex flex-col items-center gap-1 px-1">
        <span className="text-[9px]" style={{ color: '#8a8278' }}>Brush</span>
        <input
          type="range"
          data-testid="brush-size-slider"
          min="1"
          max="60"
          value={brushSize}
          onChange={e => onBrushSizeChange(Number(e.target.value))}
          className="w-full cursor-pointer accent-orange-500"
          style={{ writingMode: 'horizontal-tb', direction: 'ltr' }}
          title={`Size: ${brushSize}px`}
        />
        <span className="text-[10px] font-bold" style={{ color: '#e8e3dd', fontFamily: 'DM Mono, monospace' }}>
          {brushSize}px
        </span>
      </div>

      <Divider label="ACTIONS" />

      {/* Undo */}
      <button
        data-testid="undo-button"
        onClick={onUndo}
        disabled={!canUndo}
        className="tool-btn disabled:opacity-30"
        title="Undo"
      >
        <span className="text-base">↩</span>
        <span className="text-[9px]">Undo</span>
      </button>

      {/* Clear */}
      <button
        data-testid="clear-canvas-button"
        onClick={onClear}
        className="tool-btn"
        title="Clear canvas"
      >
        <span className="text-base">🗑</span>
        <span className="text-[9px]">Clear</span>
      </button>

      <Divider label="FILE" />

      {/* Save */}
      <button
        data-testid="save-storage-button"
        onClick={onSave}
        className="tool-btn"
        title="Save to gallery"
      >
        <span className="text-base">💾</span>
        <span className="text-[9px]">Save</span>
      </button>

      {/* Export */}
      <button
        data-testid="export-png-button"
        onClick={onExport}
        className="tool-btn"
        title="Export as PNG"
      >
        <span className="text-base">⬇</span>
        <span className="text-[9px]">Export</span>
      </button>
    </aside>
  );
}

function Divider({ label }) {
  return (
    <div className="flex items-center gap-1 my-1 px-1">
      <div className="flex-1 h-px" style={{ background: '#2a2730' }} />
      {label && <span className="text-[7px]" style={{ color: '#4a4758', letterSpacing: '0.05em' }}>{label}</span>}
      <div className="flex-1 h-px" style={{ background: '#2a2730' }} />
    </div>
  );
}
