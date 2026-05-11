import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useCanvasStore } from '@/stores/canvas'
import { rectDef } from '@/shapes/rect'

describe('canvas store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('adds a shape and selects it', () => {
    const c = useCanvasStore()
    const s = rectDef.createDefault(0, 0)
    c.addShape(s)
    expect(c.shapes).toHaveLength(1)
    expect(c.selectedIds).toEqual([s.id])
  })

  it('updateShape applies a patch', () => {
    const c = useCanvasStore()
    const s = rectDef.createDefault(0, 0)
    c.addShape(s)
    c.updateShape(s.id, { x: 100 })
    expect(c.shapes[0].x).toBe(100)
  })

  it('deleteSelection removes selected shapes', () => {
    const c = useCanvasStore()
    const a = rectDef.createDefault(0, 0)
    const b = rectDef.createDefault(0, 0)
    c.addShape(a)
    c.addShape(b)
    c.select(a.id)
    c.deleteSelection()
    expect(c.shapes).toHaveLength(1)
    expect(c.shapes[0].id).toBe(b.id)
  })

  it('selectAll selects every shape', () => {
    const c = useCanvasStore()
    c.addShape(rectDef.createDefault(0, 0))
    c.addShape(rectDef.createDefault(0, 0))
    c.selectAll()
    expect(c.selectedIds).toHaveLength(2)
  })

  it('moveSelection translates selected shapes', () => {
    const c = useCanvasStore()
    const s = rectDef.createDefault(0, 0)
    c.addShape(s)
    const x0 = s.x, y0 = s.y
    c.moveSelection(10, 20)
    expect(c.shapes[0].x).toBe(x0 + 10)
    expect(c.shapes[0].y).toBe(y0 + 20)
  })

  it('bringForward swaps z-index with the shape above', () => {
    const c = useCanvasStore()
    const a = rectDef.createDefault(0, 0)
    const b = rectDef.createDefault(0, 0)
    c.addShape(a)
    c.addShape(b)
    expect(c.shapes[0].zIndex).toBeLessThan(c.shapes[1].zIndex)
    c.bringForward(a.id)
    expect(c.shapes[0].zIndex).toBeGreaterThan(c.shapes[1].zIndex)
  })
})
