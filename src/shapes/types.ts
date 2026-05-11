import type { Component } from 'vue'

export type ShapeType = 'rect' | 'lshape' | 'circle' | 'stadium'

export type CornerKey = 'tl' | 'tr' | 'br' | 'bl'
export type InnerCornerKey = 'innerA' | 'innerB'
export type NotchCorner = 'tl' | 'tr' | 'bl' | 'br'

export interface BaseShape {
  id: string
  type: ShapeType
  x: number
  y: number
  w: number
  h: number
  rotation: number
  color: string
  opacity: number
  visible: boolean
  locked: boolean
  zIndex: number
}

export interface RectShape extends BaseShape {
  type: 'rect'
  radii: Record<CornerKey, number>
}

export interface LShape extends BaseShape {
  type: 'lshape'
  notchW: number
  notchH: number
  notchCorner: NotchCorner
  radii: Record<CornerKey | InnerCornerKey, number>
}

export interface CircleShape extends BaseShape {
  type: 'circle'
}

export interface StadiumShape extends BaseShape {
  type: 'stadium'
  orientation: 'horizontal' | 'vertical'
}

export type Shape = RectShape | LShape | CircleShape | StadiumShape

// Handles

export type HandleType = 'resize' | 'radius' | 'innerRadius' | 'notch' | 'rotate'

export type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

export interface DragModifiers {
  shift: boolean
  alt: boolean
  meta: boolean
  ctrl: boolean
}

export interface BaseHandle {
  id: string
  type: HandleType
  x: number
  y: number
  cursor: string
  visual: {
    shape: 'circle' | 'square'
    fill: string
    stroke: string
    size: number
  }
}

export interface ResizeHandle extends BaseHandle {
  type: 'resize'
  dir: ResizeDir
}

export interface RadiusHandle extends BaseHandle {
  type: 'radius' | 'innerRadius'
  cornerKey: CornerKey | InnerCornerKey
  max: number
  value: number
  drag: (shape: Shape, mx: number, my: number, mods: DragModifiers) => Partial<Shape>
}

export interface NotchHandle extends BaseHandle {
  type: 'notch'
  drag: (shape: Shape, mx: number, my: number, mods: DragModifiers) => Partial<Shape>
}

export type Handle = ResizeHandle | RadiusHandle | NotchHandle

export interface ShapeDef<S extends Shape = Shape> {
  type: ShapeType
  path: (shape: S) => string
  handles: (shape: S) => Handle[]
  createDefault: (x: number, y: number) => S
  propertyComponent: () => Promise<{ default: Component }>
  label: string
}
