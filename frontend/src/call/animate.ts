import { flushSync } from 'react-dom'

// Morphs tiles between layouts where the browser can; elsewhere the change is instant.
export function animate(change: () => void) {
  if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  document.startViewTransition(() => flushSync(change))
}
