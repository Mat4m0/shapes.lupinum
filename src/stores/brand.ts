import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export interface Palette {
  id: string
  name: string
  colors: string[]
}

const DEFAULT_PALETTE: Palette = {
  id: 'lupinum',
  name: 'Lupinum',
  colors: ['#3FD4B8', '#F2B637', '#F25A4E', '#1D1D1B', '#FAFAF7', '#FFFFFF'],
}

export const useBrandStore = defineStore('brand', () => {
  const palettes = ref<Palette[]>([DEFAULT_PALETTE])
  const activePaletteId = ref<string>(DEFAULT_PALETTE.id)

  const activePalette = computed(() =>
    palettes.value.find(p => p.id === activePaletteId.value) ?? palettes.value[0]
  )

  function addColor(hex: string) {
    const p = activePalette.value
    if (!p) return
    if (!p.colors.includes(hex)) p.colors.push(hex)
  }

  function removeColor(hex: string) {
    const p = activePalette.value
    if (!p) return
    p.colors = p.colors.filter(c => c !== hex)
  }

  function addPalette(name: string) {
    const p: Palette = { id: crypto.randomUUID().slice(0, 8), name, colors: [] }
    palettes.value.push(p)
    activePaletteId.value = p.id
  }

  function reset() {
    palettes.value = [{ ...DEFAULT_PALETTE, colors: [...DEFAULT_PALETTE.colors] }]
    activePaletteId.value = DEFAULT_PALETTE.id
  }

  return { palettes, activePaletteId, activePalette, addColor, removeColor, addPalette, reset }
})
