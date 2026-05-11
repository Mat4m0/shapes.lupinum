<script setup lang="ts">
import { cn } from '@/lib/utils'

defineProps<{
  modelValue: string | number
  type?: string
  placeholder?: string
  step?: number | string
  min?: number | string
  max?: number | string
  disabled?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  blur: [e: FocusEvent]
  focus: [e: FocusEvent]
}>()

function onInput(e: Event) {
  const target = e.target as HTMLInputElement
  const v = (e.target as HTMLInputElement).type === 'number' ? target.valueAsNumber : target.value
  emit('update:modelValue', v as any)
}
</script>

<template>
  <input
    :type="type ?? 'text'"
    :class="cn('flex h-8 w-full rounded-md border border-input bg-background px-2.5 py-1 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 tabular-nums')"
    :value="modelValue"
    :placeholder="placeholder"
    :step="step"
    :min="min"
    :max="max"
    :disabled="disabled"
    @input="onInput"
    @blur="emit('blur', $event)"
    @focus="emit('focus', $event)"
  />
</template>
