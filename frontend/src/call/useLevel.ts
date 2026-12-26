import { useEffect, useRef } from 'react'

let audio: AudioContext | undefined

// Writes the stream's loudness (0 to 1) to the --level CSS variable, without re-rendering.
export function useLevel(stream: MediaStream) {
  const ref = useRef<HTMLElement>(null)
  const tracks = stream.getAudioTracks().length
  useEffect(() => {
    if (!tracks) return
    audio ??= new AudioContext()
    void audio.resume()
    const source = audio.createMediaStreamSource(stream)
    const analyser = audio.createAnalyser()
    analyser.fftSize = 256
    source.connect(analyser)
    const data = new Uint8Array(analyser.fftSize)
    let frame = 0
    const tick = () => {
      analyser.getByteTimeDomainData(data)
      const rms = Math.sqrt(data.reduce((sum, v) => sum + (v - 128) ** 2, 0) / data.length) / 128
      const level = Math.min(1, rms * 6)
      ref.current?.style.setProperty('--level', level.toFixed(2))
      ref.current?.classList.toggle('is-speaking', level > 0.15)
      frame = requestAnimationFrame(tick)
    }
    tick()
    return () => { cancelAnimationFrame(frame); source.disconnect() }
  }, [stream, tracks])
  return ref
}
