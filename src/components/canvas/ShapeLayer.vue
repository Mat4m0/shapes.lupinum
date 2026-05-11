<script setup lang="ts">
import { computed } from 'vue'
import { useCanvasStore } from '@/stores/canvas'
import { useSettingsStore } from '@/stores/settings'
import Shape from './Shape.vue'

const canvas = useCanvasStore()
const settings = useSettingsStore()

const filterAttr = computed(() => settings.goo.enabled ? 'url(#shape-goo)' : undefined)
</script>

<template>
  <g :filter="filterAttr">
    <Shape v-for="s in canvas.sortedShapes" :key="s.id" :shape="s" />
  </g>
</template>
