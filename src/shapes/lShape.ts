import { nanoid } from 'nanoid'
import { lShapeInnerCorner, lShapePath } from '@/utils/svg'
import { clamp, snapToMultiple } from '@/utils/geometry'
import type { CornerKey, Handle, InnerCornerKey, LShape, ShapeDef } from './types'

const OPPOSITE: Record<CornerKey, CornerKey> = { tl: 'br', tr: 'bl', br: 'tl', bl: 'tr' }

function makeResizeHandles(s: LShape): Handle[] {
  const visual = { shape: 'square' as const, fill: '#ffffff', stroke: '#3b82f6', size: 10 }
  return [
    { id: 'nw', type: 'resize', dir: 'nw', x: s.x,           y: s.y,           cursor: 'nwse-resize', visual },
    { id: 'n',  type: 'resize', dir: 'n',  x: s.x + s.w / 2, y: s.y,           cursor: 'ns-resize',   visual },
    { id: 'ne', type: 'resize', dir: 'ne', x: s.x + s.w,     y: s.y,           cursor: 'nesw-resize', visual },
    { id: 'e',  type: 'resize', dir: 'e',  x: s.x + s.w,     y: s.y + s.h / 2, cursor: 'ew-resize',   visual },
    { id: 'se', type: 'resize', dir: 'se', x: s.x + s.w,     y: s.y + s.h,     cursor: 'nwse-resize', visual },
    { id: 's',  type: 'resize', dir: 's',  x: s.x + s.w / 2, y: s.y + s.h,     cursor: 'ns-resize',   visual },
    { id: 'sw', type: 'resize', dir: 'sw', x: s.x,           y: s.y + s.h,     cursor: 'nesw-resize', visual },
    { id: 'w',  type: 'resize', dir: 'w',  x: s.x,           y: s.y + s.h / 2, cursor: 'ew-resize',   visual },
  ]
}

function outerCornerPos(s: LShape, key: CornerKey): { x: number; y: number; signX: 1 | -1; signY: 1 | -1 } {
  switch (key) {
    case 'tl': return { x: s.x,       y: s.y,       signX: 1,  signY: 1  }
    case 'tr': return { x: s.x + s.w, y: s.y,       signX: -1, signY: 1  }
    case 'br': return { x: s.x + s.w, y: s.y + s.h, signX: -1, signY: -1 }
    case 'bl': return { x: s.x,       y: s.y + s.h, signX: 1,  signY: -1 }
  }
}

function makeOuterRadiusHandles(s: LShape): Handle[] {
  const visual = { shape: 'circle' as const, fill: '#ef4444', stroke: '#ffffff', size: 6 }
  return (['tl', 'tr', 'br', 'bl'] as CornerKey[]).map(key => {
    if (key === s.notchCorner) {
      // Skip — this corner is removed by the notch.
      return null
    }
    const c = outerCornerPos(s, key)
    const r = s.radii[key]
    return {
      id: `r-${key}`,
      type: 'radius',
      cornerKey: key,
      x: c.x + c.signX * r,
      y: c.y,
      max: Math.min(s.w, s.h) / 2,
      value: r,
      cursor: 'pointer',
      visual,
      drag: (shape, mx, _my, mods) => {
        const ls = shape as LShape
        const corner = outerCornerPos(ls, key)
        let dist = (mx - corner.x) * corner.signX
        dist = clamp(dist, 0, Math.min(ls.w, ls.h) / 2)
        if (mods.meta || mods.ctrl) dist = snapToMultiple(dist, 8)
        const next: Record<string, number> = { [key]: dist }
        if (mods.shift) { next.tl = dist; next.tr = dist; next.br = dist; next.bl = dist }
        else if (mods.alt) { next[OPPOSITE[key]] = dist }
        return { radii: { ...ls.radii, ...next } } as Partial<LShape>
      },
    } as Handle
  }).filter((h): h is Handle => h !== null)
}

