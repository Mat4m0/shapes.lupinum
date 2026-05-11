import { circleDef } from './circle'
import { lShapeDef } from './lShape'
import { rectDef } from './rect'
import { stadiumDef } from './stadium'
import type { Shape, ShapeDef, ShapeType } from './types'

export const SHAPE_DEFS: Record<ShapeType, ShapeDef<any>> = {
  rect: rectDef,
  circle: circleDef,
  stadium: stadiumDef,
  lshape: lShapeDef,
}

export function defFor(shape: Shape): ShapeDef<any> {
  return SHAPE_DEFS[shape.type]
}

export type { Shape, ShapeDef, ShapeType }
