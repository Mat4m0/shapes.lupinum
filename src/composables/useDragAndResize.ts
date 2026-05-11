import { reactive, ref, shallowRef } from 'vue'
import { useCanvasStore, type Viewport } from '@/stores/canvas'
import { useHistory } from '@/composables/useHistory'
import { useSmartGuides } from '@/composables/useSmartGuides'
import { modifiersSnapshot, spaceHeld } from '@/composables/useKeyModifiers'
import { useSettingsStore } from '@/stores/settings'
import { bboxIntersects, clamp } from '@/utils/geometry'
import type { Handle, ResizeHandle, Shape } from '@/shapes/types'

type Point = { x: number; y: number }

type DragOp =
  | { kind: 'idle' }
  | { kind: 'pending'; startMouse: Point; intent: PendingIntent; pointerId: number }
  | { kind: 'move'; ids: string[]; startMouse: Point; startShapes: Shape[]; pointerId: number }
  | { kind: 'resize'; id: string; handle: ResizeHandle; startShape: Shape; startMouse: Point; pointerId: number }
  | { kind: 'param'; id: string; handle: Handle; startShape: Shape; startMouse: Point; pointerId: number }
  | { kind: 'marquee'; startMouse: Point; currentMouse: Point; pointerId: number }
  | { kind: 'pan'; startMouse: Point; startViewport: Viewport; pointerId: number }

type PendingIntent =
  | { type: 'move'; ids: string[]; startShapes: Shape[] }
  | { type: 'resize'; id: string; handle: ResizeHandle; startShape: Shape }
  | { type: 'param'; id: string; handle: Handle; startShape: Shape }
  | { type: 'marquee' }
  | { type: 'pan' }

const DRAG_THRESHOLD = 3

export const marqueeBox = ref<{ x: number; y: number; w: number; h: number } | null>(null)
export const liveTooltip = ref<{ text: string; x: number; y: number } | null>(null)

const op = reactive<{ value: DragOp }>({ value: { kind: 'idle' } })
const captureEl = shallowRef<Element | null>(null)

// --- helpers used by both setup-time and module-scope handlers ---

function svgEl(): SVGSVGElement | null {
  return document.getElementById('app-canvas-svg') as SVGSVGElement | null
}

function svgRectGet(): { left: number; top: number } {
  const svg = svgEl()
  if (!svg) return { left: 0, top: 0 }
  const r = svg.getBoundingClientRect()
  return { left: r.left, top: r.top }
}

function screenToCanvasModule(sx: number, sy: number) {
  const canvas = useCanvasStore()
  return {
    x: (sx - canvas.viewport.x) / canvas.viewport.zoom,
    y: (sy - canvas.viewport.y) / canvas.viewport.zoom,
  }
}

function clientToCanvas(e: PointerEvent) {
  const r = svgRectGet()
  return screenToCanvasModule(e.clientX - r.left, e.clientY - r.top)
}

// --- module-scope event handlers (single instance shared across the app) ---

function onWindowMove(e: PointerEvent) {
  const cur = op.value
  if (cur.kind === 'idle') return
  if (cur.pointerId !== e.pointerId) return

  const dxScreen = e.clientX - cur.startMouse.x
  const dyScreen = e.clientY - cur.startMouse.y

  if (cur.kind === 'pending') {
    if (Math.abs(dxScreen) < DRAG_THRESHOLD && Math.abs(dyScreen) < DRAG_THRESHOLD) return
    promote(cur)
    // Fall through to apply the first delta immediately so the user sees
    // motion at the moment the threshold is crossed.
    applyDrag(e)
    return
  }
  applyDrag(e)
}

function onWindowUp(e: PointerEvent) {
  const cur = op.value
  if (cur.kind === 'idle') return
  if (cur.pointerId !== e.pointerId) return

  const wasDrag = cur.kind !== 'pending'
  if (cur.kind === 'marquee') marqueeBox.value = null

  // Release any pointer capture we may have set.
  if (captureEl.value && 'releasePointerCapture' in captureEl.value) {
    try { (captureEl.value as Element).releasePointerCapture(e.pointerId) } catch { /* noop */ }
  }
  captureEl.value = null

  op.value = { kind: 'idle' }
  liveTooltip.value = null

  const { clear } = useSmartGuides()
  clear()

  if (wasDrag) {
    const { commit } = useHistory()
    commit()
  }
}

