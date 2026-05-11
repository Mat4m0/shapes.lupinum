import { useCanvasStore } from '@/stores/canvas'
import { useSettingsStore } from '@/stores/settings'
import { defFor } from '@/shapes'
import { combinedBBox } from '@/utils/geometry'

export interface ExportOptions {
  padding?: number
  background?: 'transparent' | 'canvas' | 'custom'
  customColor?: string
}

function timestamp() {
  const d = new Date()
  const pad = (n: number) => n.toString().padStart(2, '0')
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
}

export function useExport() {
  const canvas = useCanvasStore()
  const settings = useSettingsStore()

  function buildSvg(opts: ExportOptions = {}): { svg: string; width: number; height: number; filename: string } {
    const padding = opts.padding ?? 16
    const shapes = canvas.sortedShapes
    const bbox = combinedBBox(shapes) ?? { x: 0, y: 0, w: settings.canvas.width, h: settings.canvas.height }
    const vbX = bbox.x - padding
    const vbY = bbox.y - padding
    const vbW = bbox.w + padding * 2
    const vbH = bbox.h + padding * 2

    const indent = '  '
    const lines: string[] = []
    lines.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${round(vbX)} ${round(vbY)} ${round(vbW)} ${round(vbH)}" width="${round(vbW)}" height="${round(vbH)}">`)

    if (settings.goo.enabled) {
      const contrast = settings.gooContrast
      lines.push(`${indent}<defs>`)
      lines.push(`${indent}${indent}<filter id="goo">`)
      lines.push(`${indent}${indent}${indent}<feGaussianBlur in="SourceGraphic" stdDeviation="${settings.goo.strength}" result="blur" />`)
      lines.push(`${indent}${indent}${indent}<feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 ${contrast} ${-contrast / 2}" result="goo" />`)
      lines.push(`${indent}${indent}${indent}<feComposite in="SourceGraphic" in2="goo" operator="atop" />`)
      lines.push(`${indent}${indent}</filter>`)
      lines.push(`${indent}</defs>`)
    }

    let bgFill = ''
    if (opts.background === 'canvas') bgFill = settings.canvas.background
    else if (opts.background === 'custom' && opts.customColor) bgFill = opts.customColor
    if (bgFill) {
      lines.push(`${indent}<rect x="${round(vbX)}" y="${round(vbY)}" width="${round(vbW)}" height="${round(vbH)}" fill="${bgFill}" />`)
    }

    const openGroup = settings.goo.enabled ? `${indent}<g filter="url(#goo)">` : `${indent}<g>`
    lines.push(openGroup)
    for (const s of shapes) {
      if (!s.visible) continue
      const d = defFor(s).path(s)
      const opacityAttr = s.opacity < 1 ? ` fill-opacity="${s.opacity}"` : ''
      lines.push(`${indent}${indent}<path d="${d}" fill="${s.color}"${opacityAttr} />`)
    }
    lines.push(`${indent}</g>`)
    lines.push('</svg>')

    return {
      svg: lines.join('\n'),
      width: vbW,
      height: vbH,
      filename: `brand-asset-${timestamp()}.svg`,
    }
  }

  async function exportPng(scale = 2, opts: ExportOptions = {}): Promise<{ blob: Blob; filename: string }> {
    const { svg, width, height } = buildSvg(opts)
    const svgBlob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(svgBlob)
    try {
      const img = await loadImage(url)
      const cv = document.createElement('canvas')
      cv.width = Math.round(width * scale)
      cv.height = Math.round(height * scale)
      const ctx = cv.getContext('2d')!
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(img, 0, 0, cv.width, cv.height)
      const blob = await new Promise<Blob>((resolve, reject) => {
        cv.toBlob(b => b ? resolve(b) : reject(new Error('toBlob failed')), 'image/png')
      })
      return { blob, filename: `brand-asset-${timestamp()}@${scale}x.png` }
    } finally {
      URL.revokeObjectURL(url)
    }
  }

  function toJsxSnippet(svg: string): string {
    return svg
      .replace(/<svg/, '<svg')
      .replace(/class=/g, 'className=')
      .replace(/stroke-width/g, 'strokeWidth')
      .replace(/stroke-dasharray/g, 'strokeDasharray')
      .replace(/fill-opacity/g, 'fillOpacity')
      .replace(/stroke-linecap/g, 'strokeLinecap')
      .replace(/stroke-linejoin/g, 'strokeLinejoin')
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  return { buildSvg, exportPng, toJsxSnippet, downloadBlob }
}

function round(n: number) { return Math.round(n * 100) / 100 }

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = (e) => reject(e)
    img.src = url
  })
}
