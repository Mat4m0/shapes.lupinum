import { nanoid } from 'nanoid'
import { stadiumPath } from '@/utils/svg'
import type { Handle, ShapeDef, StadiumShape } from './types'

function makeResizeHandles(s: StadiumShape): Handle[] {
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

export const stadiumDef: ShapeDef<StadiumShape> = {
  type: 'stadium',
  label: 'Stadium',
  path: stadiumPath,
  handles: makeResizeHandles,
  createDefault: (x, y) => ({
    id: nanoid(8),
    type: 'stadium',
    x: x - 100, y: y - 40, w: 200, h: 80,
    rotation: 0,
    color: '#F25A4E',
    opacity: 1,
    visible: true,
    locked: false,
    zIndex: 0,
    orientation: 'horizontal',
  }),
  propertyComponent: () => import('@/components/property/StadiumProps.vue'),
}
