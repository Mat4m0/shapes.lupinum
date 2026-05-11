import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { Shape } from '@/shapes/types'

export interface Viewport {
  x: number
  y: number
  zoom: number
}

export const useCanvasStore = defineStore('canvas', () => {
  const shapes = ref<Shape[]>([])
  const selectedIds = ref<string[]>([])
  const hoveredId = ref<string | null>(null)
  const viewport = ref<Viewport>({ x: 0, y: 0, zoom: 1 })

  const selectedShapes = computed(() =>
    shapes.value.filter(s => selectedIds.value.includes(s.id))
  )

  const sortedShapes = computed(() =>
    [...shapes.value].sort((a, b) => a.zIndex - b.zIndex)
  )

  function nextZ() {
    return shapes.value.length === 0 ? 0 : Math.max(...shapes.value.map(s => s.zIndex)) + 1
  }

  function addShape(shape: Shape) {
    shape.zIndex = nextZ()
    shapes.value.push(shape)
    selectedIds.value = [shape.id]
  }

  function updateShape(id: string, patch: Partial<Shape>) {
    const idx = shapes.value.findIndex(s => s.id === id)
    if (idx === -1) return
    shapes.value[idx] = { ...shapes.value[idx], ...patch } as Shape
  }

  function updateShapes(updates: { id: string; patch: Partial<Shape> }[]) {
    for (const u of updates) updateShape(u.id, u.patch)
  }

  function deleteSelection() {
    const toDelete = new Set(selectedIds.value)
    shapes.value = shapes.value.filter(s => !toDelete.has(s.id))
    selectedIds.value = []
  }

  function deleteShape(id: string) {
    shapes.value = shapes.value.filter(s => s.id !== id)
    selectedIds.value = selectedIds.value.filter(x => x !== id)
  }

  function select(id: string | null, additive = false) {
    if (id === null) { selectedIds.value = []; return }
    if (additive) {
      if (selectedIds.value.includes(id)) {
        selectedIds.value = selectedIds.value.filter(x => x !== id)
      } else {
        selectedIds.value = [...selectedIds.value, id]
      }
    } else {
      selectedIds.value = [id]
    }
  }

  function selectMany(ids: string[]) {
    selectedIds.value = ids
  }

  function selectAll() {
    selectedIds.value = shapes.value.map(s => s.id)
  }

  function moveSelection(dx: number, dy: number) {
    for (const id of selectedIds.value) {
      const s = shapes.value.find(x => x.id === id)
      if (!s) continue
      updateShape(id, { x: s.x + dx, y: s.y + dy })
    }
  }

  function bringForward(id: string) {
    const s = shapes.value.find(x => x.id === id)
    if (!s) return
    const above = shapes.value.filter(x => x.zIndex > s.zIndex).sort((a, b) => a.zIndex - b.zIndex)[0]
    if (!above) return
    const tmp = s.zIndex; s.zIndex = above.zIndex; above.zIndex = tmp
  }

  function sendBackward(id: string) {
    const s = shapes.value.find(x => x.id === id)
    if (!s) return
    const below = shapes.value.filter(x => x.zIndex < s.zIndex).sort((a, b) => b.zIndex - a.zIndex)[0]
    if (!below) return
    const tmp = s.zIndex; s.zIndex = below.zIndex; below.zIndex = tmp
  }

  function bringToFront(id: string) {
    const s = shapes.value.find(x => x.id === id)
    if (!s) return
    s.zIndex = nextZ()
  }

  function sendToBack(id: string) {
    const s = shapes.value.find(x => x.id === id)
    if (!s) return
    const min = Math.min(...shapes.value.map(x => x.zIndex))
    s.zIndex = min - 1
  }

  function duplicateSelection(): string[] {
    const newIds: string[] = []
    for (const id of selectedIds.value) {
      const s = shapes.value.find(x => x.id === id)
      if (!s) continue
      const clone = structuredClone(s) as Shape
      clone.id = crypto.randomUUID().slice(0, 8)
      clone.x += 16
      clone.y += 16
      clone.zIndex = nextZ()
      shapes.value.push(clone)
      newIds.push(clone.id)
    }
    selectedIds.value = newIds
    return newIds
  }

  function replaceAll(next: Shape[]) {
    shapes.value = next
    selectedIds.value = []
  }

  function setViewport(v: Partial<Viewport>) {
    viewport.value = { ...viewport.value, ...v }
  }

  function reset() {
    shapes.value = []
    selectedIds.value = []
    hoveredId.value = null
    viewport.value = { x: 0, y: 0, zoom: 1 }
  }

  return {
    shapes, selectedIds, hoveredId, viewport,
    selectedShapes, sortedShapes,
    addShape, updateShape, updateShapes,
    deleteSelection, deleteShape,
    select, selectMany, selectAll,
    moveSelection,
    bringForward, sendBackward, bringToFront, sendToBack,
    duplicateSelection,
    replaceAll, setViewport, reset,
  }
})
