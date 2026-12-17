import { site } from '../site.config.js'

/** Meta Pixel helper — silently does nothing until a real Pixel ID is set. */
export function track(event, params) {
  try {
    if (typeof window.fbq === 'function') window.fbq('track', event, params)
  } catch {
    /* never let analytics break the page */
  }
}

/** wa.me link with a pre-filled message to the owner. */
export const waLink = (text) =>
  `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(text)}`

/**
 * Open WhatsApp inside the click handler (so pop-up blockers allow it).
 * Falls back to same-tab navigation, which in-app browsers
 * (Instagram / Facebook) hand over to the WhatsApp app.
 */
export function openWhatsApp(text) {
  const url = waLink(text)
  let w = null
  try {
    w = window.open(url, '_blank')
    if (w) w.opener = null
  } catch {
    w = null
  }
  // top-level only: inside an iframe (a preview, an embed) the success
  // screen's plain link is the way out instead
  let framed = false
  try {
    framed = window.top !== window.self
  } catch {
    framed = true
  }
  if (!w && !framed) window.location.href = url
  return url
}

export const telLink = () => `tel:${site.contact.phoneTel}`
