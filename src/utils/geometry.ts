import type { Shape } from '@/shapes/types'

export interface BBox {
  x: number
  y: number
  w: number
  h: number
}

export function shapeBBox(s: Shape): BBox {
  return { x: s.x, y: s.y, w: s.w, h: s.h }
}

export function combinedBBox(shapes: Shape[]): BBox | null {
  if (shapes.length === 0) return null
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const s of shapes) {
    minX = Math.min(minX, s.x)
    minY = Math.min(minY, s.y)
    maxX = Math.max(maxX, s.x + s.w)
    maxY = Math.max(maxY, s.y + s.h)
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY }
}

export function pointInBBox(px: number, py: number, b: BBox): boolean {
  return px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h
}

export function bboxIntersects(a: BBox, b: BBox): boolean {
  return !(a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y)
}

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

export function snapToMultiple(v: number, step: number) {
  return Math.round(v / step) * step
}

export function round1(v: number) {
  return Math.round(v * 10) / 10
}
