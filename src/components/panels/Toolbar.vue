<script setup lang="ts">
import { computed } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useSettingsStore } from '@/stores/settings'
import { useHistory } from '@/composables/useHistory'
import { useViewport } from '@/composables/useViewport'
import { SHAPE_DEFS } from '@/shapes'
import type { ShapeType } from '@/shapes/types'
import { Button, Slider, Popover, Toggle } from '@/components/ui'
import {
  Square, Circle, Pill, CornerDownRight, Sparkles, Grid3x3,
  Undo2, Redo2, Download, ZoomIn, ZoomOut, Maximize2,
} from 'lucide-vue-next'

const canvas = useCanvasStore()
const settings = useSettingsStore()
const { commit, undo, redo, past, future } = useHistory()
const { zoomBy, fitToCanvas } = useViewport()

const emit = defineEmits<{ 'open-export': [] }>()

function addShape(type: ShapeType) {
  const def = SHAPE_DEFS[type]
  // Drop shape at center of current viewport.
  const cw = settings.canvas.width
  const ch = settings.canvas.height
  const s = def.createDefault(cw / 2, ch / 2)
  canvas.addShape(s)
  commit()
}

const zoomPct = computed(() => Math.round(canvas.viewport.zoom * 100))

function zoomIn() {
  const svg = document.getElementById('app-canvas-svg')
  if (!svg) return
  const r = svg.getBoundingClientRect()
  zoomBy(1.2, r.width / 2, r.height / 2)
}
function zoomOut() {
  const svg = document.getElementById('app-canvas-svg')
  if (!svg) return
  const r = svg.getBoundingClientRect()
  zoomBy(1 / 1.2, r.width / 2, r.height / 2)
}
function zoomFit() {
  const svg = document.getElementById('app-canvas-svg')
  if (!svg) return
  const r = svg.getBoundingClientRect()
  fitToCanvas(r.width, r.height)
}
</script>

<template>
  <div class="h-12 border-b bg-card flex items-center px-3 gap-1 shrink-0">
    <div class="flex items-center gap-1 mr-2">
      <div class="font-semibold text-sm tracking-tight pr-2 select-none">Shapes</div>
    </div>

    <Button variant="ghost" size="icon" title="Rectangle (R)" @click="addShape('rect')">
      <Square :size="18" />
    </Button>
    <Button variant="ghost" size="icon" title="Circle (C)" @click="addShape('circle')">
      <Circle :size="18" />
    </Button>
    <Button variant="ghost" size="icon" title="Stadium (S)" @click="addShape('stadium')">
      <Pill :size="18" />
    </Button>
    <Button variant="ghost" size="icon" title="L-shape (L)" @click="addShape('lshape')">
      <CornerDownRight :size="18" />
    </Button>

    <div class="w-px h-6 bg-border mx-2" />

    <Popover>
      <template #trigger>
        <Button variant="ghost" size="sm" :active="settings.goo.enabled" title="Goo settings (G to toggle)">
          <Sparkles :size="16" />
          <span class="ml-1">Goo</span>
        </Button>
      </template>
      <template #default>
        <div class="w-56 space-y-3">
          <div class="flex items-center justify-between">
            <span class="text-sm">Enable</span>
            <Toggle v-model="settings.goo.enabled" />
          </div>
          <div>
            <div class="flex items-center justify-between text-xs text-muted-foreground mb-1">
              <span>Strength</span>
              <span class="tabular-nums">{{ settings.goo.strength }}</span>
            </div>
            <Slider v-model="settings.goo.strength" :min="0" :max="20" :step="1" />
          </div>
          <div class="text-xs text-muted-foreground">
            Higher = shapes merge from further away. Contrast auto-couples.
          </div>
        </div>
      </template>
    </Popover>

    <Button variant="ghost" size="icon" :active="settings.grid.visible" title="Toggle grid (')" @click="settings.grid.visible = !settings.grid.visible">
      <Grid3x3 :size="18" />
    </Button>

    <div class="w-px h-6 bg-border mx-2" />

    <Button variant="ghost" size="icon" title="Zoom out (Cmd -)" @click="zoomOut">
      <ZoomOut :size="18" />
    </Button>
    <button class="text-xs tabular-nums px-1.5 py-1 rounded hover:bg-accent select-none min-w-12" @click="zoomFit">
      {{ zoomPct }}%
    </button>
    <Button variant="ghost" size="icon" title="Zoom in (Cmd +)" @click="zoomIn">
      <ZoomIn :size="18" />
    </Button>
    <Button variant="ghost" size="icon" title="Fit to canvas (Cmd 0)" @click="zoomFit">
      <Maximize2 :size="18" />
    </Button>

    <div class="ml-auto flex items-center gap-1">
      <Button variant="ghost" size="icon" title="Undo (Cmd Z)" :disabled="past.length === 0" @click="undo">
        <Undo2 :size="18" />
      </Button>
      <Button variant="ghost" size="icon" title="Redo (Cmd Shift Z)" :disabled="future.length === 0" @click="redo">
        <Redo2 :size="18" />
      </Button>
      <div class="w-px h-6 bg-border mx-1" />
      <Button variant="default" size="sm" @click="emit('open-export')">
        <Download :size="16" />
        <span class="ml-1.5">Export</span>
      </Button>
    </div>
  </div>
</template>
