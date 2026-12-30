import type { Station } from '../../data/stations'

export interface Coordinates {
  lat: number
  lng: number
}

export type PlayerColor =
  | '#ffe600' // Yellow
  | '#00f0ff' // Cyan
  | '#a3e635' // Lime
  | '#ff3366' // Pink/Red
  | '#a855f7' // Purple
  | '#fb923c' // Orange

export interface Player {
  id: string
  name: string
  color: PlayerColor
  isHost: boolean
  isReady: boolean
  score: number
  roundScores: number[]
  currentGuess: Coordinates | null
  hasGuessed: boolean
  distance?: number
  roundScore?: number
  hintsUsed: number
}

export interface RoomSettings {
  totalRounds: number
  region: string
  roundDuration: number // seconds (0 = unlimited)
}

export type RoomStatus = 'lobby' | 'playing' | 'round_reveal' | 'finished'

export interface RoomState {
  roomCode: string
  hostId: string
  status: RoomStatus
  currentRound: number
  settings: RoomSettings
  players: Player[]
  stations: Station[]
  roundStartTime?: number
}

export interface ChatMessage {
  id: string
  senderId: string
  senderName: string
  senderColor: PlayerColor
  text: string
  timestamp: number
}

export type MultiplayerEvent =
  | { type: 'SYNC_STATE'; state: RoomState }
  | { type: 'JOIN_ROOM'; player: Player }
  | { type: 'LEAVE_ROOM'; playerId: string }
  | { type: 'TOGGLE_READY'; playerId: string; isReady: boolean }
  | { type: 'UPDATE_SETTINGS'; settings: RoomSettings }
  | { type: 'START_GAME'; stations: Station[] }
  | { type: 'SUBMIT_GUESS'; playerId: string; guess: Coordinates; hintsUsed: number }
  | { type: 'REVEAL_ROUND' }
  | { type: 'NEXT_ROUND' }
  | { type: 'RESTART_MATCH'; stations: Station[] }
  | { type: 'CHAT_MESSAGE'; message: ChatMessage }
