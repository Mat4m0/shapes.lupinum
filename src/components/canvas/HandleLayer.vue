<script setup lang="ts">
import { computed } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useDragAndResize } from '@/composables/useDragAndResize'
import { defFor } from '@/shapes'
import type { Handle, Shape } from '@/shapes/types'

const canvas = useCanvasStore()
const drag = useDragAndResize()

const zoom = computed(() => canvas.viewport.zoom)

interface ShapeHandles {
  shape: Shape
  handles: Handle[]
}

const data = computed<ShapeHandles[]>(() =>
  canvas.selectedShapes.map(s => ({ shape: s, handles: defFor(s).handles(s) }))
)

function handleDown(e: PointerEvent, shapeId: string, handle: Handle) {
  if (e.button !== 0) return
  e.stopPropagation()
  drag.beginHandleDrag(e, shapeId, handle)
}

function handleSize(h: Handle) {
  return h.visual.size / zoom.value
}
</script>

<template>
  <g pointer-events="all">
    <!-- selection bounding boxes -->
    <g pointer-events="none">
      <rect
        v-for="sh in data"
        :key="`bbox-${sh.shape.id}`"
        :x="sh.shape.x" :y="sh.shape.y" :width="sh.shape.w" :height="sh.shape.h"
        fill="none" stroke="#3b82f6"
        :stroke-width="1 / zoom"
        :stroke-dasharray="`${4 / zoom} ${3 / zoom}`"
      />
    </g>

    <!-- handles -->
    <template v-for="sh in data" :key="`h-${sh.shape.id}`">
      <template v-for="h in sh.handles" :key="h.id">
        <rect
          v-if="h.visual.shape === 'square'"
          :x="h.x - handleSize(h)/2" :y="h.y - handleSize(h)/2"
          :width="handleSize(h)" :height="handleSize(h)"
          :fill="h.visual.fill" :stroke="h.visual.stroke"
          :stroke-width="1.25 / zoom"
          :style="{ cursor: h.cursor }"
          @pointerdown="(e) => handleDown(e, sh.shape.id, h)"
        />
        <circle
          v-else
          :cx="h.x" :cy="h.y" :r="handleSize(h) / 2"
          :fill="h.visual.fill" :stroke="h.visual.stroke"
          :stroke-width="1.25 / zoom"
          :style="{ cursor: h.cursor }"
          @pointerdown="(e) => handleDown(e, sh.shape.id, h)"
        />
      </template>
    </template>
  </g>
</template>
