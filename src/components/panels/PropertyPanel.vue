<script setup lang="ts">
import { computed, defineAsyncComponent, shallowRef, watch } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { defFor } from '@/shapes'
import CommonProps from '@/components/property/CommonProps.vue'
import MultiSelectProps from '@/components/property/MultiSelectProps.vue'
import BrandPalette from './BrandPalette.vue'

const canvas = useCanvasStore()
const selectedShape = computed(() => canvas.selectedShapes[0])

const SpecificProps = shallowRef<any>(null)

watch(selectedShape, (s) => {
  if (!s) { SpecificProps.value = null; return }
  const def = defFor(s)
  SpecificProps.value = defineAsyncComponent(def.propertyComponent)
}, { immediate: true })
</script>

<template>
  <aside class="w-72 border-l bg-card overflow-y-auto shrink-0">
    <div class="p-4">
      <div v-if="!selectedShape" class="text-sm text-muted-foreground py-8 text-center">
        <div class="font-medium mb-1">Nothing selected</div>
        <div class="text-xs">Click a shape on the canvas, or add one from the toolbar.</div>
      </div>

      <div v-else-if="canvas.selectedIds.length > 1" class="space-y-5">
        <div class="text-xs font-semibold uppercase tracking-wide">
          {{ canvas.selectedIds.length }} shapes selected
        </div>
        <MultiSelectProps />
        <BrandPalette />
      </div>

      <div v-else class="space-y-5">
        <div>
          <div class="text-xs font-semibold uppercase tracking-wide mb-1">{{ defFor(selectedShape).label }}</div>
          <div class="text-xs text-muted-foreground font-mono">{{ selectedShape.id }}</div>
        </div>
        <CommonProps :shape="selectedShape" />
        <component v-if="SpecificProps" :is="SpecificProps" :shape="selectedShape" />
        <BrandPalette />
      </div>
    </div>
  </aside>
</template>
