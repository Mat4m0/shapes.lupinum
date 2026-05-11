import { ref, toRaw } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import type { Shape } from '@/shapes/types'

const past = ref<Shape[][]>([])
const future = ref<Shape[][]>([])
const MAX = 100

function snapshot(): Shape[] {
  const canvas = useCanvasStore()
  return structuredClone(toRaw(canvas.shapes))
}

export function useHistory() {
  const canvas = useCanvasStore()

  function commit() {
    past.value.push(snapshot())
    future.value = []
    if (past.value.length > MAX) past.value.shift()
  }

  function undo() {
    if (past.value.length === 0) return
    const cur = snapshot()
    const prev = past.value.pop()!
    future.value.push(cur)
    canvas.replaceAll(prev)
  }

  function redo() {
    if (future.value.length === 0) return
    const cur = snapshot()
    const next = future.value.pop()!
    past.value.push(cur)
    canvas.replaceAll(next)
  }

  function clear() {
    past.value = []
    future.value = []
  }

  return { commit, undo, redo, clear, past, future }
}
