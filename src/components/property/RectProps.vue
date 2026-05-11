<script setup lang="ts">
import { ref } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useHistory } from '@/composables/useHistory'
import { Button, Input } from '@/components/ui'
import type { CornerKey, RectShape } from '@/shapes/types'

const props = defineProps<{ shape: RectShape }>()
const canvas = useCanvasStore()
const { commit } = useHistory()
const linkCorners = ref(false)

function setRadius(key: CornerKey, value: number) {
  const v = Math.max(0, value)
  const r = { ...props.shape.radii }
  if (linkCorners.value) {
    r.tl = v; r.tr = v; r.br = v; r.bl = v
  } else {
    r[key] = v
  }
  canvas.updateShape(props.shape.id, { radii: r } as any)
}

function setAll(v: number) {
  canvas.updateShape(props.shape.id, { radii: { tl: v, tr: v, br: v, bl: v } } as any)
  commit()
}

function pill() {
  const v = Math.min(props.shape.w, props.shape.h) / 2
  setAll(v)
}
</script>

<template>
  <section>
    <div class="flex items-center justify-between mb-2">
      <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Corner radius</div>
      <label class="text-xs flex items-center gap-1 cursor-pointer select-none">
        <input type="checkbox" v-model="linkCorners" />
        Link
      </label>
    </div>
    <div class="grid grid-cols-2 gap-2">
      <label class="block">
        <div class="text-xs text-muted-foreground mb-1">TL</div>
        <Input type="number" :min="0" :model-value="shape.radii.tl"
          @update:model-value="(v: any) => setRadius('tl', +v)" @blur="commit" />
      </label>
      <label class="block">
        <div class="text-xs text-muted-foreground mb-1">TR</div>
        <Input type="number" :min="0" :model-value="shape.radii.tr"
          @update:model-value="(v: any) => setRadius('tr', +v)" @blur="commit" />
      </label>
      <label class="block">
        <div class="text-xs text-muted-foreground mb-1">BL</div>
        <Input type="number" :min="0" :model-value="shape.radii.bl"
          @update:model-value="(v: any) => setRadius('bl', +v)" @blur="commit" />
      </label>
      <label class="block">
        <div class="text-xs text-muted-foreground mb-1">BR</div>
        <Input type="number" :min="0" :model-value="shape.radii.br"
          @update:model-value="(v: any) => setRadius('br', +v)" @blur="commit" />
      </label>
    </div>
    <div class="flex flex-wrap gap-1 mt-2">
      <Button variant="outline" size="sm" @click="setAll(0)">0</Button>
      <Button variant="outline" size="sm" @click="setAll(8)">8</Button>
      <Button variant="outline" size="sm" @click="setAll(16)">16</Button>
      <Button variant="outline" size="sm" @click="setAll(32)">32</Button>
      <Button variant="outline" size="sm" @click="pill">Pill</Button>
    </div>
  </section>
</template>
