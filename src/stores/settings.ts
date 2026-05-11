import { defineStore } from 'pinia'
import { computed, reactive } from 'vue'

export const useSettingsStore = defineStore('settings', () => {
  const goo = reactive({ enabled: true, strength: 8 })
  const grid = reactive({ visible: false, size: 16, snap: false })
  const smartGuides = reactive({ enabled: true, tolerance: 4 })
  const canvas = reactive({ width: 800, height: 600, background: '#FAFAF7' })

  const gooContrast = computed(() => Math.max(10, 18 - goo.strength * 0.3))

  function reset() {
    goo.enabled = true; goo.strength = 8
    grid.visible = false; grid.size = 16; grid.snap = false
    smartGuides.enabled = true; smartGuides.tolerance = 4
    canvas.width = 800; canvas.height = 600; canvas.background = '#FAFAF7'
  }

  return { goo, grid, smartGuides, canvas, gooContrast, reset }
})
