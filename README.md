# ◈ Canvas Draw — Interactive Drawing Application

> A browser-based drawing app built with React, Vite, and the HTML5 Canvas API. Supports multiple drawing tools, undo/redo, local storage persistence, and PNG export.

---

## Overview

Canvas Draw is a fully interactive drawing application that demonstrates direct DOM manipulation with the Canvas API inside a React application. It was built as a practical exercise in integrating React's declarative state management with Canvas's imperative drawing model.

---

## Objective

Build a feature-complete drawing board that proves proficiency in:
- HTML5 Canvas API (2D context, drawing primitives, pixel manipulation)
- React hooks (useState, useRef, useEffect, useCallback, forwardRef, useImperativeHandle)
- Client-side persistence with localStorage
- Responsive design with Tailwind CSS
- Touch event support for mobile devices

---

## Features

| Feature | Description |
|---|---|
| ✏️ Pen | Freehand drawing with smooth line interpolation |
| ⬜ Eraser | Pixel-level erasing using `destination-out` composite |
| ╱ Line | Straight lines with live preview |
| ▭ Rectangle | Rectangles with live preview |
| ◯ Circle | Ellipses with live preview |
| 🎨 Color Picker | Full `<input type="color">` integration |
| 📏 Brush Size | Range slider from 1–60px |
| ↩ Undo | History stack using `canvas.toDataURL()` snapshots |
| 🗑 Clear | Clears canvas and resets history |
| 💾 Save | Saves to `savedDrawings` in localStorage |
| 🖼 Gallery | Thumbnail grid loaded from localStorage |
| ⬇ Export | Downloads current canvas as `image/png` |
| 📱 Touch | Full touch event support (touchstart/move/end) |
| 📺 HiDPI | devicePixelRatio scaling for sharp rendering |

---

## Canvas API Explanation

The HTML5 Canvas API provides a `<canvas>` element that you can draw on programmatically using a 2D rendering context. Key concepts used:

- **`canvas.getContext('2d')`** — obtains the 2D drawing context
- **`ctx.beginPath()` / `ctx.moveTo()` / `ctx.lineTo()` / `ctx.stroke()`** — draws lines and paths
- **`ctx.strokeRect(x, y, w, h)`** — draws rectangle outlines
- **`ctx.ellipse(cx, cy, rx, ry, ...)`** — draws ellipses/circles
- **`ctx.clearRect(0, 0, w, h)`** — clears the entire canvas
- **`ctx.getImageData()` / `ctx.putImageData()`** — saves/restores pixel snapshots for shape previews
- **`ctx.globalCompositeOperation = 'destination-out'`** — erases pixels (eraser tool)
- **`canvas.toDataURL('image/png')`** — converts canvas to a base64-encoded PNG string

---

## React Hooks Explanation

| Hook | Where Used | Why |
|---|---|---|
| `useState` | App.jsx | Manages tool, color, brushSize, history, savedDrawings |
| `useRef` | Canvas.jsx | Holds canvas element, context, drawing state — without triggering re-renders |
| `useEffect` | Canvas.jsx | Initializes canvas size, attaches event listeners, registers `window.getCanvasDataURL` |
| `useCallback` | Canvas.jsx, App.jsx | Memoizes event handlers so they aren't recreated on each render |
| `forwardRef` + `useImperativeHandle` | Canvas.jsx | Exposes `clearCanvas`, `loadDataURL`, `toDataURL` to App without breaking encapsulation |

---

## Folder Structure

```
drawing-app/
├── src/
│   ├── components/
│   │   ├── Canvas.jsx        # All canvas drawing logic; imperative ref API
│   │   ├── Toolbar.jsx       # All tool buttons, color picker, slider, action buttons
│   │   └── Gallery.jsx       # Saved drawings thumbnails from localStorage
│   ├── App.jsx               # Root: state management, coordinates data flow
│   ├── main.jsx              # React DOM mount point
│   └── index.css             # Tailwind directives + custom CSS variables
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .gitignore
└── README.md
```

---

## Setup & Installation

### Prerequisites
- Node.js 18+
- npm

### Install

```bash
cd drawing-app
npm install
```

### Run Locally

```bash
npm run dev
```

Open `http://localhost:5173`

### Build for Production

```bash
npm run build
npm run preview
```

---

## Tools and Technologies

| Tool | Version | Role |
|---|---|---|
| React | 18.x | UI framework, state management |
| Vite | 5.x | Dev server, bundler |
| Tailwind CSS | 3.x | Utility-first styling |
| HTML5 Canvas API | Browser | Drawing surface |
| localStorage API | Browser | Client-side persistence |

---

## Drawing Tools — How They Work

**Pen / Eraser:** On `mousedown`, begins a path at cursor position. On `mousemove`, calls `lineTo()` and `stroke()` continuously for smooth curves. Eraser uses `globalCompositeOperation = 'destination-out'` to punch holes in pixels.

**Line / Rectangle / Circle (Shape tools):** On `mousedown`, takes a pixel snapshot with `getImageData()`. On every `mousemove`, restores that snapshot with `putImageData()` then redraws the shape preview from the start point to current point. On `mouseup`, the final shape is committed to the canvas.

---

## Undo & Local Storage

**Undo:** After every completed stroke (`mouseup`), the current canvas is captured as `canvas.toDataURL()` and pushed to the `history` array in React state. Clicking Undo pops the last entry and calls `ctx.putImageData()` with the previous state (or clears if empty).

**Save:** The current canvas `toDataURL()` is appended to the `savedDrawings` array, which is serialized as JSON and stored under `localStorage.getItem('savedDrawings')`.

**Gallery:** On app load, `savedDrawings` is read from localStorage and set as initial state. The Gallery component renders `<img>` thumbnails for each saved dataURL. Clicking a thumbnail calls `loadDataURL()` to draw it onto the canvas.

---

## Export

Clicking Export calls `canvas.toDataURL('image/png')`, creates a temporary `<a>` element with `href = dataURL` and `download = "canvas-drawing-<timestamp>.png"`, programmatically clicks it, then removes it from the DOM. This triggers a file download without any server.

---

## Testing / data-testid Reference

All interactive elements have the exact `data-testid` attributes required by automated tests:

| Element | data-testid |
|---|---|
| `<canvas>` | `drawing-canvas` |
| Pen button | `tool-pen` |
| Eraser button | `tool-eraser` |
| Line button | `tool-line` |
| Rectangle button | `tool-rectangle` |
| Circle button | `tool-circle` |
| Color input | `color-picker` |
| Brush slider | `brush-size-slider` |
| Undo button | `undo-button` |
| Clear button | `clear-canvas-button` |
| Save button | `save-storage-button` |
| Gallery container | `gallery-container` |
| Gallery item 0 | `gallery-item-0` |
| Export button | `export-png-button` |

**window.getCanvasDataURL()** is exposed globally and returns `data:image/png;base64,...`.

---