function applyDrag(e: PointerEvent) {
  const cur = op.value
  if (cur.kind === 'idle' || cur.kind === 'pending') return

  const canvas = useCanvasStore()
  const cnv = clientToCanvas(e)

  if (cur.kind === 'move') {
    const startBBoxX = Math.min(...cur.startShapes.map(s => s.x))
    const startBBoxY = Math.min(...cur.startShapes.map(s => s.y))
    const startBBoxR = Math.max(...cur.startShapes.map(s => s.x + s.w))
    const startBBoxB = Math.max(...cur.startShapes.map(s => s.y + s.h))
    const zoom = canvas.viewport.zoom
    const dxCanvas = (e.clientX - cur.startMouse.x) / zoom
    const dyCanvas = (e.clientY - cur.startMouse.y) / zoom
    const exclude = new Set(cur.ids)
    const { snap } = useSmartGuides()
    const snapped = snap(
      startBBoxX + dxCanvas,
      startBBoxY + dyCanvas,
      startBBoxR - startBBoxX,
      startBBoxB - startBBoxY,
      exclude,
    )
    let finalDX = snapped.x - startBBoxX
    let finalDY = snapped.y - startBBoxY
    const settings = useSettingsStore()
    if (settings.grid.snap) {
      const step = settings.grid.size
      finalDX = Math.round(finalDX / step) * step
      finalDY = Math.round(finalDY / step) * step
    }
    for (let i = 0; i < cur.ids.length; i++) {
      const id = cur.ids[i]
      const start = cur.startShapes[i]
      canvas.updateShape(id, { x: start.x + finalDX, y: start.y + finalDY })
    }
    liveTooltip.value = { text: `${Math.round(finalDX)}, ${Math.round(finalDY)}`, x: e.clientX, y: e.clientY }
    return
  }

  if (cur.kind === 'resize') {
    const mods = modifiersSnapshot()
    const patch = applyResize(cur.startShape, cur.handle, cnv.x, cnv.y, mods.shift, mods.alt)
    canvas.updateShape(cur.id, patch)
    const after = { ...cur.startShape, ...patch } as Shape
    liveTooltip.value = { text: `${Math.round(after.w)} × ${Math.round(after.h)}`, x: e.clientX, y: e.clientY }
    return
  }

  if (cur.kind === 'param') {
    const mods = modifiersSnapshot()
    const h = cur.handle as Handle
    if ('drag' in h) {
      const patch = (h as any).drag(cur.startShape, cnv.x, cnv.y, mods)
      canvas.updateShape(cur.id, patch)
      const label = describeParamPatch(cur.handle, patch)
      liveTooltip.value = { text: label, x: e.clientX, y: e.clientY }
    }
    return
  }

  if (cur.kind === 'marquee') {
    const r = svgRectGet()
    const startC = screenToCanvasModule(cur.startMouse.x - r.left, cur.startMouse.y - r.top)
    const curC = clientToCanvas(e)
    marqueeBox.value = {
      x: Math.min(startC.x, curC.x),
      y: Math.min(startC.y, curC.y),
      w: Math.abs(curC.x - startC.x),
      h: Math.abs(curC.y - startC.y),
    }
    const hits: string[] = []
    const box = marqueeBox.value
    for (const s of canvas.shapes) {
      if (bboxIntersects(box, { x: s.x, y: s.y, w: s.w, h: s.h })) hits.push(s.id)
    }
    canvas.selectMany(hits)
    return
  }

  if (cur.kind === 'pan') {
    const dxScreen = e.clientX - cur.startMouse.x
    const dyScreen = e.clientY - cur.startMouse.y
    canvas.setViewport({
      x: cur.startViewport.x + dxScreen,
      y: cur.startViewport.y + dyScreen,
    })
    return
  }
}

function promote(cur: Extract<DragOp, { kind: 'pending' }>) {
  const intent = cur.intent
  const pid = cur.pointerId
  if (intent.type === 'move') {
    op.value = { kind: 'move', ids: intent.ids, startMouse: cur.startMouse, startShapes: intent.startShapes, pointerId: pid }
  } else if (intent.type === 'resize') {
    op.value = { kind: 'resize', id: intent.id, handle: intent.handle, startShape: intent.startShape, startMouse: cur.startMouse, pointerId: pid }
  } else if (intent.type === 'param') {
    op.value = { kind: 'param', id: intent.id, handle: intent.handle, startShape: intent.startShape, startMouse: cur.startMouse, pointerId: pid }
  } else if (intent.type === 'marquee') {
    op.value = { kind: 'marquee', startMouse: cur.startMouse, currentMouse: cur.startMouse, pointerId: pid }
  } else if (intent.type === 'pan') {
    const canvas = useCanvasStore()
    op.value = { kind: 'pan', startMouse: cur.startMouse, startViewport: { ...canvas.viewport }, pointerId: pid }
  }
}

// --- single-attach module-scope listeners ---

let listenersAttached = false
function ensureListeners() {
  if (listenersAttached) return
  window.addEventListener('pointermove', onWindowMove)
  window.addEventListener('pointerup', onWindowUp)
  window.addEventListener('pointercancel', onWindowUp)
  listenersAttached = true
}

function setCaptureIfPossible(e: PointerEvent) {
  // Capturing on the SVG ensures we keep receiving events even if the
  // pointer leaves the SVG bounds or another element scrolls under it.
  const svg = svgEl()
  if (!svg) return
  try {
    svg.setPointerCapture(e.pointerId)
    captureEl.value = svg
  } catch {
    captureEl.value = null
  }
}

