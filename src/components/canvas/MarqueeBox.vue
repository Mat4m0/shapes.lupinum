<script setup lang="ts">
import { marqueeBox } from '@/composables/useDragAndResize'
import { useCanvasStore } from '@/stores/canvas'
import { computed } from 'vue'

const canvas = useCanvasStore()
const zoom = computed(() => canvas.viewport.zoom)
</script>

<template>
  <rect
    v-if="marqueeBox"
    :x="marqueeBox.x" :y="marqueeBox.y"
    :width="marqueeBox.w" :height="marqueeBox.h"
    fill="rgba(59,130,246,0.08)"
    stroke="#3b82f6"
    :stroke-width="1 / zoom"
    :stroke-dasharray="`${4 / zoom} ${3 / zoom}`"
    pointer-events="none"
  />
</template>
