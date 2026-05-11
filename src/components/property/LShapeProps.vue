<script setup lang="ts">
import { ref } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useHistory } from '@/composables/useHistory'
import { Button, Input } from '@/components/ui'
import type { CornerKey, InnerCornerKey, LShape, NotchCorner } from '@/shapes/types'

const props = defineProps<{ shape: LShape }>()
const canvas = useCanvasStore()
const { commit } = useHistory()

const linkOuter = ref(false)
const linkInner = ref(false)

function setRadius(key: CornerKey | InnerCornerKey, v: number) {
  const val = Math.max(0, v)
  const r = { ...props.shape.radii }
  if (linkOuter.value && (key === 'tl' || key === 'tr' || key === 'br' || key === 'bl')) {
    r.tl = val; r.tr = val; r.br = val; r.bl = val
  } else if (linkInner.value && (key === 'innerA' || key === 'innerB')) {
    r.innerA = val; r.innerB = val
  } else {
    r[key] = val
  }
  canvas.updateShape(props.shape.id, { radii: r } as any)
}

function setNotchCorner(c: NotchCorner) {
  canvas.updateShape(props.shape.id, { notchCorner: c } as any)
  commit()
}
</script>

<template>
  <div class="space-y-4">
    <section>
      <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Notch corner</div>
      <div class="grid grid-cols-2 gap-1">
        <Button :variant="shape.notchCorner === 'tl' ? 'default' : 'outline'" size="sm" @click="setNotchCorner('tl')">TL</Button>
        <Button :variant="shape.notchCorner === 'tr' ? 'default' : 'outline'" size="sm" @click="setNotchCorner('tr')">TR</Button>
        <Button :variant="shape.notchCorner === 'bl' ? 'default' : 'outline'" size="sm" @click="setNotchCorner('bl')">BL</Button>
        <Button :variant="shape.notchCorner === 'br' ? 'default' : 'outline'" size="sm" @click="setNotchCorner('br')">BR</Button>
      </div>
    </section>

    <section>
      <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Notch size</div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">W</div>
          <Input type="number" :min="0" :model-value="shape.notchW"
            @update:model-value="(v: any) => canvas.updateShape(shape.id, { notchW: +v } as any)"
            @blur="commit" />
        </label>
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">H</div>
          <Input type="number" :min="0" :model-value="shape.notchH"
            @update:model-value="(v: any) => canvas.updateShape(shape.id, { notchH: +v } as any)"
            @blur="commit" />
        </label>
      </div>
    </section>

    <section>
      <div class="flex items-center justify-between mb-2">
        <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Outer radii</div>
        <label class="text-xs flex items-center gap-1 cursor-pointer select-none">
          <input type="checkbox" v-model="linkOuter" />Link
        </label>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <label v-for="k in (['tl','tr','bl','br'] as const)" :key="k" class="block">
          <div class="text-xs text-muted-foreground mb-1 uppercase">{{ k }}</div>
          <Input type="number" :min="0" :model-value="shape.radii[k]"
            @update:model-value="(v: any) => setRadius(k, +v)"
            @blur="commit" />
        </label>
      </div>
    </section>

    <section>
      <div class="flex items-center justify-between mb-2">
        <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Inner radii</div>
        <label class="text-xs flex items-center gap-1 cursor-pointer select-none">
          <input type="checkbox" v-model="linkInner" />Link
        </label>
      </div>
      <div class="grid grid-cols-2 gap-2">
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">Inner A</div>
          <Input type="number" :min="0" :model-value="shape.radii.innerA"
            @update:model-value="(v: any) => setRadius('innerA', +v)"
            @blur="commit" />
        </label>
        <label class="block">
          <div class="text-xs text-muted-foreground mb-1">Inner B</div>
          <Input type="number" :min="0" :model-value="shape.radii.innerB"
            @update:model-value="(v: any) => setRadius('innerB', +v)"
            @blur="commit" />
        </label>
      </div>
    </section>
  </div>
</template>