// --- public API: factory functions used by components ---

export function useDragAndResize() {
  ensureListeners()
  const canvas = useCanvasStore()

  function beginShapeDrag(e: PointerEvent, shape: Shape) {
    if (shape.locked) return
    const additive = e.shiftKey
    if (!canvas.selectedIds.includes(shape.id)) {
      canvas.select(shape.id, additive)
    } else if (additive) {
      canvas.select(shape.id, true)
    }
    const ids = canvas.selectedIds.slice()
    const startShapes = canvas.shapes.filter(s => ids.includes(s.id)).map(s => cloneShape(s))
    op.value = {
      kind: 'pending',
      startMouse: { x: e.clientX, y: e.clientY },
      intent: { type: 'move', ids, startShapes },
      pointerId: e.pointerId,
    }
    setCaptureIfPossible(e)
  }

  function beginHandleDrag(e: PointerEvent, shapeId: string, handle: Handle) {
    const startShape = canvas.shapes.find(s => s.id === shapeId)
    if (!startShape) return
    const cloned = cloneShape(startShape)
    const intent: PendingIntent = handle.type === 'resize'
      ? { type: 'resize', id: shapeId, handle: handle as ResizeHandle, startShape: cloned }
      : { type: 'param', id: shapeId, handle, startShape: cloned }
    op.value = {
      kind: 'pending',
      startMouse: { x: e.clientX, y: e.clientY },
      intent,
      pointerId: e.pointerId,
    }
    setCaptureIfPossible(e)
  }

  function beginCanvasDrag(e: PointerEvent) {
    if (spaceHeld() || e.button === 1) {
      op.value = {
        kind: 'pending',
        startMouse: { x: e.clientX, y: e.clientY },
        intent: { type: 'pan' },
        pointerId: e.pointerId,
      }
    } else {
      if (!e.shiftKey) canvas.select(null)
      op.value = {
        kind: 'pending',
        startMouse: { x: e.clientX, y: e.clientY },
        intent: { type: 'marquee' },
        pointerId: e.pointerId,
      }
    }
    setCaptureIfPossible(e)
  }

  return { beginShapeDrag, beginHandleDrag, beginCanvasDrag }
}

// --- Shape resize math ---

function applyResize(start: Shape, handle: ResizeHandle, mx: number, my: number, shift: boolean, alt: boolean): Partial<Shape> {
  const dir = handle.dir
  const left = start.x
  const right = start.x + start.w
  const top = start.y
  const bottom = start.y + start.h

  let nx = left, ny = top, nw = start.w, nh = start.h
  const hasW = dir.includes('e') || dir.includes('w')
  const hasH = dir.includes('n') || dir.includes('s')

  if (alt) {
    const cx = (left + right) / 2
    const cy = (top + bottom) / 2
    if (hasW) {
      const d = Math.abs(mx - cx)
      nw = Math.max(4, d * 2)
      nx = cx - nw / 2
    }
    if (hasH) {
      const d = Math.abs(my - cy)
      nh = Math.max(4, d * 2)
      ny = cy - nh / 2
    }
  } else {
    if (dir.includes('e')) { nw = Math.max(4, mx - left); nx = left }
    if (dir.includes('w')) { nx = Math.min(right - 4, mx); nw = right - nx }
    if (dir.includes('s')) { nh = Math.max(4, my - top); ny = top }
    if (dir.includes('n')) { ny = Math.min(bottom - 4, my); nh = bottom - ny }
  }

  if (shift && hasW && hasH) {
    const ratio = start.w / Math.max(start.h, 0.0001)
    if (nw / nh > ratio) nh = nw / ratio
    else nw = nh * ratio
    if (!alt) {
      if (dir.includes('w')) nx = right - nw
      if (dir.includes('n')) ny = bottom - nh
    } else {
      const cx = (left + right) / 2
      const cy = (top + bottom) / 2
      nx = cx - nw / 2
      ny = cy - nh / 2
    }
  }

  return { x: nx, y: ny, w: clamp(nw, 4, 100000), h: clamp(nh, 4, 100000) } as Partial<Shape>
}

function describeParamPatch(handle: Handle, patch: any): string {
  if (handle.type === 'radius' || handle.type === 'innerRadius') {
    const key = (handle as any).cornerKey as string
    const v = patch.radii?.[key]
    if (typeof v === 'number') return `r ${Math.round(v)}`
  }
  if (handle.type === 'notch') {
    if (patch.notchW !== undefined || patch.notchH !== undefined) {
      return `notch ${Math.round(patch.notchW ?? 0)} × ${Math.round(patch.notchH ?? 0)}`
    }
  }
  return ''
}

/** Plain-object clone of a (possibly reactive proxy) shape. */
function cloneShape(s: Shape): Shape {
  return JSON.parse(JSON.stringify(s)) as Shape
}
