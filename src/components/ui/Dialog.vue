<script setup lang="ts">
import { watch } from 'vue'

const props = defineProps<{ open: boolean; title?: string }>()
const emit = defineEmits<{ 'update:open': [v: boolean] }>()

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') emit('update:open', false)
}

watch(() => props.open, (v) => {
  if (v) document.addEventListener('keydown', onKey)
  else document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <teleport to="body">
    <transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="open" class="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center" @mousedown.self="emit('update:open', false)">
        <div class="bg-popover text-popover-foreground rounded-lg shadow-xl border w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <div v-if="title || $slots.header" class="px-5 py-3 border-b flex items-center justify-between">
            <h2 v-if="title" class="text-base font-semibold">{{ title }}</h2>
            <slot name="header" />
            <button @click="emit('update:open', false)" class="text-muted-foreground hover:text-foreground text-lg leading-none">×</button>
          </div>
          <div class="flex-1 overflow-auto p-5">
            <slot />
          </div>
          <div v-if="$slots.footer" class="px-5 py-3 border-t flex items-center justify-end gap-2">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>
