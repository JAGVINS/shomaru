import { toValue, watchEffect } from 'vue'

const DEFAULT_DESCRIPTION = 'SHOMARU — Timeless leather footwear, refined for every step.'

export function usePageMeta(title, description) {
  watchEffect(() => {
    const t = toValue(title)
    document.title = t ? `${t} — SHOMARU` : 'SHOMARU — Leather Footwear'
    document.querySelector('meta[name="description"]')?.setAttribute('content', toValue(description) || DEFAULT_DESCRIPTION)
  })
}
