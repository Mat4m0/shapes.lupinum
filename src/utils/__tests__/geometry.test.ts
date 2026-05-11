import { describe, expect, it } from 'vitest'
import { bboxIntersects, clamp, combinedBBox, pointInBBox, shapeBBox, snapToMultiple } from '@/utils/geometry'
import type { Shape } from '@/shapes/types'

describe('geometry helpers', () => {
  it('clamp limits a value', () => {
    expect(clamp(5, 0, 10)).toBe(5)
    expect(clamp(-1, 0, 10)).toBe(0)
    expect(clamp(99, 0, 10)).toBe(10)
  })

  it('snapToMultiple rounds to nearest step', () => {
    expect(snapToMultiple(0, 8)).toBe(0)
    expect(snapToMultiple(7.9, 8)).toBe(8)
    expect(snapToMultiple(12, 8)).toBe(16)
    expect(snapToMultiple(20, 8)).toBe(24)
  })

  it('pointInBBox detects inside vs outside', () => {
    const b = { x: 0, y: 0, w: 100, h: 100 }
    expect(pointInBBox(50, 50, b)).toBe(true)
    expect(pointInBBox(0, 0, b)).toBe(true)
    expect(pointInBBox(101, 50, b)).toBe(false)
  })

  it('bboxIntersects handles overlap and gap', () => {
    expect(bboxIntersects({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })).toBe(true)
    expect(bboxIntersects({ x: 0, y: 0, w: 10, h: 10 }, { x: 20, y: 20, w: 5, h: 5 })).toBe(false)
  })

  it('combinedBBox unions all shapes', () => {
    const shapes: Shape[] = [
      { id: 'a', type: 'rect', x: 0,  y: 0,  w: 50, h: 50, rotation: 0, color: '#000', opacity: 1, visible: true, locked: false, zIndex: 0, radii: { tl: 0, tr: 0, br: 0, bl: 0 } },
      { id: 'b', type: 'rect', x: 80, y: 40, w: 20, h: 100, rotation: 0, color: '#000', opacity: 1, visible: true, locked: false, zIndex: 0, radii: { tl: 0, tr: 0, br: 0, bl: 0 } },
    ]
    expect(combinedBBox(shapes)).toEqual({ x: 0, y: 0, w: 100, h: 140 })
    expect(combinedBBox([])).toBeNull()
  })

  it('shapeBBox returns x/y/w/h', () => {
    const s = { x: 1, y: 2, w: 3, h: 4 } as Shape
    expect(shapeBBox(s)).toEqual({ x: 1, y: 2, w: 3, h: 4 })
  })
})
