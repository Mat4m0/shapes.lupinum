import { watch, nextTick } from 'vue'
import { useDebounceFn } from '@vueuse/core'
import { useCanvasStore } from '@/stores/canvas'
import { useSettingsStore } from '@/stores/settings'
import { useBrandStore } from '@/stores/brand'

const KEY = 'shape-builder/v1'

export interface PersistedState {
  shapes: any[]
  viewport: any
  settings: {
    goo: any
    grid: any
    smartGuides: any
    canvas: any
  }
  brand: {
    palettes: any[]
    activePaletteId: string
  }
}

export function usePersistence() {
  const canvas = useCanvasStore()
  const settings = useSettingsStore()
  const brand = useBrandStore()

  function save() {
    try {
      const state = {
        shapes: canvas.shapes,
        viewport: canvas.viewport,
        settings: {
          goo: settings.goo,
          grid: settings.grid,
          smartGuides: settings.smartGuides,
          canvas: settings.canvas,
        },
        brand: {
          palettes: brand.palettes,
          activePaletteId: brand.activePaletteId,
        },
      }
      // JSON.stringify auto-unwraps reactive proxies and skips non-cloneable values.
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch (e) {
      console.warn('persistence save failed', e)
    }
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY)
      if (!raw) return
      const s = JSON.parse(raw) as PersistedState
      if (s.shapes) canvas.replaceAll(s.shapes)
      if (s.viewport) canvas.setViewport(s.viewport)
      if (s.settings?.goo) Object.assign(settings.goo, s.settings.goo)
      if (s.settings?.grid) Object.assign(settings.grid, s.settings.grid)
      if (s.settings?.smartGuides) Object.assign(settings.smartGuides, s.settings.smartGuides)
      if (s.settings?.canvas) Object.assign(settings.canvas, s.settings.canvas)
      if (s.brand?.palettes) brand.palettes = s.brand.palettes as any
      if (s.brand?.activePaletteId) brand.activePaletteId = s.brand.activePaletteId
    } catch (e) {
      console.warn('persistence load failed', e)
    }
  }

  function reset() {
    localStorage.removeItem(KEY)
    canvas.reset()
    settings.reset()
    brand.reset()
  }

  const debouncedSave = useDebounceFn(save, 500)

  function start() {
    nextTick(() => {
      watch(
        () => [canvas.shapes, canvas.viewport, settings.goo, settings.grid, settings.smartGuides, settings.canvas, brand.palettes],
        () => debouncedSave(),
        { deep: true },
      )
    })
  }

  return { load, save, reset, start }
}
