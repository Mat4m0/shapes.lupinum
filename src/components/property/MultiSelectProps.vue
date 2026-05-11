<script setup lang="ts">
import { computed, ref } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useHistory } from '@/composables/useHistory'
import { Button, Input } from '@/components/ui'
import ColorPicker from '@/components/panels/ColorPicker.vue'
import type { CornerKey, LShape, RectShape, Shape } from '@/shapes/types'
import {
  ArrowUp, ArrowDown, ArrowUpToLine, ArrowDownToLine, Trash2,
} from 'lucide-vue-next'

const canvas = useCanvasStore()
const { commit } = useHistory()
const linkCorners = ref(true)

function hasRadii(s: Shape): s is RectShape | LShape {
  return s.type === 'rect' || s.type === 'lshape'
}

const radiableShapes = computed(() => canvas.selectedShapes.filter(hasRadii))
const hasAnyRadii = computed(() => radiableShapes.value.length > 0)
const includesLShape = computed(() => canvas.selectedShapes.some(s => s.type === 'lshape'))

// "Common" value to show in inputs: only show a number if all selected shapes
// agree on that corner; otherwise leave the field blank.
function commonValue(corner: CornerKey): number | '' {
  const values = radiableShapes.value.map(s => (s.radii as any)[corner] as number)
  if (values.length === 0) return ''
  const first = values[0]
  return values.every(v => v === first) ? first : ''
}

function commonInner(key: 'innerA' | 'innerB'): number | '' {
  const ls = canvas.selectedShapes.filter((s): s is LShape => s.type === 'lshape')
  if (ls.length === 0) return ''
  const values = ls.map(s => s.radii[key])
  const first = values[0]
  return values.every(v => v === first) ? first : ''
}

function applyRadii(patch: Partial<Record<CornerKey | 'innerA' | 'innerB', number>>) {
  for (const s of radiableShapes.value) {
    const r = { ...(s.radii as any), ...patch } as any
    canvas.updateShape(s.id, { radii: r } as any)
  }
}

function setCorner(corner: CornerKey, v: number) {
  const val = Math.max(0, v)
  if (linkCorners.value) {
    applyRadii({ tl: val, tr: val, br: val, bl: val })
  } else {
    applyRadii({ [corner]: val })
  }
}

function setAllOuter(v: number) {
  applyRadii({ tl: v, tr: v, br: v, bl: v })
  commit()
}

function setAllInner(v: number) {
  applyRadii({ innerA: v, innerB: v })
  commit()
}

function pillAll() {
  // For each shape independently: pill = min(w, h) / 2
  for (const s of radiableShapes.value) {
    const v = Math.min(s.w, s.h) / 2
    const r = { ...(s.radii as any), tl: v, tr: v, br: v, bl: v }
    canvas.updateShape(s.id, { radii: r } as any)
  }
  commit()
}

function applyColorToAll(color: string) {
  for (const s of canvas.selectedShapes) canvas.updateShape(s.id, { color })
  commit()
}

function setOpacityAll(v: number) {
  for (const s of canvas.selectedShapes) canvas.updateShape(s.id, { opacity: v })
}

function bulkDelete() { canvas.deleteSelection(); commit() }
function bulkBringForward() { for (const id of canvas.selectedIds) canvas.bringForward(id); commit() }
function bulkSendBackward() { for (const id of canvas.selectedIds) canvas.sendBackward(id); commit() }
function bulkBringToFront() { for (const id of canvas.selectedIds) canvas.bringToFront(id); commit() }
function bulkSendToBack() { for (const id of canvas.selectedIds) canvas.sendToBack(id); commit() }

const commonColor = computed(() => {
  const colors = canvas.selectedShapes.map(s => s.color)
  return colors.every(c => c === colors[0]) ? colors[0] : '#ffffff'
})

const commonOpacity = computed(() => {
  const o = canvas.selectedShapes.map(s => s.opacity)
  return o.every(v => v === o[0]) ? o[0] : 1
})
</script>

