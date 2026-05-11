import { describe, expect, it } from 'vitest'
import { rectDef } from '../rect'
import { circleDef } from '../circle'
import { stadiumDef } from '../stadium'
import { lShapeDef } from '../lShape'
import type { CircleShape, LShape, RectShape, StadiumShape } from '../types'

const baseProps = {
  id: 'test',
  rotation: 0,
  color: '#000',
  opacity: 1,
  visible: true,
  locked: false,
  zIndex: 0,
}

describe('rect path', () => {
  it('renders a uniform-radius rect', () => {
    const s: RectShape = {
      ...baseProps, type: 'rect',
      x: 0, y: 0, w: 100, h: 100,
      radii: { tl: 16, tr: 16, br: 16, bl: 16 },
    }
    expect(rectDef.path(s)).toMatchSnapshot()
  })

  it('renders asymmetric corners', () => {
    const s: RectShape = {
      ...baseProps, type: 'rect',
      x: 10, y: 20, w: 200, h: 80,
      radii: { tl: 0, tr: 32, br: 8, bl: 0 },
    }
    expect(rectDef.path(s)).toMatchSnapshot()
  })

  it('clamps radii that exceed half the size', () => {
    const s: RectShape = {
      ...baseProps, type: 'rect',
      x: 0, y: 0, w: 50, h: 50,
      radii: { tl: 100, tr: 100, br: 100, bl: 100 },
    }
    const d = rectDef.path(s)
    expect(d).toMatchSnapshot()
    // After clamping, the largest radius should be at most 25 (half of 50).
    const radii = [...d.matchAll(/A (\d+(?:\.\d+)?)/g)].map(m => parseFloat(m[1]))
    for (const r of radii) expect(r).toBeLessThanOrEqual(25)
  })
})

describe('circle path', () => {
  it('renders a circle', () => {
    const s: CircleShape = { ...baseProps, type: 'circle', x: 0, y: 0, w: 100, h: 100 }
    expect(circleDef.path(s)).toMatchSnapshot()
  })

  it('renders an ellipse', () => {
    const s: CircleShape = { ...baseProps, type: 'circle', x: 10, y: 20, w: 200, h: 100 }
    expect(circleDef.path(s)).toMatchSnapshot()
  })
})

describe('stadium path', () => {
  it('renders a horizontal stadium', () => {
    const s: StadiumShape = { ...baseProps, type: 'stadium', x: 0, y: 0, w: 200, h: 80, orientation: 'horizontal' }
    expect(stadiumDef.path(s)).toMatchSnapshot()
  })

  it('renders a vertical stadium', () => {
    const s: StadiumShape = { ...baseProps, type: 'stadium', x: 0, y: 0, w: 80, h: 200, orientation: 'vertical' }
    expect(stadiumDef.path(s)).toMatchSnapshot()
  })
})

describe('L-shape path', () => {
  it('renders with notch in TR', () => {
    const s: LShape = {
      ...baseProps, type: 'lshape',
      x: 0, y: 0, w: 200, h: 200,
      notchW: 100, notchH: 100, notchCorner: 'tr',
      radii: { tl: 20, tr: 0, br: 20, bl: 20, innerA: 16, innerB: 16 },
    }
    expect(lShapeDef.path(s)).toMatchSnapshot()
  })

  it('renders with notch in each corner', () => {
    for (const corner of (['tl', 'tr', 'bl', 'br'] as const)) {
      const s: LShape = {
        ...baseProps, type: 'lshape',
        x: 0, y: 0, w: 100, h: 100,
        notchW: 40, notchH: 40, notchCorner: corner,
        radii: { tl: 10, tr: 10, br: 10, bl: 10, innerA: 8, innerB: 8 },
      }
      expect(lShapeDef.path(s)).toMatchSnapshot(`notch-${corner}`)
    }
  })
})

describe('createDefault factories', () => {
  it('rect default has positive size', () => {
    const r = rectDef.createDefault(100, 100)
    expect(r.w).toBeGreaterThan(0)
    expect(r.h).toBeGreaterThan(0)
    expect(r.type).toBe('rect')
  })
  it('L-shape default has notch and inner radii', () => {
    const l = lShapeDef.createDefault(100, 100) as LShape
    expect(l.notchW).toBeGreaterThan(0)
    expect(l.notchH).toBeGreaterThan(0)
    expect(l.radii.innerA).toBeGreaterThanOrEqual(0)
    expect(l.radii.innerB).toBeGreaterThanOrEqual(0)
  })
})

describe('handle generation', () => {
  it('rect produces 8 resize + 4 radius handles', () => {
    const r = rectDef.createDefault(0, 0) as RectShape
    const hs = rectDef.handles(r)
    expect(hs.filter(h => h.type === 'resize')).toHaveLength(8)
    expect(hs.filter(h => h.type === 'radius')).toHaveLength(4)
  })
  it('L-shape produces resize + outer radii + inner radii + notch', () => {
    const l = lShapeDef.createDefault(0, 0) as LShape
    const hs = lShapeDef.handles(l)
    expect(hs.filter(h => h.type === 'resize')).toHaveLength(8)
    // Outer radii — only on corners that are not the notch corner.
    expect(hs.filter(h => h.type === 'radius')).toHaveLength(3)
    expect(hs.filter(h => h.type === 'innerRadius')).toHaveLength(2)
    expect(hs.filter(h => h.type === 'notch')).toHaveLength(1)
  })
  it('circle produces 8 resize handles only', () => {
    const c = circleDef.createDefault(0, 0) as CircleShape
    const hs = circleDef.handles(c)
    expect(hs).toHaveLength(8)
    expect(hs.every(h => h.type === 'resize')).toBe(true)
  })
})
