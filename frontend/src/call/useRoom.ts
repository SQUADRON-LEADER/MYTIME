import { useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import { API } from './api'
import { VIDEO } from './text'

// shortcut: without VITE_TURN_URL, calls fail behind strict NATs; set one before real users.
const { VITE_TURN_URL: turn, VITE_TURN_USERNAME: username, VITE_TURN_PASSWORD: credential } = import.meta.env
const ICE: RTCConfiguration = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }, ...(turn ? [{ urls: turn, username, credential }] : [])] }
const KINDS = ['audio', 'video'] as const

export interface Message { data: string; sender: string; mine: boolean; to?: string; at?: number }
export interface Peer { id: string; stream: MediaStream }
export const REACTIONS = ['👍', '❤️', '😂', '👏', '🎉']
export const FILTERS = ['none', 'noir', 'warm', 'soft', 'vivid']
export const INKS = ['#f6ddd6', '#e3432f', '#ffc857', '#5ec8a0', '#6fa8ff']
export interface Stroke { color: string; points: number[]; id?: number; width?: number }
export interface Activity {
  poll: { question: string; options: string[]; votes: Record<string, number> } | null
  timer: { total: number; end: number } | null
  game: { cells: string[]; players: (string | null)[] } | null
}
export type Action = { type: string; [key: string]: unknown }
export interface Roll { key: number; from: string; value: number }
export interface Me { name: string; mic: boolean; cam: boolean; hand: boolean; fx: string }
export interface Reaction { key: number; from: string; emoji: string }

type Signal = { sdp?: RTCSessionDescriptionInit; ice?: RTCIceCandidateInit }

