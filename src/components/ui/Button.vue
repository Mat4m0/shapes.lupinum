<script setup lang="ts">
import { computed } from 'vue'
import { cn } from '@/lib/utils'

type Variant = 'default' | 'secondary' | 'outline' | 'ghost' | 'destructive'
type Size = 'sm' | 'md' | 'icon'

const props = withDefaults(defineProps<{
  variant?: Variant
  size?: Size
  active?: boolean
  disabled?: boolean
  type?: 'button' | 'submit'
  title?: string
}>(), {
  variant: 'default',
  size: 'md',
  active: false,
  disabled: false,
  type: 'button',
})

const classes = computed(() => {
  const base = 'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 select-none'
  const variants: Record<Variant, string> = {
    default: 'bg-primary text-primary-foreground hover:bg-primary/90',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
    ghost: 'hover:bg-accent hover:text-accent-foreground',
    destructive: 'bg-destructive text-white hover:bg-destructive/90',
  }
  const sizes: Record<Size, string> = {
    sm: 'h-8 px-2.5 text-xs',
    md: 'h-9 px-3',
    icon: 'h-9 w-9',
  }
  const activeCls = props.active ? 'bg-accent text-accent-foreground' : ''
  return cn(base, variants[props.variant], sizes[props.size], activeCls)
})
</script>

<template>
  <button :type="type" :class="classes" :disabled="disabled" :title="title">
    <slot />
  </button>
</template>
