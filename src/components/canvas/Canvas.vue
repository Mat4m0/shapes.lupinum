<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useElementSize } from '@vueuse/core'
import { useCanvasStore } from '@/stores/canvas'
import { useSettingsStore } from '@/stores/settings'
import { useDragAndResize } from '@/composables/useDragAndResize'
import { useViewport } from '@/composables/useViewport'
import { spaceHeld, useKeyModifiers } from '@/composables/useKeyModifiers'
import ShapeLayer from './ShapeLayer.vue'
import HandleLayer from './HandleLayer.vue'
import SmartGuides from './SmartGuides.vue'
import MarqueeBox from './MarqueeBox.vue'
import ValueTooltip from './ValueTooltip.vue'

const canvas = useCanvasStore()
const settings = useSettingsStore()
const { transform, zoomBy, fitToCanvas } = useViewport()
const drag = useDragAndResize()
useKeyModifiers()

const containerRef = ref<HTMLDivElement | null>(null)
const { width: containerW, height: containerH } = useElementSize(containerRef)

const gooBlur = computed(() => settings.goo.strength)
const gooContrast = computed(() => settings.gooContrast)

function onPointerDown(e: PointerEvent) {
  if (e.button !== 0 && e.button !== 1) return
  drag.beginCanvasDrag(e)
}

function onWheel(e: WheelEvent) {
  if (e.metaKey || e.ctrlKey) {
    e.preventDefault()
    const svg = e.currentTarget as SVGSVGElement
    const rect = svg.getBoundingClientRect()
    const sx = e.clientX - rect.left
    const sy = e.clientY - rect.top
    const factor = Math.exp(-e.deltaY * 0.0015)
    zoomBy(factor, sx, sy)
  } else {
    // Plain scroll = pan
    canvas.setViewport({
      x: canvas.viewport.x - e.deltaX,
      y: canvas.viewport.y - e.deltaY,
    })
    e.preventDefault()
  }
}

const cursor = computed(() => spaceHeld() ? 'grab' : 'default')

onMounted(() => {
  // Initial fit on first paint
  requestAnimationFrame(() => fitToCanvas(containerW.value || 800, containerH.value || 600))
})

// Re-fit when container resizes (only if user hasn't manually zoomed; keep simple — always center on first ref change)
let inited = false
const _stop = computed(() => {
  if (!inited && containerW.value && containerH.value) {
    inited = true
    fitToCanvas(containerW.value, containerH.value)
  }
  return null
})
onBeforeUnmount(() => { void _stop.value })
</script>

<template>
  <div ref="containerRef" class="relative h-full w-full overflow-hidden bg-[#F3F2EE]" :style="{ cursor }">
    <svg
      id="app-canvas-svg"
      class="absolute inset-0 h-full w-full select-none"
      @pointerdown="onPointerDown"
      @wheel="onWheel"
    >
      <defs>
        <filter id="shape-goo">
          <feGaussianBlur in="SourceGraphic" :stdDeviation="gooBlur" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            :values="`1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${gooContrast} ${-gooContrast/2}`"
            result="goo"
          />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
        <pattern id="grid-pattern" :width="settings.grid.size" :height="settings.grid.size" patternUnits="userSpaceOnUse">
          <path :d="`M ${settings.grid.size} 0 L 0 0 0 ${settings.grid.size}`" fill="none" stroke="#0001" stroke-width="0.5" />
        </pattern>
      </defs>

      <g :transform="transform">
        <!-- Canvas background -->
        <rect :x="0" :y="0" :width="settings.canvas.width" :height="settings.canvas.height"
              :fill="settings.canvas.background" stroke="#0002" stroke-width="1" vector-effect="non-scaling-stroke" />
        <rect v-if="settings.grid.visible" :x="0" :y="0" :width="settings.canvas.width" :height="settings.canvas.height"
              fill="url(#grid-pattern)" pointer-events="none" />
        <ShapeLayer />
        <SmartGuides />
        <MarqueeBox />
        <HandleLayer />
      </g>
    </svg>
    <ValueTooltip />
  </div>
</template>
