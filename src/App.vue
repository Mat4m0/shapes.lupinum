<script setup lang="ts">
import { onMounted, ref } from 'vue'
import Toolbar from '@/components/panels/Toolbar.vue'
import Canvas from '@/components/canvas/Canvas.vue'
import PropertyPanel from '@/components/panels/PropertyPanel.vue'
import ExportDialog from '@/components/panels/ExportDialog.vue'
import { useKeyboardShortcuts } from '@/composables/useKeyboardShortcuts'
import { usePersistence } from '@/composables/usePersistence'

const exportOpen = ref(false)

useKeyboardShortcuts({ onExport: () => exportOpen.value = true })

const { load, reset, start } = usePersistence()

onMounted(() => {
  load()
  start()
})

function resetAll() {
  if (confirm('Reset the canvas? This clears all shapes and settings.')) reset()
}
</script>

<template>
  <div class="flex flex-col h-full">
    <Toolbar @open-export="exportOpen = true" />
    <div class="flex-1 flex min-h-0">
      <main class="flex-1 relative min-w-0">
        <Canvas />
        <button
          class="absolute bottom-3 left-3 text-xs text-muted-foreground hover:text-foreground px-2 py-1 rounded bg-background/80 backdrop-blur border"
          @click="resetAll"
        >Reset canvas</button>
      </main>
      <PropertyPanel />
    </div>
    <ExportDialog v-model:open="exportOpen" />
  </div>
</template>

<style>
.bg-checker { background: white; }
</style>
