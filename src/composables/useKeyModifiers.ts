import { reactive, onMounted, onBeforeUnmount } from 'vue'
import type { DragModifiers } from '@/shapes/types'

const state = reactive<DragModifiers & { space: boolean }>({
  shift: false, alt: false, meta: false, ctrl: false, space: false,
})

let listenerCount = 0

function onKeyDown(e: KeyboardEvent) {
  state.shift = e.shiftKey
  state.alt = e.altKey
  state.meta = e.metaKey
  state.ctrl = e.ctrlKey
  if (e.code === 'Space') {
    const target = e.target as HTMLElement | null
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return
    state.space = true
    e.preventDefault()
  }
}

function onKeyUp(e: KeyboardEvent) {
  state.shift = e.shiftKey
  state.alt = e.altKey
  state.meta = e.metaKey
  state.ctrl = e.ctrlKey
  if (e.code === 'Space') state.space = false
}

function onBlur() {
  state.shift = false; state.alt = false; state.meta = false; state.ctrl = false; state.space = false
}

export function useKeyModifiers() {
  onMounted(() => {
    listenerCount++
    if (listenerCount === 1) {
      window.addEventListener('keydown', onKeyDown)
      window.addEventListener('keyup', onKeyUp)
      window.addEventListener('blur', onBlur)
    }
  })
  onBeforeUnmount(() => {
    listenerCount--
    if (listenerCount === 0) {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
    }
  })
  return state
}

// Read-only accessor for use outside component contexts.
export function modifiersSnapshot(): DragModifiers {
  return { shift: state.shift, alt: state.alt, meta: state.meta, ctrl: state.ctrl }
}

export function spaceHeld(): boolean { return state.space }
