import { onBeforeUnmount, onMounted } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useSettingsStore } from '@/stores/settings'
import { useHistory } from '@/composables/useHistory'
import { useViewport } from '@/composables/useViewport'

type ClipboardSlot = { ids: string[]; data: string }

let clipboard: ClipboardSlot | null = null

export function useKeyboardShortcuts(opts: { onExport?: () => void } = {}) {
  const canvas = useCanvasStore()
  const settings = useSettingsStore()
  const { commit, undo, redo } = useHistory()
  const { zoomBy, fitToCanvas } = useViewport()

  function isEditable(target: EventTarget | null) {
    if (!(target instanceof HTMLElement)) return false
    const tag = target.tagName
    return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable
  }

  function svgRectCenter() {
    const svg = document.getElementById('app-canvas-svg')
    if (!svg) return { x: 0, y: 0 }
    const r = svg.getBoundingClientRect()
    return { x: r.width / 2, y: r.height / 2 }
  }

  function handler(e: KeyboardEvent) {
    if (isEditable(e.target)) return
    const mod = e.metaKey || e.ctrlKey

    if (mod) {
      switch (e.key.toLowerCase()) {
        case 'a': e.preventDefault(); canvas.selectAll(); return
        case 'z':
          e.preventDefault()
          if (e.shiftKey) redo()
          else undo()
          return
        case 'd':
          if (canvas.selectedIds.length === 0) return
          e.preventDefault()
          canvas.duplicateSelection()
          commit()
          return
        case 'c': {
          if (canvas.selectedIds.length === 0) return
          e.preventDefault()
          const data = JSON.stringify(canvas.selectedShapes)
          clipboard = { ids: canvas.selectedIds.slice(), data }
          return
        }
        case 'v': {
          if (!clipboard) return
          e.preventDefault()
          try {
            const shapes = JSON.parse(clipboard.data)
            const newIds: string[] = []
            for (const s of shapes) {
              s.id = crypto.randomUUID().slice(0, 8)
              s.x += 16; s.y += 16
              canvas.addShape(s)
              newIds.push(s.id)
            }
            canvas.selectMany(newIds)
            commit()
          } catch { /* ignore */ }
          return
        }
        case ']':
          e.preventDefault()
          for (const id of canvas.selectedIds) {
            if (e.shiftKey) canvas.bringToFront(id)
            else canvas.bringForward(id)
          }
          commit()
          return
        case '[':
          e.preventDefault()
          for (const id of canvas.selectedIds) {
            if (e.shiftKey) canvas.sendToBack(id)
            else canvas.sendBackward(id)
          }
          commit()
          return
        case 'e':
          e.preventDefault()
          opts.onExport?.()
          return
        case '=':
        case '+': {
          e.preventDefault()
          const c = svgRectCenter()
          zoomBy(1.2, c.x, c.y)
          return
        }
        case '-': {
          e.preventDefault()
          const c = svgRectCenter()
          zoomBy(1 / 1.2, c.x, c.y)
          return
        }
        case '0': {
          e.preventDefault()
          const svg = document.getElementById('app-canvas-svg')
          if (svg) {
            const r = svg.getBoundingClientRect()
            fitToCanvas(r.width, r.height)
          }
          return
        }
        case '1':
          e.preventDefault()
          canvas.setViewport({ zoom: 1 })
          return
      }
    }

    switch (e.key) {
      case 'Escape':
        canvas.select(null)
        return
      case 'Delete':
      case 'Backspace':
        if (canvas.selectedIds.length === 0) return
        e.preventDefault()
        canvas.deleteSelection()
        commit()
        return
      case 'ArrowLeft':
      case 'ArrowRight':
      case 'ArrowUp':
      case 'ArrowDown': {
        if (canvas.selectedIds.length === 0) return
        e.preventDefault()
        const step = e.shiftKey ? 10 : 1
        const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0
        const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0
        canvas.moveSelection(dx, dy)
        commit()
        return
      }
      case 'g':
      case 'G':
        settings.goo.enabled = !settings.goo.enabled
        return
      case '\'':
        settings.grid.visible = !settings.grid.visible
        return
    }
  }

  onMounted(() => window.addEventListener('keydown', handler))
  onBeforeUnmount(() => window.removeEventListener('keydown', handler))
}