export function useRoom(code: string, local: MediaStream, me: Me) {
  const [info, setInfo] = useState<Record<string, Partial<Me>>>({})
  const [reactions, setReactions] = useState<Reaction[]>([])
  const [strokes, setStrokes] = useState<Stroke[]>([])
  const [roll, setRoll] = useState<Roll | null>(null)
  const [activity, setActivity] = useState<Activity>({ poll: null, timer: null, game: null })
  const [picked, setPicked] = useState<{ key: number; id: string } | null>(null)
  const meRef = useRef(me)
  meRef.current = me
  const [peers, setPeers] = useState<Peer[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [status, setStatus] = useState('Connecting…')
  const socketRef = useRef<Socket | null>(null)
  const pcs = useRef(new Map<string, RTCPeerConnection>())
  const screen = useRef<MediaStreamTrack | null>(null)
  const [sharing, setSharing] = useState(false)
  const [canPrivate, setCanPrivate] = useState(false)
  const [slow, setSlow] = useState(0) // counts messages the server refused
  const [quality, setQuality] = useState<Record<string, string>>({})
  useEffect(() => {
    const t = setInterval(async () => {
      const next: Record<string, string> = {}
      for (const [id, pc] of pcs.current) {
        const stats = await pc.getStats().catch(() => null)
        stats?.forEach((r) => {
          const rtt = r.currentRoundTripTime
          if (r.type === 'candidate-pair' && r.nominated && rtt !== undefined) next[id] = rtt < 0.15 ? 'good' : rtt < 0.4 ? 'fair' : 'poor'
        })
      }
      setQuality(next)
    }, 3000)
    return () => clearInterval(t)
  }, [])
  const [saver, setSaver] = useState(false)
  const saverRef = useRef(false)

  // Caps what we send: about 150 kbit/s at half size. Saves our upload and the others' download.
  const limit = (pc: RTCPeerConnection) => {
    for (const sender of pc.getSenders()) {
      if (sender.track?.kind !== 'video') continue
      const params = sender.getParameters()
      if (!params.encodings?.length) continue
      // In a mesh every extra person is another upload, so big rooms send less to each.
      params.encodings[0].maxBitrate = saverRef.current ? 150_000 : pcs.current.size > 3 ? 500_000 : undefined
      params.encodings[0].scaleResolutionDownBy = saverRef.current ? 2 : 1
      void sender.setParameters(params).catch(() => {})
    }
  }
  const toggleSaver = () => { saverRef.current = !saverRef.current; setSaver(saverRef.current); pcs.current.forEach(limit) }
  const [, setDeviceRound] = useState(0) // re-renders after a device swap

  const outgoing = (kind: string) =>
    (kind === 'video' && screen.current) || local.getTracks().find((t) => t.kind === kind) || null

  useEffect(() => {
    const socket = io(API || window.location.origin)
    socketRef.current = socket
    const conns = pcs.current

    const drop = (id: string) => {
      conns.get(id)?.close()
      conns.delete(id)
      setPeers((p) => p.filter((x) => x.id !== id))
      setInfo((i) => Object.fromEntries(Object.entries(i).filter(([key]) => key !== id)))
    }
    const dropAll = () => [...conns.keys()].forEach(drop)

    const connect = (id: string) => {
      const pc = new RTCPeerConnection(ICE)
      const stream = new MediaStream()
      conns.set(id, pc)
      pc.onconnectionstatechange = () => { if (pc.connectionState === 'connected') conns.forEach(limit) }
      pc.onicecandidate = (e) => { if (e.candidate) socket.emit('signal', id, { ice: e.candidate }) }
      pc.ontrack = (e) => {
        stream.addTrack(e.track)
        setPeers((p) => [...p.filter((x) => x.id !== id), { id, stream }])
      }
      return pc
    }

    // The newcomer makes every offer, so two sides never offer at once.
    const offer = async (id: string) => {
      const pc = connect(id)
      for (const kind of KINDS) void pc.addTransceiver(kind).sender.replaceTrack(outgoing(kind))
      await pc.setLocalDescription()
      socket.emit('signal', id, { sdp: pc.localDescription })
    }

    const timers = new Set<number>()
    let count = 0
    const show = (from: string, emoji: string) => {
      const key = ++count
      setReactions((r) => [...r.slice(-11), { key, from, emoji }])
      const t = window.setTimeout(() => { timers.delete(t); setReactions((r) => r.filter((x) => x.key !== key)) }, 2400)
      timers.add(t)
    }
    showRef.current = show
    socket.on('peer-event', (from: string, { reaction, ...state }: Partial<Me> & { reaction?: string }) => {
      if (reaction) return show(from, reaction)
      setInfo((i) => ({ ...i, [from]: { ...i[from], ...state } }))
    })

    socket.on('dice', (from: string, value: number) => {
      const key = ++count
      setRoll({ key, from: from === socket.id ? 'me' : from, value })
      const t = window.setTimeout(() => { timers.delete(t); setRoll((r) => (r?.key === key ? null : r)) }, 3200)
      timers.add(t)
    })
    socket.on('draw', (stroke: Stroke) => setStrokes((s) => [...s, stroke]))
    socket.on('draw-clear', () => setStrokes([]))
    socket.on('draw-reset', (all: Stroke[]) => setStrokes(all))

    const self = (id: string) => (id === socket.id ? 'me' : id)
    socket.on('activity', ({ poll, timer, game }: { poll: Activity['poll']; timer: { total: number; left: number } | null; game: Activity['game'] }) => setActivity({
      poll: poll && { ...poll, votes: Object.fromEntries(Object.entries(poll.votes).map(([id, v]) => [self(id), v])) },
      timer: timer && { total: timer.total, end: Date.now() + timer.left },
      game: game && { ...game, players: game.players.map((id) => id && self(id)) },
    }))
    socket.on('picked', (id: string) => {
      const key = ++count
      setPicked({ key, id: self(id) })
      const t = window.setTimeout(() => { timers.delete(t); setPicked((p) => (p?.key === key ? null : p)) }, 4500)
      timers.add(t)
    })

    socket.on('slow-down', () => setSlow((n) => n + 1))
    socket.on('private-ok', () => setCanPrivate(true))
    socket.on('connect', () => {
      setCanPrivate(false)
      setStrokes([]); dropAll(); setMessages([]); setStatus(''); socket.emit('join-call', code) })
    socket.on('connect_error', () => setStatus('Cannot reach the server. Retrying…'))
    socket.on('disconnect', () => setStatus('Connection lost. Reconnecting…'))
    socket.on('room-full', () => setStatus('This room is full (12 people).'))
    socket.on('user-joined', (joined: string, all: string[]) => {
      socket.emit('peer-event', meRef.current) // so the newcomer learns who is already here
      if (joined === socket.id) all.filter((id) => id !== socket.id).forEach((id) => void offer(id))
    })
    socket.on('user-left', drop)
    socket.on('signal', async (from: string, { sdp, ice }: Signal) => {
      try {
        const pc = conns.get(from) ?? (sdp?.type === 'offer' ? connect(from) : undefined)
        if (!pc) return
        if (ice) return await pc.addIceCandidate(ice)
        if (!sdp) return
        await pc.setRemoteDescription(sdp)
        if (sdp.type !== 'offer') return
        for (const t of pc.getTransceivers()) {
          t.direction = 'sendrecv'
          await t.sender.replaceTrack(outgoing(t.receiver.track.kind))
        }
        await pc.setLocalDescription()
        socket.emit('signal', from, { sdp: pc.localDescription })
      } catch (e) {
        console.error('signaling failed', e)
      }
    })
    socket.on('chat-message', (data: string, sender: string, from: string, to?: string, at?: number) =>
      setMessages((m) => [...m, { data, sender, mine: from === socket.id, to, at }]))

    return () => {
      socket.disconnect()
      timers.forEach((t) => clearTimeout(t))
      dropAll()
      screen.current?.stop()
      screen.current = null
    }
  }, [code, local])

  const showRef = useRef<(from: string, emoji: string) => void>(() => {})
  const react = (emoji: string) => { socketRef.current?.emit('peer-event', { reaction: emoji }); showRef.current('me', emoji) }

  useEffect(() => { socketRef.current?.emit('peer-event', meRef.current) }, [me.name, me.mic, me.cam, me.hand, me.fx])

  const rollDice = () => socketRef.current?.emit('roll-dice')
  const draw = (stroke: Stroke) => { socketRef.current?.emit('draw', stroke); setStrokes((s) => [...s, stroke]) }
  const clearBoard = () => socketRef.current?.emit('draw-clear')
  const undoStroke = () => socketRef.current?.emit('draw-undo')

  const act = (action: Action) => socketRef.current?.emit('activity', action)
  const pick = () => socketRef.current?.emit('pick')

  const swapVideo = () => {
    for (const pc of pcs.current.values())
      for (const t of pc.getTransceivers())
        if (t.receiver.track.kind === 'video') void t.sender.replaceTrack(outgoing('video'))
  }

  const stopShare = () => { screen.current?.stop(); screen.current = null; swapVideo(); setSharing(false) }

  const toggleShare = async () => {
    if (screen.current) return stopShare()
    try {
      const track = (await navigator.mediaDevices.getDisplayMedia({ video: true })).getVideoTracks()[0]
      track.onended = stopShare
      screen.current = track
      swapVideo()
      setSharing(true)
    } catch { /* picker cancelled */ }
  }

  const switchDevice = async (kind: 'audio' | 'video', deviceId: string) => {
    const audio = { echoCancellation: true, noiseSuppression: true }
    const stream = await navigator.mediaDevices.getUserMedia({ [kind]: { ...(kind === 'audio' ? audio : VIDEO), deviceId: { exact: deviceId } } })
    const track = stream.getTracks()[0]
    const old = local.getTracks().find((t) => t.kind === kind)
    if (old) { track.enabled = old.enabled; old.stop(); local.removeTrack(old) }
    local.addTrack(track)
    for (const pc of pcs.current.values())
      for (const t of pc.getTransceivers())
        if (t.receiver.track.kind === kind) void t.sender.replaceTrack(outgoing(kind))
    setDeviceRound((n) => n + 1)
  }

  const send = (text: string, name: string, to?: string) => socketRef.current?.emit('chat-message', text, name, to || undefined)

  return { slow, canPrivate, undoStroke, quality, saver, toggleSaver, switchDevice, activity, act, picked, pick, strokes, draw, clearBoard, roll, rollDice, peers, info, reactions, react, messages, status, send, sharing, toggleShare }
}
