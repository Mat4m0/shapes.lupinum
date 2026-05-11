import { ref } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useSettingsStore } from '@/stores/settings'
import { shapeBBox } from '@/utils/geometry'

export interface Guide {
  axis: 'x' | 'y'
  position: number   // canvas coordinate
  fromMin: number    // along the perpendicular axis
  fromMax: number
}

const activeGuides = ref<Guide[]>([])

export function useSmartGuides() {
  const canvas = useCanvasStore()
  const settings = useSettingsStore()

  /**
   * Given a proposed bbox for the dragged shape(s), return the snapped bbox
   * and the guides to render.
   */
  function snap(currentX: number, currentY: number, w: number, h: number, excludeIds: Set<string>) {
    if (!settings.smartGuides.enabled) {
      activeGuides.value = []
      return { x: currentX, y: currentY }
    }

    const tolerance = settings.smartGuides.tolerance / canvas.viewport.zoom
    const guides: Guide[] = []

    const ownLeft = currentX
    const ownRight = currentX + w
    const ownTop = currentY
    const ownBottom = currentY + h
    const ownCX = currentX + w / 2
    const ownCY = currentY + h / 2

    let snapDX = 0
    let snapDY = 0
    let bestX = Infinity
    let bestY = Infinity

    for (const other of canvas.shapes) {
      if (excludeIds.has(other.id)) continue
      const b = shapeBBox(other)
      const candidatesX: { target: number; own: number }[] = [
        { target: b.x,             own: ownLeft },
        { target: b.x + b.w,       own: ownRight },
        { target: b.x + b.w / 2,   own: ownCX },
        { target: b.x,             own: ownRight },
        { target: b.x + b.w,       own: ownLeft },
      ]
      const candidatesY: { target: number; own: number }[] = [
        { target: b.y,             own: ownTop },
        { target: b.y + b.h,       own: ownBottom },
        { target: b.y + b.h / 2,   own: ownCY },
        { target: b.y,             own: ownBottom },
        { target: b.y + b.h,       own: ownTop },
      ]

      for (const c of candidatesX) {
        const d = c.target - c.own
        if (Math.abs(d) <= tolerance && Math.abs(d) < Math.abs(bestX)) {
          bestX = d
          snapDX = d
        }
        if (Math.abs(c.target - c.own) <= tolerance) {
          guides.push({
            axis: 'x',
            position: c.target,
            fromMin: Math.min(b.y, currentY + snapDY),
            fromMax: Math.max(b.y + b.h, currentY + h + snapDY),
          })
        }
      }
      for (const c of candidatesY) {
        const d = c.target - c.own
        if (Math.abs(d) <= tolerance && Math.abs(d) < Math.abs(bestY)) {
          bestY = d
          snapDY = d
        }
        if (Math.abs(c.target - c.own) <= tolerance) {
          guides.push({
            axis: 'y',
            position: c.target,
            fromMin: Math.min(b.x, currentX + snapDX),
            fromMax: Math.max(b.x + b.w, currentX + w + snapDX),
          })
        }
      }
    }

    activeGuides.value = guides
    return { x: currentX + snapDX, y: currentY + snapDY }
  }

  function clear() {
    activeGuides.value = []
  }

  return { activeGuides, snap, clear }
}
