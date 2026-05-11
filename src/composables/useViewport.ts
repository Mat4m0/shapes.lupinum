import { computed } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useSettingsStore } from '@/stores/settings'

/**
 * Viewport math. Canvas units are the underlying SVG coordinates.
 * Screen coords are SVG-element-local pixels.
 *
 * Transform: screen = canvas * zoom + offset(x,y)
 * Inverse:  canvas = (screen - offset) / zoom
 */
export function useViewport() {
  const canvas = useCanvasStore()
  const settings = useSettingsStore()

  const zoom = computed(() => canvas.viewport.zoom)
  const offset = computed(() => ({ x: canvas.viewport.x, y: canvas.viewport.y }))
  const transform = computed(() => `translate(${canvas.viewport.x} ${canvas.viewport.y}) scale(${canvas.viewport.zoom})`)

  function screenToCanvas(sx: number, sy: number) {
    return {
      x: (sx - canvas.viewport.x) / canvas.viewport.zoom,
      y: (sy - canvas.viewport.y) / canvas.viewport.zoom,
    }
  }

  function canvasToScreen(cx: number, cy: number) {
    return {
      x: cx * canvas.viewport.zoom + canvas.viewport.x,
      y: cy * canvas.viewport.zoom + canvas.viewport.y,
    }
  }

  function panBy(dx: number, dy: number) {
    canvas.setViewport({ x: canvas.viewport.x + dx, y: canvas.viewport.y + dy })
  }

  function zoomTo(nextZoom: number, anchorScreenX: number, anchorScreenY: number) {
    const z = Math.max(0.1, Math.min(10, nextZoom))
    const before = screenToCanvas(anchorScreenX, anchorScreenY)
    canvas.setViewport({ zoom: z })
    const after = screenToCanvas(anchorScreenX, anchorScreenY)
    canvas.setViewport({
      x: canvas.viewport.x + (after.x - before.x) * z,
      y: canvas.viewport.y + (after.y - before.y) * z,
    })
  }

  function zoomBy(factor: number, anchorScreenX: number, anchorScreenY: number) {
    zoomTo(canvas.viewport.zoom * factor, anchorScreenX, anchorScreenY)
  }

  function reset() {
    canvas.setViewport({ x: 0, y: 0, zoom: 1 })
  }

  function fitToCanvas(containerW: number, containerH: number, padding = 80) {
    const cw = settings.canvas.width
    const ch = settings.canvas.height
    const zw = (containerW - padding * 2) / cw
    const zh = (containerH - padding * 2) / ch
    const z = Math.max(0.1, Math.min(zw, zh, 4))
    canvas.setViewport({
      zoom: z,
      x: (containerW - cw * z) / 2,
      y: (containerH - ch * z) / 2,
    })
  }

  return { zoom, offset, transform, screenToCanvas, canvasToScreen, panBy, zoomTo, zoomBy, reset, fitToCanvas }
}
