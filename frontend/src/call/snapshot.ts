// Saves the video tiles on screen as one PNG.
export function snapshot(grid: HTMLElement, code: string) {
  const tiles = [...grid.querySelectorAll('figure')]
  const cols = Math.ceil(Math.sqrt(tiles.length)), rows = Math.ceil(tiles.length / cols)
  const W = 640, H = 360
  const canvas = Object.assign(document.createElement('canvas'), { width: cols * W, height: rows * H })
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#070404'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  tiles.forEach((tile, i) => {
    const video = tile.querySelector('video')!
    const x = (i % cols) * W, y = Math.floor(i / cols) * H
    if (!tile.classList.contains('is-off') && video.videoWidth) {
      const k = Math.min(W / video.videoWidth, H / video.videoHeight)
      ctx.filter = getComputedStyle(video).filter
      ctx.drawImage(video, x + (W - video.videoWidth * k) / 2, y + (H - video.videoHeight * k) / 2, video.videoWidth * k, video.videoHeight * k)
      ctx.filter = 'none'
    }
    ctx.fillStyle = '#f6ddd6'
    ctx.font = '20px sans-serif'
    ctx.fillText(tile.querySelector('figcaption')!.textContent ?? '', x + 16, y + H - 16)
  })
  canvas.toBlob((blob) => {
    if (!blob) return
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `mytime-${code.replace(/[^\w-]/g, '') || 'call'}.png` })
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  })
}
