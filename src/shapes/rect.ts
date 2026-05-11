import { nanoid } from 'nanoid'
import { rectPath } from '@/utils/svg'
import { clamp, snapToMultiple } from '@/utils/geometry'
import type { CornerKey, Handle, RectShape, ShapeDef } from './types'

function makeResizeHandles(s: RectShape): Handle[] {
  const visual = { shape: 'square' as const, fill: '#ffffff', stroke: '#3b82f6', size: 10 }
  const m = { ...visual }
  return [
    { id: 'nw', type: 'resize', dir: 'nw', x: s.x,           y: s.y,           cursor: 'nwse-resize', visual: m },
    { id: 'n',  type: 'resize', dir: 'n',  x: s.x + s.w / 2, y: s.y,           cursor: 'ns-resize',   visual: m },
    { id: 'ne', type: 'resize', dir: 'ne', x: s.x + s.w,     y: s.y,           cursor: 'nesw-resize', visual: m },
    { id: 'e',  type: 'resize', dir: 'e',  x: s.x + s.w,     y: s.y + s.h / 2, cursor: 'ew-resize',   visual: m },
    { id: 'se', type: 'resize', dir: 'se', x: s.x + s.w,     y: s.y + s.h,     cursor: 'nwse-resize', visual: m },
    { id: 's',  type: 'resize', dir: 's',  x: s.x + s.w / 2, y: s.y + s.h,     cursor: 'ns-resize',   visual: m },
    { id: 'sw', type: 'resize', dir: 'sw', x: s.x,           y: s.y + s.h,     cursor: 'nesw-resize', visual: m },
    { id: 'w',  type: 'resize', dir: 'w',  x: s.x,           y: s.y + s.h / 2, cursor: 'ew-resize',   visual: m },
  ]
}

const OPPOSITE: Record<CornerKey, CornerKey> = { tl: 'br', tr: 'bl', br: 'tl', bl: 'tr' }

function makeRadiusHandles(s: RectShape): Handle[] {
  const maxR = Math.min(s.w, s.h) / 2
  const visual = { shape: 'circle' as const, fill: '#ef4444', stroke: '#ffffff', size: 6 }

  const cornerPos: Record<CornerKey, { x: number; y: number; signX: 1 | -1; signY: 1 | -1 }> = {
    tl: { x: s.x,       y: s.y,       signX: 1,  signY: 1  },
    tr: { x: s.x + s.w, y: s.y,       signX: -1, signY: 1  },
    br: { x: s.x + s.w, y: s.y + s.h, signX: -1, signY: -1 },
    bl: { x: s.x,       y: s.y + s.h, signX: 1,  signY: -1 },
  }

  return (Object.keys(cornerPos) as CornerKey[]).map(key => {
    const c = cornerPos[key]
    const r = s.radii[key]
    // Place handle along the horizontal edge inset by current radius.
    const hx = c.x + c.signX * r
    const hy = c.y
    return {
      id: `r-${key}`,
      type: 'radius',
      cornerKey: key,
      x: hx,
      y: hy,
      max: maxR,
      value: r,
      cursor: 'pointer',
      visual,
      drag: (shape, mx, _my, mods) => {
        const rect = shape as RectShape
        // Distance from the corner along the edge.
        const corner = cornerPos[key]
        let dist = (mx - corner.x) * corner.signX
        dist = clamp(dist, 0, Math.min(rect.w, rect.h) / 2)
        if (mods.meta || mods.ctrl) dist = snapToMultiple(dist, 8)
        const next: Partial<RectShape['radii']> = { [key]: dist } as Partial<RectShape['radii']>
        if (mods.shift) {
          next.tl = dist; next.tr = dist; next.br = dist; next.bl = dist
        } else if (mods.alt) {
          next[OPPOSITE[key]] = dist
        }
        return { radii: { ...rect.radii, ...next } } as Partial<RectShape>
      },
    }
  })
}

export const rectDef: ShapeDef<RectShape> = {
  type: 'rect',
  label: 'Rectangle',
  path: rectPath,
  handles: (s) => [...makeResizeHandles(s), ...makeRadiusHandles(s)],
  createDefault: (x, y) => ({
    id: nanoid(8),
    type: 'rect',
    x: x - 80, y: y - 60, w: 160, h: 120,
    rotation: 0,
    color: '#3FD4B8',
    opacity: 1,
    visible: true,
    locked: false,
    zIndex: 0,
    radii: { tl: 16, tr: 16, br: 16, bl: 16 },
  }),
  propertyComponent: () => import('@/components/property/RectProps.vue'),
}
