import { useState, useEffect, useRef, useCallback } from 'react'
import type {
  RoomState,
  Player,
  PlayerColor,
  RoomSettings,
  MultiplayerEvent,
  ChatMessage,
  Coordinates,
} from '../types'
import { getRandomStations } from '../../../data/stations'
import { getDistanceKm } from '../../../lib/geoData'

function calculateScore(distanceKm: number): number {
  return Math.round(5000 * Math.exp(-distanceKm / 2000))
}

const DEFAULT_SETTINGS: RoomSettings = {
  totalRounds: 5,
  region: 'world',
  roundDuration: 60, // 60 seconds
}

export function useMultiplayer(roomCodeParam?: string) {
  const [roomState, setRoomState] = useState<RoomState | null>(null)
  const [myPlayerId] = useState<string>(() => {
    return localStorage.getItem('rg_player_id') || `p_${Math.random().toString(36).substring(2, 9)}`
  })
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])
  const [timeLeft, setTimeLeft] = useState<number>(60)

  const channelRef = useRef<BroadcastChannel | null>(null)
  const socketRef = useRef<WebSocket | null>(null)

  const myPlayer = roomState?.players.find((p) => p.id === myPlayerId) || null
  const isHost = myPlayer?.isHost ?? false

  // Store player ID
  useEffect(() => {
    localStorage.setItem('rg_player_id', myPlayerId)
  }, [myPlayerId])

  // Broadcast event across channel / WebSocket
  const broadcast = useCallback((event: MultiplayerEvent) => {
    // 1. Try WebSocket
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      try {
        socketRef.current.send(JSON.stringify(event))
      } catch (err) {
        console.warn('WebSocket send failed:', err)
      }
    }

    // 2. BroadcastChannel
    if (channelRef.current) {
      try {
        channelRef.current.postMessage(event)
      } catch (err) {
        console.warn('BroadcastChannel postMessage failed:', err)
      }
    }
  }, [])

  // Process incoming events
  const handleEvent = useCallback(
    (event: MultiplayerEvent) => {
      switch (event.type) {
        case 'SYNC_STATE': {
          setRoomState(event.state)
          break
        }

        case 'CHAT_MESSAGE': {
          setChatMessages((prev) => [...prev, event.message])
          break
        }

        case 'JOIN_ROOM': {
          setRoomState((prev) => {
            if (!prev) return null
            const exists = prev.players.some((p) => p.id === event.player.id)
            const updatedPlayers = exists
              ? prev.players.map((p) => (p.id === event.player.id ? event.player : p))
              : [...prev.players, event.player]

            const newState: RoomState = { ...prev, players: updatedPlayers }
            // If I am host, sync state back
            if (prev.hostId === myPlayerId) {
              setTimeout(() => broadcast({ type: 'SYNC_STATE', state: newState }), 20)
            }
            return newState
          })
          break
        }

        case 'TOGGLE_READY': {
          setRoomState((prev) => {
            if (!prev) return null
            const updated = prev.players.map((p) =>
              p.id === event.playerId ? { ...p, isReady: event.isReady } : p
            )
            const newState: RoomState = { ...prev, players: updated }
            if (prev.hostId === myPlayerId) {
              broadcast({ type: 'SYNC_STATE', state: newState })
            }
            return newState
          })
          break
        }

        case 'UPDATE_SETTINGS': {
          setRoomState((prev) => {
            if (!prev) return null
            const newState: RoomState = { ...prev, settings: event.settings }
            return newState
          })
          break
        }

        case 'START_GAME': {
          setRoomState((prev) => {
            if (!prev) return null
            const resetPlayers = prev.players.map((p) => ({
              ...p,
              score: 0,
              roundScores: [],
              currentGuess: null,
              hasGuessed: false,
              distance: undefined,
              roundScore: undefined,
              hintsUsed: 0,
            }))
            return {
              ...prev,
              status: 'playing',
              currentRound: 0,
              stations: event.stations,
              players: resetPlayers,
              roundStartTime: Date.now(),
            }
          })
          break
        }

        case 'SUBMIT_GUESS': {
          setRoomState((prev) => {
            if (!prev) return null
            const currentStation = prev.stations[prev.currentRound]
            let dist: number | undefined = undefined
            let rScore: number | undefined = undefined

            if (currentStation) {
              dist = Math.round(
                getDistanceKm(
                  event.guess.lat,
                  event.guess.lng,
                  currentStation.coordinates.lat,
                  currentStation.coordinates.lng
                )
              )
              const rawScore = calculateScore(dist)
              rScore = Math.max(0, rawScore - event.hintsUsed * 150)
            }

            const updatedPlayers = prev.players.map((p) => {
              if (p.id === event.playerId) {
                return {
                  ...p,
                  currentGuess: event.guess,
                  hasGuessed: true,
                  distance: dist,
                  roundScore: rScore,
                  hintsUsed: event.hintsUsed,
                }
              }
              return p
            })

            const newState: RoomState = { ...prev, players: updatedPlayers }

            // If I am host, check if everyone has guessed
            if (prev.hostId === myPlayerId) {
              const allGuessed = updatedPlayers.every((p) => p.hasGuessed)
              if (allGuessed) {
                const revealedState: RoomState = {
                  ...newState,
                  status: 'round_reveal',
                  players: updatedPlayers.map((p) => ({
                    ...p,
                    score: p.score + (p.roundScore || 0),
                    roundScores: [...p.roundScores, p.roundScore || 0],
                  })),
                }
                broadcast({ type: 'SYNC_STATE', state: revealedState })
                return revealedState
              }
              broadcast({ type: 'SYNC_STATE', state: newState })
            }

            return newState
          })
          break
        }

        case 'REVEAL_ROUND': {
          setRoomState((prev) => {
            if (!prev) return null
            return {
              ...prev,
              status: 'round_reveal',
              players: prev.players.map((p) => ({
                ...p,
                score: p.score + (p.roundScore || 0),
                roundScores: [...p.roundScores, p.roundScore || 0],
              })),
            }
          })
          break
        }

        case 'NEXT_ROUND': {
          setRoomState((prev) => {
            if (!prev) return null
            const nextRound = prev.currentRound + 1
            if (nextRound >= prev.settings.totalRounds || nextRound >= prev.stations.length) {
              return {
                ...prev,
                status: 'finished',
              }
            }

            const resetPlayers = prev.players.map((p) => ({
              ...p,
              currentGuess: null,
              hasGuessed: false,
              distance: undefined,
              roundScore: undefined,
              hintsUsed: 0,
            }))

            return {
              ...prev,
              status: 'playing',
              currentRound: nextRound,
              players: resetPlayers,
              roundStartTime: Date.now(),
            }
          })
          break
        }

        case 'RESTART_MATCH': {
          setRoomState((prev) => {
            if (!prev) return null
            const resetPlayers = prev.players.map((p) => ({
              ...p,
              score: 0,
              roundScores: [],
              currentGuess: null,
              hasGuessed: false,
              distance: undefined,
              roundScore: undefined,
              hintsUsed: 0,
            }))
            return {
              ...prev,
              status: 'playing',
              currentRound: 0,
              stations: event.stations,
              players: resetPlayers,
              roundStartTime: Date.now(),
            }
          })
          break
        }
      }
    },
    [myPlayerId, broadcast]
  )

  // Initialize room channel when roomCode is active
  useEffect(() => {
    const code = roomCodeParam || roomState?.roomCode
    if (!code) return

    const channelName = `radioguessr-room-${code}`
    const channel = new BroadcastChannel(channelName)
    channelRef.current = channel

    channel.onmessage = (e) => {
      if (e.data) {
        handleEvent(e.data as MultiplayerEvent)
      }
    }

    // Try connecting to backend WebSocket (configurable via VITE_WS_URL for production)
    try {
      const baseWs = import.meta.env.VITE_WS_URL || 'ws://localhost:8000'
      const wsUrl = `${baseWs.replace(/\/$/, '')}/ws/multiplayer/${code}`
      const ws = new WebSocket(wsUrl)
      socketRef.current = ws

      ws.onmessage = (e) => {
        try {
          const data = JSON.parse(e.data)
          handleEvent(data as MultiplayerEvent)
        } catch (err) {
          console.warn('WS parse error:', err)
        }
      }
    } catch {
      // Offline fallback to BroadcastChannel
    }

    return () => {
      channel.close()
      if (socketRef.current) {
        socketRef.current.close()
      }
    }
  }, [roomCodeParam, roomState?.roomCode, handleEvent])

  // Countdown timer for active playing round
  useEffect(() => {
    if (roomState?.status !== 'playing' || !roomState.settings.roundDuration) return

    const interval = setInterval(() => {
      if (!roomState.roundStartTime) return
      const elapsed = Math.floor((Date.now() - roomState.roundStartTime) / 1000)
      const remaining = Math.max(0, roomState.settings.roundDuration - elapsed)
      setTimeLeft(remaining)

      // Time expired: auto-reveal for host
      if (remaining === 0 && isHost) {
        clearInterval(interval)
        const currentStation = roomState.stations[roomState.currentRound]
        const revealedPlayers = roomState.players.map((p) => {
          let dist = p.distance
          let rScore = p.roundScore
          if (!p.hasGuessed && currentStation) {
            dist = 20000 // default max miss
            rScore = 0
          }
          return {
            ...p,
            hasGuessed: true,
            distance: dist,
            roundScore: rScore,
            score: p.score + (rScore || 0),
            roundScores: [...p.roundScores, rScore || 0],
          }
        })

        const revealedState: RoomState = {
          ...roomState,
          status: 'round_reveal',
          players: revealedPlayers,
        }
        broadcast({ type: 'SYNC_STATE', state: revealedState })
        setRoomState(revealedState)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [roomState, isHost, broadcast])

  // Public Methods
  const createRoom = (name: string, color: PlayerColor) => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase()
    const hostPlayer: Player = {
      id: myPlayerId,
      name: name || 'HOST_OPERATOR',
      color,
      isHost: true,
      isReady: true,
      score: 0,
      roundScores: [],
      currentGuess: null,
      hasGuessed: false,
      hintsUsed: 0,
    }

    const initialStations = getRandomStations(DEFAULT_SETTINGS.totalRounds, DEFAULT_SETTINGS.region)

    const initialRoom: RoomState = {
      roomCode: code,
      hostId: myPlayerId,
      status: 'lobby',
      currentRound: 0,
      settings: DEFAULT_SETTINGS,
      players: [hostPlayer],
      stations: initialStations,
    }

    setRoomState(initialRoom)
    broadcast({ type: 'SYNC_STATE', state: initialRoom })
    return code
  }

  const joinRoom = (code: string, name: string, color: PlayerColor) => {
    const cleanCode = code.trim().toUpperCase()
    const newPlayer: Player = {
      id: myPlayerId,
      name: name || `GUEST_${Math.floor(100 + Math.random() * 900)}`,
      color,
      isHost: false,
      isReady: false,
      score: 0,
      roundScores: [],
      currentGuess: null,
      hasGuessed: false,
      hintsUsed: 0,
    }

    // Temporary placeholder room until host syncs
    if (!roomState || roomState.roomCode !== cleanCode) {
      const placeholder: RoomState = {
        roomCode: cleanCode,
        hostId: '',
        status: 'lobby',
        currentRound: 0,
        settings: DEFAULT_SETTINGS,
        players: [newPlayer],
        stations: [],
      }
      setRoomState(placeholder)
    }

    broadcast({ type: 'JOIN_ROOM', player: newPlayer })
    return cleanCode
  }

  const toggleReady = () => {
    if (!myPlayer) return
    const nextState = !myPlayer.isReady
    broadcast({ type: 'TOGGLE_READY', playerId: myPlayerId, isReady: nextState })
    setRoomState((prev) => {
      if (!prev) return null
      return {
        ...prev,
        players: prev.players.map((p) =>
          p.id === myPlayerId ? { ...p, isReady: nextState } : p
        ),
      }
    })
  }

  const updateSettings = (settings: RoomSettings) => {
    if (!isHost) return
    broadcast({ type: 'UPDATE_SETTINGS', settings })
    setRoomState((prev) => (prev ? { ...prev, settings } : null))
  }

  const startGame = () => {
    if (!isHost || !roomState) return
    const stations = getRandomStations(roomState.settings.totalRounds, roomState.settings.region)
    broadcast({ type: 'START_GAME', stations })
    handleEvent({ type: 'START_GAME', stations })
  }

  const submitGuess = (guess: Coordinates, hintsUsed: number) => {
    broadcast({ type: 'SUBMIT_GUESS', playerId: myPlayerId, guess, hintsUsed })
    handleEvent({ type: 'SUBMIT_GUESS', playerId: myPlayerId, guess, hintsUsed })
  }

  const nextRound = () => {
    if (!isHost) return
    broadcast({ type: 'NEXT_ROUND' })
    handleEvent({ type: 'NEXT_ROUND' })
  }

  const restartMatch = () => {
    if (!isHost || !roomState) return
    const stations = getRandomStations(roomState.settings.totalRounds, roomState.settings.region)
    broadcast({ type: 'RESTART_MATCH', stations })
    handleEvent({ type: 'RESTART_MATCH', stations })
  }

  const sendChatMessage = (text: string) => {
    if (!text.trim() || !myPlayer) return
    const msg: ChatMessage = {
      id: Math.random().toString(36).substring(2, 9),
      senderId: myPlayerId,
      senderName: myPlayer.name,
      senderColor: myPlayer.color,
      text: text.trim(),
      timestamp: Date.now(),
    }
    broadcast({ type: 'CHAT_MESSAGE', message: msg })
    setChatMessages((prev) => [...prev, msg])
  }

  return {
    roomState,
    myPlayerId,
    myPlayer,
    isHost,
    chatMessages,
    timeLeft,
    createRoom,
    joinRoom,
    toggleReady,
    updateSettings,
    startGame,
    submitGuess,
    nextRound,
    restartMatch,
    sendChatMessage,
  }
}
