import type { PointerEvent } from 'react'

const still = window.matchMedia('(prefers-reduced-motion: reduce)')

// Tilts an element toward a mouse pointer through the --rx and --ry CSS variables.
export const useTilt = () => ({
  onPointerMove: (e: PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || still.matches) return
    const el = e.currentTarget, r = el.getBoundingClientRect()
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`)
    el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 9}deg`)
  },
  onPointerLeave: (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.removeProperty('--rx')
    e.currentTarget.style.removeProperty('--ry')
  },
})