function makeInnerRadiusHandles(s: LShape): Handle[] {
  const visual = { shape: 'circle' as const, fill: '#ef4444', stroke: '#ffffff', size: 6 }
  const inner = lShapeInnerCorner(s)
  const ra = s.radii.innerA
  const rb = s.radii.innerB

  // innerA sits along the edge that comes from the outer-rect corner toward the inside.
  // innerB sits along the edge that leaves the cutout back to the outer rect.
  // We place each handle on the corresponding edge inset by its radius from the inner corner.
  let aPos: { x: number; y: number }
  let bPos: { x: number; y: number }
  switch (s.notchCorner) {
    case 'tr':
      aPos = { x: inner.x, y: inner.y - ra } // up from inner
      bPos = { x: inner.x + rb, y: inner.y } // right from inner
      break
    case 'tl':
      aPos = { x: inner.x, y: inner.y - ra }
      bPos = { x: inner.x - rb, y: inner.y }
      break
    case 'br':
      aPos = { x: inner.x, y: inner.y + ra }
      bPos = { x: inner.x + rb, y: inner.y }
      break
    case 'bl':
      aPos = { x: inner.x, y: inner.y + ra }
      bPos = { x: inner.x - rb, y: inner.y }
      break
  }

  const maxInner = Math.min(s.notchW, s.notchH) / 2

  const innerHandles: Handle[] = [
    {
      id: 'r-innerA',
      type: 'innerRadius',
      cornerKey: 'innerA' as InnerCornerKey,
      x: aPos.x, y: aPos.y,
      max: maxInner,
      value: ra,
      cursor: 'pointer',
      visual,
      drag: (shape, mx, my, mods) => {
        const ls = shape as LShape
        const inner2 = lShapeInnerCorner(ls)
        const maxR = Math.min(ls.notchW, ls.notchH)
        // innerA is along the perpendicular-to-notch edge — distance is along Y axis from inner corner.
        let dist = (ls.notchCorner === 'tr' || ls.notchCorner === 'tl')
          ? inner2.y - my
          : my - inner2.y
        // We don't read mx for innerA; suppress unused-var lint.
        void mx
        dist = clamp(dist, 0, maxR / 2)
        if (mods.meta || mods.ctrl) dist = snapToMultiple(dist, 8)
        const next: Record<string, number> = { innerA: dist }
        if (mods.shift) next.innerB = dist
        return { radii: { ...ls.radii, ...next } } as Partial<LShape>
      },
    },
    {
      id: 'r-innerB',
      type: 'innerRadius',
      cornerKey: 'innerB' as InnerCornerKey,
      x: bPos.x, y: bPos.y,
      max: maxInner,
      value: rb,
      cursor: 'pointer',
      visual,
      drag: (shape, mx, my, mods) => {
        const ls = shape as LShape
        const inner2 = lShapeInnerCorner(ls)
        const maxR = Math.min(ls.notchW, ls.notchH)
        let dist = (ls.notchCorner === 'tr' || ls.notchCorner === 'br')
          ? mx - inner2.x
          : inner2.x - mx
        void my
        dist = clamp(dist, 0, maxR / 2)
        if (mods.meta || mods.ctrl) dist = snapToMultiple(dist, 8)
        const next: Record<string, number> = { innerB: dist }
        if (mods.shift) next.innerA = dist
        return { radii: { ...ls.radii, ...next } } as Partial<LShape>
      },
    },
  ]
  return innerHandles
}

function makeNotchHandle(s: LShape): Handle {
  const inner = lShapeInnerCorner(s)
  return {
    id: 'notch',
    type: 'notch',
    x: inner.x, y: inner.y,
    cursor: 'move',
    visual: { shape: 'circle', fill: '#22c55e', stroke: '#ffffff', size: 7 },
    drag: (shape, mx, my, mods) => {
      const ls = shape as LShape
      let nw = 0, nh = 0
      switch (ls.notchCorner) {
        case 'tr': nw = ls.x + ls.w - mx; nh = my - ls.y; break
        case 'tl': nw = mx - ls.x; nh = my - ls.y; break
        case 'br': nw = ls.x + ls.w - mx; nh = ls.y + ls.h - my; break
        case 'bl': nw = mx - ls.x; nh = ls.y + ls.h - my; break
      }
      nw = clamp(nw, 4, ls.w - 4)
      nh = clamp(nh, 4, ls.h - 4)
      if (mods.meta || mods.ctrl) { nw = snapToMultiple(nw, 8); nh = snapToMultiple(nh, 8) }
      return { notchW: nw, notchH: nh } as Partial<LShape>
    },
  }
}

export const lShapeDef: ShapeDef<LShape> = {
  type: 'lshape',
  label: 'L-shape',
  path: lShapePath,
  handles: (s) => [
    ...makeResizeHandles(s),
    ...makeOuterRadiusHandles(s),
    ...makeInnerRadiusHandles(s),
    makeNotchHandle(s),
  ],
  createDefault: (x, y) => ({
    id: nanoid(8),
    type: 'lshape',
    x: x - 90, y: y - 90, w: 180, h: 180,
    rotation: 0,
    color: '#1D1D1B',
    opacity: 1,
    visible: true,
    locked: false,
    zIndex: 0,
    notchW: 90, notchH: 90,
    notchCorner: 'tr',
    radii: { tl: 24, tr: 0, br: 24, bl: 24, innerA: 16, innerB: 16 },
  }),
  propertyComponent: () => import('@/components/property/LShapeProps.vue'),
}
