<script setup lang="ts">
import { computed } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useDragAndResize } from '@/composables/useDragAndResize'
import { defFor } from '@/shapes'
import type { Shape } from '@/shapes/types'

const props = defineProps<{ shape: Shape }>()

const canvas = useCanvasStore()
const drag = useDragAndResize()

const def = computed(() => defFor(props.shape))
const d = computed(() => def.value.path(props.shape))
const selected = computed(() => canvas.selectedIds.includes(props.shape.id))

function onPointerDown(e: PointerEvent) {
  if (e.button !== 0) return
  e.stopPropagation()
  drag.beginShapeDrag(e, props.shape)
}

function onPointerEnter() { canvas.hoveredId = props.shape.id }
function onPointerLeave() { if (canvas.hoveredId === props.shape.id) canvas.hoveredId = null }
</script>

<template>
  <path
    :d="d"
    :fill="shape.color"
    :fill-opacity="shape.opacity"
    :data-shape-id="shape.id"
    :data-selected="selected"
    :style="{ cursor: shape.locked ? 'not-allowed' : 'move', display: shape.visible ? '' : 'none' }"
    @pointerdown="onPointerDown"
    @pointerenter="onPointerEnter"
    @pointerleave="onPointerLeave"
  />
</template>
