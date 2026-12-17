import { useEffect, useRef, useState } from 'react'
import { io, type Socket } from 'socket.io-client'
import { API } from './api'

// shortcut: STUN only, so calls fail behind strict NATs; add a TURN server before real users.
const ICE: RTCConfiguration = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }
const KINDS = ['audio', 'video'] as const

export interface Message { data: string; sender: string; mine: boolean }
export interface Peer { id: string; stream: MediaStream }
type Signal = { sdp?: RTCSessionDescriptionInit; ice?: RTCIceCandidateInit }

export function useRoom(code: string, local: MediaStream) {
  const [peers, setPeers] = useState<Peer[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [status, setStatus] = useState('Connecting…')
  const socketRef = useRef<Socket | null>(null)
  const pcs = useRef(new Map<string, RTCPeerConnection>())
  const screen = useRef<MediaStreamTrack | null>(null)
  const [sharing, setSharing] = useState(false)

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
    }
    const dropAll = () => [...conns.keys()].forEach(drop)

    const connect = (id: string) => {
      const pc = new RTCPeerConnection(ICE)
      const stream = new MediaStream()
      conns.set(id, pc)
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

    socket.on('connect', () => { dropAll(); setMessages([]); setStatus(''); socket.emit('join-call', code) })
    socket.on('connect_error', () => setStatus('Cannot reach the server. Retrying…'))
    socket.on('disconnect', () => setStatus('Connection lost. Reconnecting…'))
    socket.on('room-full', () => setStatus('This room is full (12 people).'))
    socket.on('user-joined', (joined: string, all: string[]) => {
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
    socket.on('chat-message', (data: string, sender: string, from: string) =>
      setMessages((m) => [...m, { data, sender, mine: from === socket.id }]))

    return () => {
      socket.disconnect()
      dropAll()
      screen.current?.stop()
      screen.current = null
    }
  }, [code, local])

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

  const send = (text: string, name: string) => socketRef.current?.emit('chat-message', text, name)

  return { peers, messages, status, send, sharing, toggleShare }
}
