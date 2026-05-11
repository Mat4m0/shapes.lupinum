<script setup lang="ts">
const props = defineProps<{ modelValue: boolean; disabled?: boolean }>()
const emit = defineEmits<{ 'update:modelValue': [v: boolean] }>()
function toggle() { if (!props.disabled) emit('update:modelValue', !props.modelValue) }
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :disabled="disabled"
    :class="[
      'relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50',
      modelValue ? 'bg-primary' : 'bg-secondary border border-input'
    ]"
    @click="toggle"
  >
    <span
      :class="[
        'pointer-events-none block h-4 w-4 rounded-full bg-white shadow ring-0 transition-transform translate-y-0.5',
        modelValue ? 'translate-x-4' : 'translate-x-0.5'
      ]"
    />
  </button>
</template>
