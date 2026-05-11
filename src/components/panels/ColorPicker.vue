<script setup lang="ts">
import { ref, watch } from 'vue'
import { useBrandStore } from '@/stores/brand'
import { Popover, Input, Button } from '@/components/ui'

const props = defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [v: string] }>()
const brand = useBrandStore()

const hex = ref(props.modelValue)
watch(() => props.modelValue, v => hex.value = v)

function applyHex(v: string) {
  // Allow input with or without leading #
  const clean = v.startsWith('#') ? v : `#${v}`
  if (/^#([0-9a-f]{6}|[0-9a-f]{3})$/i.test(clean)) {
    emit('update:modelValue', clean)
  }
}

function pickSwatch(c: string) {
  hex.value = c
  emit('update:modelValue', c)
}

function saveToPalette() {
  brand.addColor(props.modelValue)
}
</script>

<template>
  <Popover align="start">
    <template #trigger>
      <button
        type="button"
        class="flex items-center gap-2 w-full border rounded-md h-9 px-2.5 bg-background hover:bg-accent transition-colors"
      >
        <span class="block w-5 h-5 rounded border" :style="{ background: modelValue }" />
        <span class="text-sm tabular-nums font-mono">{{ modelValue.toUpperCase() }}</span>
      </button>
    </template>
    <template #default>
      <div class="w-60 space-y-3">
        <div>
          <div class="text-xs text-muted-foreground mb-1.5">Brand palette</div>
          <div class="grid grid-cols-6 gap-1.5">
            <button
              v-for="c in brand.activePalette?.colors ?? []" :key="c"
              type="button"
              class="w-7 h-7 rounded border hover:scale-110 transition-transform"
              :style="{ background: c, outline: modelValue === c ? '2px solid #3b82f6' : '' }"
              @click="pickSwatch(c)"
              :title="c"
            />
          </div>
        </div>
        <div>
          <div class="text-xs text-muted-foreground mb-1.5">Custom</div>
          <div class="flex items-center gap-2">
            <input
              type="color"
              :value="modelValue"
              class="w-9 h-9 rounded border cursor-pointer"
              @input="(e: any) => emit('update:modelValue', e.target.value)"
            />
            <Input
              v-model="hex"
              class="font-mono"
              @blur="applyHex(hex)"
            />
          </div>
        </div>
        <div class="flex justify-end">
          <Button variant="outline" size="sm" @click="saveToPalette">Save to palette</Button>
        </div>
      </div>
    </template>
  </Popover>
</template>
