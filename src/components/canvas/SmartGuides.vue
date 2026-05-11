<script setup lang="ts">
import { useSmartGuides } from '@/composables/useSmartGuides'
import { useCanvasStore } from '@/stores/canvas'
import { computed } from 'vue'

const { activeGuides } = useSmartGuides()
const canvas = useCanvasStore()
const zoom = computed(() => canvas.viewport.zoom)
</script>

<template>
  <g pointer-events="none">
    <template v-for="(g, i) in activeGuides" :key="i">
      <line
        v-if="g.axis === 'x'"
        :x1="g.position" :x2="g.position"
        :y1="g.fromMin - 20" :y2="g.fromMax + 20"
        stroke="#ec4899"
        :stroke-width="1 / zoom"
        :stroke-dasharray="`${3 / zoom} ${3 / zoom}`"
      />
      <line
        v-else
        :x1="g.fromMin - 20" :x2="g.fromMax + 20"
        :y1="g.position" :y2="g.position"
        stroke="#ec4899"
        :stroke-width="1 / zoom"
        :stroke-dasharray="`${3 / zoom} ${3 / zoom}`"
      />
    </template>
  </g>
</template>
