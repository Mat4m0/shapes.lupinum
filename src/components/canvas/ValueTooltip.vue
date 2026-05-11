<script setup lang="ts">
import { liveTooltip } from '@/composables/useDragAndResize'
</script>

<template>
  <teleport to="body">
    <div
      v-if="liveTooltip"
      class="pointer-events-none fixed z-[200] text-xs bg-popover text-popover-foreground border rounded px-2 py-1 shadow-md tabular-nums"
      :style="{ left: (liveTooltip.x + 14) + 'px', top: (liveTooltip.y + 14) + 'px' }"
    >
      {{ liveTooltip.text }}
    </div>
  </teleport>
</template>