<template>
  <div class="space-y-4">
    <section>
      <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Color</div>
      <ColorPicker :model-value="commonColor" @update:model-value="applyColorToAll" />
    </section>

    <section>
      <div class="flex items-center justify-between mb-2">
        <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Opacity</div>
        <div class="text-xs tabular-nums">{{ Math.round(commonOpacity * 100) }}%</div>
      </div>
      <input
        type="range" min="0" max="1" step="0.01"
        :value="commonOpacity"
        class="w-full accent-foreground"
        @input="(e: any) => setOpacityAll(parseFloat(e.target.value))"
        @change="commit"
      />
    </section>

    <section v-if="hasAnyRadii">
      <div class="flex items-center justify-between mb-2">
        <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Corner radius</div>
        <label class="text-xs flex items-center gap-1 cursor-pointer select-none">
          <input type="checkbox" v-model="linkCorners" />Link
        </label>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">TL</div>
          <Input type="number" :min="0" :model-value="commonValue('tl')"
            placeholder="—"
            @update:model-value="(v: any) => setCorner('tl', +v)"
            @blur="commit" />
        </label>
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">TR</div>
          <Input type="number" :min="0" :model-value="commonValue('tr')"
            placeholder="—"
            @update:model-value="(v: any) => setCorner('tr', +v)"
            @blur="commit" />
        </label>
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">BL</div>
          <Input type="number" :min="0" :model-value="commonValue('bl')"
            placeholder="—"
            @update:model-value="(v: any) => setCorner('bl', +v)"
            @blur="commit" />
        </label>
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">BR</div>
          <Input type="number" :min="0" :model-value="commonValue('br')"
            placeholder="—"
            @update:model-value="(v: any) => setCorner('br', +v)"
            @blur="commit" />
        </label>
      </div>
      <div class="flex flex-wrap gap-1 mt-2">
        <Button variant="outline" size="sm" @click="setAllOuter(0)">0</Button>
        <Button variant="outline" size="sm" @click="setAllOuter(8)">8</Button>
        <Button variant="outline" size="sm" @click="setAllOuter(16)">16</Button>
        <Button variant="outline" size="sm" @click="setAllOuter(32)">32</Button>
        <Button variant="outline" size="sm" @click="pillAll">Pill</Button>
      </div>
    </section>

    <section v-if="includesLShape">
      <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Inner radii (L-shapes)</div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">Inner A</div>
          <Input type="number" :min="0" :model-value="commonInner('innerA')"
            placeholder="—"
            @update:model-value="(v: any) => applyRadii({ innerA: +v })"
            @blur="commit" />
        </label>
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">Inner B</div>
          <Input type="number" :min="0" :model-value="commonInner('innerB')"
            placeholder="—"
            @update:model-value="(v: any) => applyRadii({ innerB: +v })"
            @blur="commit" />
        </label>
      </div>
      <div class="flex flex-wrap gap-1 mt-2">
        <Button variant="outline" size="sm" @click="setAllInner(0)">0</Button>
        <Button variant="outline" size="sm" @click="setAllInner(8)">8</Button>
        <Button variant="outline" size="sm" @click="setAllInner(16)">16</Button>
      </div>
    </section>

    <section class="flex flex-wrap gap-1">
      <Button variant="outline" size="icon" title="Bring forward" @click="bulkBringForward">
        <ArrowUp :size="16" />
      </Button>
      <Button variant="outline" size="icon" title="Send backward" @click="bulkSendBackward">
        <ArrowDown :size="16" />
      </Button>
      <Button variant="outline" size="icon" title="Bring to front" @click="bulkBringToFront">
        <ArrowUpToLine :size="16" />
      </Button>
      <Button variant="outline" size="icon" title="Send to back" @click="bulkSendToBack">
        <ArrowDownToLine :size="16" />
      </Button>
      <Button variant="destructive" size="icon" title="Delete all" @click="bulkDelete">
        <Trash2 :size="16" />
      </Button>
    </section>
  </div>
</template>
