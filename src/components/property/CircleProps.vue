<script setup lang="ts">
import { useCanvasStore } from '@/stores/canvas'
import { useHistory } from '@/composables/useHistory'
import { Button } from '@/components/ui'
import type { CircleShape } from '@/shapes/types'

const props = defineProps<{ shape: CircleShape }>()
const canvas = useCanvasStore()
const { commit } = useHistory()

function makeCircle() {
  const d = Math.max(props.shape.w, props.shape.h)
  canvas.updateShape(props.shape.id, { w: d, h: d })
  commit()
}
</script>

<template>
  <section>
    <div class="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Ellipse</div>
    <div class="text-xs text-muted-foreground mb-2">
      Width = Height makes a circle. Shift-drag corner handles to constrain.
    </div>
    <Button variant="outline" size="sm" @click="makeCircle">Make circular</Button>
  </section>
</template>
