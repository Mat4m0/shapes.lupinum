<script setup lang="ts">
import { useCanvasStore } from '@/stores/canvas'
import { useHistory } from '@/composables/useHistory'
import { Button, Input } from '@/components/ui'
import type { Shape } from '@/shapes/types'
import {
  ArrowUp, ArrowDown, ArrowUpToLine, ArrowDownToLine,
  Lock, Unlock, Eye, EyeOff, Trash2,
} from 'lucide-vue-next'
import ColorPicker from '@/components/panels/ColorPicker.vue'

const props = defineProps<{ shape: Shape }>()
const canvas = useCanvasStore()
const { commit } = useHistory()

function update(patch: Partial<Shape>, doCommit = true) {
  canvas.updateShape(props.shape.id, patch)
  if (doCommit) commit()
}
function bind<K extends keyof Shape>(key: K) {
  return {
    modelValue: props.shape[key] as any,
    'onUpdate:modelValue': (v: any) => update({ [key]: v } as any, false),
    onBlur: () => commit(),
  }
}
</script>

<template>
  <div class="space-y-4">
    <section>
      <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Color</div>
      <ColorPicker
        :model-value="shape.color"
        @update:model-value="(v: string) => update({ color: v })"
      />
    </section>

    <section>
      <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Position</div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">X</div>
          <Input type="number" v-bind="bind('x')" />
        </label>
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">Y</div>
          <Input type="number" v-bind="bind('y')" />
        </label>
      </div>
    </section>

    <section>
      <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Size</div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">W</div>
          <Input type="number" :min="4" v-bind="bind('w')" />
        </label>
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">H</div>
          <Input type="number" :min="4" v-bind="bind('h')" />
        </label>
      </div>
    </section>

    <section>
      <div class="flex items-center justify-between mb-2">
        <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Opacity</div>
        <div class="text-xs tabular-nums">{{ Math.round(shape.opacity * 100) }}%</div>
      </div>
      <input
        type="range" min="0" max="1" step="0.01"
        :value="shape.opacity"
        class="w-full accent-foreground"
        @input="(e: any) => update({ opacity: parseFloat(e.target.value) }, false)"
        @change="commit"
      />
    </section>

    <section class="flex flex-wrap gap-1">
      <Button variant="outline" size="icon" title="Bring forward" @click="canvas.bringForward(shape.id); commit()">
        <ArrowUp :size="16" />
      </Button>
      <Button variant="outline" size="icon" title="Send backward" @click="canvas.sendBackward(shape.id); commit()">
        <ArrowDown :size="16" />
      </Button>
      <Button variant="outline" size="icon" title="Bring to front" @click="canvas.bringToFront(shape.id); commit()">
        <ArrowUpToLine :size="16" />
      </Button>
      <Button variant="outline" size="icon" title="Send to back" @click="canvas.sendToBack(shape.id); commit()">
        <ArrowDownToLine :size="16" />
      </Button>
      <Button variant="outline" size="icon" :title="shape.locked ? 'Unlock' : 'Lock'" @click="update({ locked: !shape.locked })">
        <component :is="shape.locked ? Lock : Unlock" :size="16" />
      </Button>
      <Button variant="outline" size="icon" :title="shape.visible ? 'Hide' : 'Show'" @click="update({ visible: !shape.visible })">
        <component :is="shape.visible ? Eye : EyeOff" :size="16" />
      </Button>
      <Button variant="destructive" size="icon" title="Delete" @click="canvas.deleteShape(shape.id); commit()">
        <Trash2 :size="16" />
      </Button>
    </section>
  </div>
</template>
