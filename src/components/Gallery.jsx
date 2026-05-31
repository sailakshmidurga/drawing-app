import React from 'react';

/**
 * Gallery component — displays saved drawings from localStorage.
 * Clicking a thumbnail loads it onto the canvas.
 */
export default function Gallery({ drawings, onLoad, onDelete }) {
  if (drawings.length === 0) {
    return (
      <div
        data-testid="gallery-container"
        className="flex flex-col h-full items-center justify-center gap-2 p-4"
        style={{ color: '#4a4758' }}
      >
        <span className="text-2xl">🖼</span>
        <p className="text-[10px] text-center" style={{ fontFamily: 'DM Mono, monospace' }}>
          No saved drawings yet.<br />Hit 💾 to save one!
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="gallery-container"
      className="flex flex-col gap-2 p-2 overflow-y-auto"
      style={{ maxHeight: '100%' }}
    >
      <p className="text-[9px] px-1 mb-1" style={{ color: '#4a4758', fontFamily: 'DM Mono, monospace', letterSpacing: '0.1em' }}>
        SAVED ({drawings.length})
      </p>
      {drawings.map((dataURL, i) => (
        <div
          key={i}
          data-testid={`gallery-item-${i}`}
          onClick={() => onLoad(dataURL)}
          className="relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all duration-150"
          style={{ borderColor: '#2a2730', aspectRatio: '4/3' }}
          title={`Load drawing ${i + 1}`}
        >
          <img
            src={dataURL}
            alt={`Saved drawing ${i + 1}`}
            className="w-full h-full object-cover"
            style={{ background: '#fff' }}
          />
          {/* Hover overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: 'rgba(15,14,17,0.8)' }}>
            <span className="text-lg">📂</span>
            <span className="text-[9px]" style={{ color: '#e8543a', fontFamily: 'DM Mono, monospace' }}>Load</span>
          </div>
          {/* Delete button */}
          <button
            onClick={e => { e.stopPropagation(); onDelete(i); }}
            className="absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ background: '#e8543a', color: '#fff' }}
            title="Delete"
          >
            ×
          </button>
          <div className="absolute bottom-0 left-0 right-0 px-1 py-0.5"
            style={{ background: 'rgba(15,14,17,0.6)', fontFamily: 'DM Mono, monospace', fontSize: '8px', color: '#8a8278' }}>
            #{i + 1}
          </div>
        </div>
      ))}
    </div>
  );
}
