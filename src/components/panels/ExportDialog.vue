<script setup lang="ts">
import { computed, ref } from 'vue'
import { Dialog, Button, Toggle } from '@/components/ui'
import { useExport } from '@/composables/useExport'
import { Copy, Check, Download } from 'lucide-vue-next'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [v: boolean] }>()

const { buildSvg, exportPng, toJsxSnippet, downloadBlob } = useExport()

const tab = ref<'svg' | 'png' | 'code'>('svg')
const includeBg = ref(false)
const scale = ref<1 | 2 | 3>(2)
const codeMode = ref<'plain' | 'jsx'>('plain')
const copied = ref(false)

const built = computed(() => buildSvg({ background: includeBg.value ? 'canvas' : 'transparent' }))

const codeOutput = computed(() => codeMode.value === 'plain' ? built.value.svg : toJsxSnippet(built.value.svg))

function downloadSvg() {
  const { svg, filename } = built.value
  downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), filename)
}

async function downloadPng() {
  const { blob, filename } = await exportPng(scale.value, { background: includeBg.value ? 'canvas' : 'transparent' })
  downloadBlob(blob, filename)
}

async function copyCode() {
  try {
    await navigator.clipboard.writeText(codeOutput.value)
    copied.value = true
    setTimeout(() => copied.value = false, 1500)
  } catch {
    // fallback handled inline
  }
}
</script>

<template>
  <Dialog :open="open" title="Export" @update:open="(v) => emit('update:open', v)">
    <div class="flex border-b -mx-5 px-5 -mt-2 mb-4">
      <button
        v-for="t in (['svg','png','code'] as const)" :key="t"
        :class="['px-3 py-2 text-sm border-b-2 transition-colors', tab === t ? 'border-foreground font-medium' : 'border-transparent text-muted-foreground hover:text-foreground']"
        @click="tab = t"
      >{{ t.toUpperCase() }}</button>
    </div>

    <div class="flex items-center justify-between mb-4">
      <label class="flex items-center gap-2 text-sm">
        <Toggle v-model="includeBg" />
        Include background
      </label>
      <div class="text-xs text-muted-foreground tabular-nums">
        {{ Math.round(built.width) }} × {{ Math.round(built.height) }}
      </div>
    </div>

    <div v-if="tab === 'svg'" class="space-y-3">
      <div class="rounded-md border bg-checker p-6 flex items-center justify-center min-h-48 checker-bg">
        <div v-html="built.svg" class="max-w-full max-h-64 [&>svg]:max-w-full [&>svg]:max-h-64" />
      </div>
      <Button class="w-full" @click="downloadSvg"><Download :size="16" /> Download SVG</Button>
    </div>

    <div v-else-if="tab === 'png'" class="space-y-3">
      <div class="rounded-md border bg-checker p-6 flex items-center justify-center min-h-48 checker-bg">
        <div v-html="built.svg" class="max-w-full max-h-64 [&>svg]:max-w-full [&>svg]:max-h-64" />
      </div>
      <div class="flex items-center gap-2">
        <div class="text-sm">Resolution</div>
        <div class="flex gap-1">
          <Button v-for="s in [1,2,3] as const" :key="s" size="sm" :variant="scale === s ? 'default' : 'outline'" @click="scale = s">{{ s }}×</Button>
        </div>
      </div>
      <Button class="w-full" @click="downloadPng"><Download :size="16" /> Download PNG</Button>
    </div>

    <div v-else class="space-y-3">
      <div class="flex gap-1">
        <Button size="sm" :variant="codeMode === 'plain' ? 'default' : 'outline'" @click="codeMode = 'plain'">Plain SVG</Button>
        <Button size="sm" :variant="codeMode === 'jsx' ? 'default' : 'outline'" @click="codeMode = 'jsx'">JSX / React</Button>
      </div>
      <pre class="rounded-md border bg-muted text-xs p-3 max-h-72 overflow-auto font-mono whitespace-pre">{{ codeOutput }}</pre>
      <Button class="w-full" @click="copyCode">
        <component :is="copied ? Check : Copy" :size="16" />
        {{ copied ? 'Copied!' : 'Copy to clipboard' }}
      </Button>
    </div>

    <template #footer>
      <Button variant="outline" size="sm" @click="emit('update:open', false)">Close</Button>
    </template>
  </Dialog>
</template>
