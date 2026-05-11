import { nanoid } from 'nanoid'
import { ellipsePath } from '@/utils/svg'
import type { CircleShape, Handle, ShapeDef } from './types'

function makeResizeHandles(s: CircleShape): Handle[] {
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

export const circleDef: ShapeDef<CircleShape> = {
  type: 'circle',
  label: 'Circle',
  path: (s) => ellipsePath(s.x + s.w / 2, s.y + s.h / 2, s.w / 2, s.h / 2),
  handles: makeResizeHandles,
  createDefault: (x, y) => ({
    id: nanoid(8),
    type: 'circle',
    x: x - 60, y: y - 60, w: 120, h: 120,
    rotation: 0,
    color: '#F2B637',
    opacity: 1,
    visible: true,
    locked: false,
    zIndex: 0,
  }),
  propertyComponent: () => import('@/components/property/CircleProps.vue'),
}
