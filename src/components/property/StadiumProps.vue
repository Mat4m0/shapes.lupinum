<script setup lang="ts">
import { useCanvasStore } from '@/stores/canvas'
import { useHistory } from '@/composables/useHistory'
import { Button } from '@/components/ui'
import type { StadiumShape } from '@/shapes/types'

const props = defineProps<{ shape: StadiumShape }>()
const canvas = useCanvasStore()
const { commit } = useHistory()

function set(orientation: 'horizontal' | 'vertical') {
  canvas.updateShape(props.shape.id, { orientation } as any)
  commit()
}
</script>

<template>
  <section>
    <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Orientation</div>
    <div class="flex gap-1">
      <Button :variant="shape.orientation === 'horizontal' ? 'default' : 'outline'" size="sm" @click="set('horizontal')">Horizontal</Button>
      <Button :variant="shape.orientation === 'vertical' ? 'default' : 'outline'" size="sm" @click="set('vertical')">Vertical</Button>
    </div>
  </section>
</template>
