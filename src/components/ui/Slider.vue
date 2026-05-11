<script setup lang="ts">
const props = defineProps<{
  modelValue: number
  min?: number
  max?: number
  step?: number
}>()

const emit = defineEmits<{
  'update:modelValue': [value: number]
  change: [value: number]
}>()

function onInput(e: Event) {
  const v = (e.target as HTMLInputElement).valueAsNumber
  emit('update:modelValue', v)
}

function onChange(e: Event) {
  const v = (e.target as HTMLInputElement).valueAsNumber
  emit('change', v)
}
</script>

<template>
  <input
    type="range"
    :min="min ?? 0"
    :max="max ?? 100"
    :step="step ?? 1"
    :value="modelValue"
    class="w-full accent-foreground cursor-pointer"
    @input="onInput"
    @change="onChange"
  />
</template>
