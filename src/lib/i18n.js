import { useCallback } from 'react'
import { useStore } from './store.js'

/** Pick the current language from a { en, ta } object (strings pass through). */
export const pick = (obj, lang) => {
  if (obj == null) return ''
  if (typeof obj === 'string' || typeof obj === 'number') return String(obj)
  return obj[lang] ?? obj.en ?? ''
}

/** Fill "{name}" placeholders. */
export const fill = (tpl, vars) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''))

/** const t = useT(); t(site.copy.arrival.tagline) */
export function useT() {
  const lang = useStore((s) => s.lang)
  return useCallback((obj) => pick(obj, lang), [lang])
}

export const useLang = () => useStore((s) => s.lang)
