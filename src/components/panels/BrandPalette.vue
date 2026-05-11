<script setup lang="ts">
import { useBrandStore } from '@/stores/brand'
import { useCanvasStore } from '@/stores/canvas'
import { useHistory } from '@/composables/useHistory'
import { Button } from '@/components/ui'
import { Plus } from 'lucide-vue-next'
import { ref } from 'vue'

const brand = useBrandStore()
const canvas = useCanvasStore()
const { commit } = useHistory()
const customColor = ref('#3FD4B8')

function applyToSelection(color: string) {
  if (canvas.selectedIds.length === 0) return
  for (const id of canvas.selectedIds) canvas.updateShape(id, { color })
  commit()
}

function addCustom() {
  brand.addColor(customColor.value)
}
</script>

<template>
  <section>
    <div class="flex items-center justify-between mb-2">
      <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Brand palette</div>
    </div>
    <div class="grid grid-cols-6 gap-1.5 mb-2">
      <button
        v-for="c in brand.activePalette?.colors ?? []" :key="c"
        type="button"
        class="group relative w-7 h-7 rounded border hover:scale-110 transition-transform"
        :style="{ background: c }"
        :title="`Click to apply • ${c}`"
        @click="applyToSelection(c)"
      >
        <button
          type="button"
          class="opacity-0 group-hover:opacity-100 absolute -top-1 -right-1 w-3.5 h-3.5 bg-destructive text-white rounded-full text-[10px] leading-3 flex items-center justify-center"
          @click.stop="brand.removeColor(c)"
          title="Remove"
        >×</button>
      </button>
    </div>
    <div class="flex items-center gap-2">
      <input type="color" v-model="customColor" class="w-7 h-7 rounded border cursor-pointer" />
      <Button variant="outline" size="sm" @click="addCustom"><Plus :size="14" /> Add</Button>
    </div>
  </section>
</template>
