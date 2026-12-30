import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import confetti from 'canvas-confetti'
import {
  Users,
  Copy,
  Check,
  Play,
  RotateCcw,
  LogOut,
  Trophy,
  Crown,
  Timer,
  Send,
  MessageSquare,
  Sparkles,
  Award,
  Globe2,
  Lock,
  ArrowRight,
} from 'lucide-react'
import { useMultiplayer } from '../hooks/useMultiplayer'
import type { PlayerColor, Coordinates } from '../types'
import AudioPlayer from '../../audio/components/AudioPlayer'
import WorldMap, { type PlayerPin } from '../../game/components/WorldMap'
import HintDrawer from '../../game/components/HintDrawer'
import { getStationHints } from '../../../data/hints'
import { VERIFIED_STATIONS } from '../../../data/stations'

const REGIONS = [
  { id: 'world', label: 'GLOBAL' },
  { id: 'Africa', label: 'AFRICA' },
  { id: 'Asia', label: 'ASIA' },
  { id: 'Europe', label: 'EUROPE' },
  { id: 'Americas', label: 'AMERICAS' },
  { id: 'Oceania', label: 'OCEANIA' },
]

export default function MultiplayerRoomPage() {
  const { roomCode } = useParams<{ roomCode: string }>()
  const location = useLocation()
  const navigate = useNavigate()

  const stateParams = (location.state as {
    isHost?: boolean
    callSign?: string
    color?: PlayerColor
  } | null) || {}

  const [copied, setCopied] = useState(false)
  const [chatInput, setChatInput] = useState('')
  const [hintsByRound, setHintsByRound] = useState<Record<number, number[]>>({})

  const {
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
  } = useMultiplayer(roomCode)

  const currentRoundIndex = roomState?.currentRound || 0
  const unlockedHints = hintsByRound[currentRoundIndex] || []

  // Initialize room membership upon entering page
  useEffect(() => {
    if (!roomCode) return
    const callSign = stateParams.callSign || `OPERATOR_${Math.floor(100 + Math.random() * 900)}`
    const color: PlayerColor = stateParams.color || '#ffe600'

    if (stateParams.isHost && (!roomState || roomState.roomCode !== roomCode)) {
      createRoom(callSign, color)
    } else if (!roomState || !roomState.players.some((p) => p.id === myPlayerId)) {
      joinRoom(roomCode, callSign, color)
    }
  }, [roomCode]) // eslint-disable-line react-hooks/exhaustive-deps

  // Trigger confetti when game is finished
  useEffect(() => {
    if (roomState?.status === 'finished') {
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#ffe600', '#00f0ff', '#ff3366', '#a3e635'],
      })
    }
  }, [roomState?.status])

  function handleCopyInvite() {
    const inviteUrl = `${window.location.origin}/multiplayer?room=${roomCode}`
    navigator.clipboard.writeText(inviteUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleSendChat(e: React.FormEvent) {
    e.preventDefault()
    if (!chatInput.trim()) return
    sendChatMessage(chatInput)
    setChatInput('')
  }

  // Active Station and Hints
  const currentStation =
    roomState && roomState.stations.length > 0
      ? roomState.stations[roomState.currentRound] || roomState.stations[0]
      : VERIFIED_STATIONS[0]

  const currentHints = getStationHints(currentStation)

  function handleUnlockHint(level: number) {
    if (!unlockedHints.includes(level)) {
      setHintsByRound((prev) => ({
        ...prev,
        [currentRoundIndex]: [...(prev[currentRoundIndex] || []), level],
      }))
    }
  }

  function handleLocationSubmit(coords: Coordinates) {
    if (!myPlayer || myPlayer.hasGuessed) return
    submitGuess(coords, unlockedHints.length)
  }

  // Map all players' guesses for the 3D globe
  const playerGuesses: PlayerPin[] =
    roomState?.players
      .filter((p) => p.currentGuess !== null)
      .map((p) => ({
        id: p.id,
        name: p.name,
        color: p.color,
        coords: p.currentGuess as Coordinates,
      })) || []

  // Loading / Waiting state
  if (!roomState) {
    return (
      <main className="min-h-screen bg-[#0c1017] text-white flex items-center justify-center p-6">
        <div className="border-[3px] border-black bg-[#161a23] p-8 shadow-neo text-center max-w-md">
          <div className="w-8 h-8 border-4 border-[#00f0ff] border-t-transparent animate-spin mx-auto mb-4" />
          <h2 className="text-xl font-black uppercase tracking-wider">CONNECTING TO ROOM...</h2>
          <p className="mt-2 text-xs font-mono text-gray-400">
            Synchronizing frequency with Room Code: <span className="text-[#ffe600] font-bold">{roomCode}</span>
          </p>
        </div>
      </main>
    )
  }

  // ==========================================
  // VIEW 1: ROOM LOBBY
  // ==========================================
  if (roomState.status === 'lobby') {
    return (
      <main className="min-h-screen bg-[#0c1017] text-white select-none pb-16">
        {/* Header */}
        <header className="border-b-[3px] border-black bg-[#161a23] px-6 py-4 shadow-neo">
          <div className="mx-auto max-w-6xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center border-2 border-black bg-[#ffe600] text-black shadow-neo-sm font-black">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="font-mono text-[10px] text-[#00f0ff] uppercase tracking-widest font-black">
                  MISSION BRIEFING ROOM
                </span>
                <h1 className="text-xl font-black uppercase tracking-wider text-white">
                  CODE: <span className="text-[#ffe600] font-mono">{roomState.roomCode}</span>
                </h1>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('/multiplayer')}
              className="btn-neo bg-white hover:bg-[#ff3366] hover:text-white text-black px-4 py-2 text-xs uppercase gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>LEAVE ROOM</span>
            </button>
          </div>
        </header>

        <div className="mx-auto max-w-6xl px-6 pt-8">
          {/* Room Code & Invite Banner */}
          <div className="border-[3px] border-black bg-[#161a23] p-6 shadow-neo-lg flex flex-wrap items-center justify-between gap-4 mb-8">
            <div>
              <span className="font-mono text-xs text-gray-400 uppercase font-black">
                SHARE INVITE LINK WITH FRIENDS
              </span>
              <div className="flex items-center gap-3 mt-1">
                <span className="font-mono text-2xl sm:text-3xl font-black text-[#ffe600] tracking-widest bg-black px-4 py-1 border-2 border-black shadow-neo-sm">
                  {roomState.roomCode}
                </span>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="btn-neo bg-[#00f0ff] text-black px-4 py-2 text-xs uppercase font-black gap-1.5"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'COPIED!' : 'COPY LINK'}</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={toggleReady}
                className={`btn-neo px-6 py-3 font-mono text-xs font-black uppercase tracking-wider ${
                  myPlayer?.isReady
                    ? 'bg-[#a3e635] text-black shadow-neo'
                    : 'bg-[#ff3366] text-white shadow-neo'
                }`}
              >
                {myPlayer?.isReady ? 'READY TO LAUNCH ✓' : 'CLICK TO READY UP'}
              </button>

              {isHost && (
                <button
                  type="button"
                  onClick={startGame}
                  className="btn-neo bg-[#ffe600] hover:bg-[#fff04d] text-black px-8 py-3.5 text-sm font-black uppercase tracking-wider gap-2 shadow-neo-lg"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>START MISSION</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Connected Operators (2 Cols) */}
            <div className="lg:col-span-2 space-y-6">
              <section className="border-[3px] border-black bg-[#161a23] p-6 shadow-neo">
                <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-5">
                  <h3 className="font-mono text-xs font-black uppercase text-gray-200 tracking-wider flex items-center gap-2">
                    <Users className="w-4 h-4 text-[#00f0ff]" />
                    <span>CONNECTED OPERATORS ({roomState.players.length})</span>
                  </h3>
                  <span className="font-mono text-xs text-[#a3e635] font-black">
                    {roomState.players.filter((p) => p.isReady).length} / {roomState.players.length} READY
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {roomState.players.map((p) => (
                    <div
                      key={p.id}
                      className="border-2 border-black bg-black p-4 shadow-neo-sm flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 border-2 border-black flex items-center justify-center font-mono font-black text-xs text-black shadow-neo-sm"
                          style={{ backgroundColor: p.color }}
                        >
                          {p.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-sm font-black text-white">
                              {p.name}
                            </span>
                            {p.isHost && (
                              <span title="Host">
                                <Crown className="w-3.5 h-3.5 text-[#ffe600] shrink-0" />
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-gray-400">
                            {p.id === myPlayerId ? '(YOU)' : 'OPERATOR'}
                          </span>
                        </div>
                      </div>

                      <div>
                        {p.isReady ? (
                          <span className="border border-black bg-[#a3e635] text-black px-2 py-0.5 font-mono text-[10px] font-black uppercase">
                            READY
                          </span>
                        ) : (
                          <span className="border border-black bg-gray-800 text-gray-400 px-2 py-0.5 font-mono text-[10px] font-black uppercase">
                            WAITING
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Host Settings Panel */}
              <section className="border-[3px] border-black bg-[#161a23] p-6 shadow-neo">
                <div className="flex items-center justify-between border-b-2 border-black pb-4 mb-5">
                  <h3 className="font-mono text-xs font-black uppercase text-gray-200 tracking-wider flex items-center gap-2">
                    <Globe2 className="w-4 h-4 text-[#ffe600]" />
                    <span>MISSION CONFIGURATION {isHost ? '(HOST CONTROLS)' : '(HOST ONLY)'}</span>
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {/* Round Count */}
                  <div>
                    <label className="block font-mono text-[11px] font-black uppercase text-gray-400 mb-2">
                      ROUNDS
                    </label>
                    <div className="flex gap-2">
                      {[3, 5, 10].map((count) => (
                        <button
                          key={count}
                          disabled={!isHost}
                          onClick={() => updateSettings({ ...roomState.settings, totalRounds: count })}
                          className={`flex-1 border-2 border-black py-2 font-mono text-xs font-black uppercase ${
                            roomState.settings.totalRounds === count
                              ? 'bg-[#ffe600] text-black shadow-neo-sm'
                              : 'bg-black text-gray-400'
                          } ${!isHost ? 'opacity-70 cursor-default' : 'hover:border-white'}`}
                        >
                          {count}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Region */}
                  <div>
                    <label className="block font-mono text-[11px] font-black uppercase text-gray-400 mb-2">
                      FREQUENCY REGION
                    </label>
                    <select
                      disabled={!isHost}
                      value={roomState.settings.region}
                      onChange={(e) => updateSettings({ ...roomState.settings, region: e.target.value })}
                      className="w-full border-2 border-black bg-black p-2 font-mono text-xs text-[#00f0ff] uppercase shadow-neo-sm outline-none"
                    >
                      {REGIONS.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Round Timer */}
                  <div>
                    <label className="block font-mono text-[11px] font-black uppercase text-gray-400 mb-2">
                      ROUND TIMER
                    </label>
                    <div className="flex gap-2">
                      {[
                        { sec: 30, label: '30s' },
                        { sec: 60, label: '60s' },
                        { sec: 90, label: '90s' },
                      ].map((t) => (
                        <button
                          key={t.sec}
                          disabled={!isHost}
                          onClick={() => updateSettings({ ...roomState.settings, roundDuration: t.sec })}
                          className={`flex-1 border-2 border-black py-2 font-mono text-xs font-black uppercase ${
                            roomState.settings.roundDuration === t.sec
                              ? 'bg-[#a3e635] text-black shadow-neo-sm'
                              : 'bg-black text-gray-400'
                          } ${!isHost ? 'opacity-70 cursor-default' : 'hover:border-white'}`}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </div>

            {/* Tactical Radio Chat (1 Col) */}
            <div className="border-[3px] border-black bg-[#161a23] shadow-neo flex flex-col h-[480px]">
              <div className="border-b-2 border-black bg-[#10131a] p-4 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#ffe600]" />
                <span className="font-mono text-xs font-black uppercase text-white tracking-wider">
                  OPERATOR RADIO CHAT
                </span>
              </div>

              {/* Chat Feed */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3 font-mono text-xs bg-[#0c1017]/80">
                {chatMessages.length === 0 ? (
                  <p className="text-gray-500 italic text-[11px] text-center mt-10">
                    Radio channel silent. Send a message to operators.
                  </p>
                ) : (
                  chatMessages.map((m) => (
                    <div key={m.id} className="border border-black bg-black p-2.5 shadow-neo-sm">
                      <div className="flex items-center justify-between text-[10px] mb-1">
                        <span className="font-black uppercase" style={{ color: m.senderColor }}>
                          {m.senderName}
                        </span>
                        <span className="text-gray-500">
                          {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-gray-200">{m.text}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendChat} className="p-3 border-t-2 border-black bg-[#10131a] flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Dispatch radio message..."
                  className="flex-1 border-2 border-black bg-black px-3 py-2 font-mono text-xs text-white outline-none focus:border-[#ffe600]"
                />
                <button
                  type="submit"
                  className="btn-neo bg-[#ffe600] text-black px-4 py-2 font-mono text-xs font-black uppercase"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    )
  }

  // ==========================================
  // VIEW 2: BATTLE IN PROGRESS
  // ==========================================
  if (roomState.status === 'playing') {
    const hasLocked = myPlayer?.hasGuessed ?? false

    return (
      <main className="min-h-screen bg-[#0c1017] text-white select-none pb-16">
        {/* Battle Top HUD */}
        <header className="border-b-[3px] border-black bg-[#161a23] px-6 py-4 shadow-neo sticky top-0 z-50">
          <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="border-2 border-black bg-[#ffe600] text-black px-3 py-1 font-mono text-xs font-black uppercase shadow-neo-sm">
                ROUND {(roomState.currentRound + 1).toString().padStart(2, '0')} / {roomState.settings.totalRounds.toString().padStart(2, '0')}
              </span>
              <span className="font-mono text-xs text-[#00f0ff] uppercase font-bold">
                ROOM: {roomState.roomCode}
              </span>
            </div>

            {/* Countdown Timer */}
            <div className="flex items-center gap-2 bg-black border-2 border-black px-4 py-1.5 shadow-neo-sm">
              <Timer className="w-4 h-4 text-[#ff3366] animate-pulse" />
              <span className="font-mono text-lg font-black text-[#ff3366]">
                {timeLeft}s REMAINING
              </span>
            </div>

            {/* Operator Live Locked-In Pills */}
            <div className="flex items-center gap-2">
              {roomState.players.map((p) => (
                <div
                  key={p.id}
                  className={`border-2 border-black px-2.5 py-1 font-mono text-[10px] font-black uppercase shadow-neo-sm flex items-center gap-1.5 ${
                    p.hasGuessed ? 'bg-[#a3e635] text-black' : 'bg-black text-gray-400'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 border border-black rounded-full"
                    style={{ backgroundColor: p.color }}
                  />
                  <span>{p.name}</span>
                  {p.hasGuessed ? <Check className="w-3 h-3 text-black" /> : <Lock className="w-3 h-3 text-gray-500" />}
                </div>
              ))}
            </div>
          </div>
        </header>

        {/* Main Battle Arena Container */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Audio Receiver Unit */}
            <AudioPlayer
              key={`audio-${roomState.currentRound}`}
              stationName="INTERCEPTED SQUAD BROADCAST"
              streamUrl={currentStation.streamUrl}
            />

            {/* 3D Interactive World Globe Unit */}
            <WorldMap
              key={`map-${roomState.currentRound}`}
              onGuessSubmit={handleLocationSubmit}
              isRevealed={hasLocked}
            />
          </div>

          {/* Tactical Hints Decoder */}
          <div className="mt-6">
            <HintDrawer
              hints={currentHints}
              unlockedLevels={unlockedHints}
              onUnlockHint={handleUnlockHint}
              disabled={hasLocked}
            />
          </div>
        </div>
      </main>
    )
  }

  // ==========================================
  // VIEW 3: ROUND REVEAL
  // ==========================================
  if (roomState.status === 'round_reveal') {
    // Sort players by distance for this round
    const sortedRoundPlayers = [...roomState.players].sort(
      (a, b) => (a.distance ?? 99999) - (b.distance ?? 99999)
    )

    return (
      <main className="min-h-screen bg-[#0c1017] text-white select-none pb-16">
        {/* Reveal Header */}
        <header className="border-b-[3px] border-black bg-[#161a23] px-6 py-4 shadow-neo">
          <div className="mx-auto max-w-7xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="border-2 border-black bg-[#a3e635] text-black px-3 py-1 font-mono text-xs font-black uppercase shadow-neo-sm">
                ROUND {roomState.currentRound + 1} TRANSMISSION REVEALED
              </span>
              <span className="font-mono text-xs text-gray-400">
                All operator coordinates decrypted
              </span>
            </div>

            {isHost && (
              <button
                type="button"
                onClick={nextRound}
                className="btn-neo bg-[#ffe600] hover:bg-[#fff04d] text-black px-6 py-2.5 text-xs font-black uppercase tracking-wider gap-2 shadow-neo"
              >
                <span>PROCEED TO NEXT FREQUENCY</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 sm:px-6 pt-6 space-y-6">
          {/* Station Identity Banner */}
          <div className="border-[3px] border-black bg-[#161a23] p-6 shadow-neo-lg flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="border-2 border-black bg-[#00f0ff] px-3 py-1 font-mono text-xs font-black text-black shadow-neo-sm uppercase">
                TARGET BROADCAST ORIGIN
              </span>
              <h2 className="mt-3 text-3xl sm:text-4xl font-black text-white uppercase tracking-tight">
                {currentStation.city}, {currentStation.country}
              </h2>
              <p className="mt-1 font-mono text-xs text-[#00f0ff] font-bold">
                Originating Call-Sign: {currentStation.name}
              </p>
            </div>

            <div className="border-2 border-black bg-black px-6 py-3 font-mono text-center shadow-neo-sm">
              <span className="text-[10px] text-gray-400 uppercase font-bold">ROUND WINNER</span>
              <p className="text-xl font-black" style={{ color: sortedRoundPlayers[0]?.color }}>
                👑 {sortedRoundPlayers[0]?.name}
              </p>
            </div>
          </div>

          {/* 3D Globe displaying ALL players' pins and flight arcs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <WorldMap
              key={`reveal-map-${roomState.currentRound}`}
              actualLocation={currentStation.coordinates}
              playerGuesses={playerGuesses}
              isRevealed={true}
            />

            {/* Standings Leaderboard Table */}
            <div className="border-[3px] border-black bg-[#161a23] p-6 shadow-neo flex flex-col justify-between">
              <div>
                <h3 className="font-mono text-xs font-black uppercase text-gray-300 tracking-wider flex items-center gap-2 border-b-2 border-black pb-3 mb-4">
                  <Trophy className="w-4 h-4 text-[#ffe600]" />
                  <span>ROUND STANDINGS & LEADERBOARD</span>
                </h3>

                <div className="space-y-2.5">
                  {sortedRoundPlayers.map((p, idx) => (
                    <div
                      key={p.id}
                      className="border-2 border-black bg-black p-3.5 shadow-neo-sm flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-black text-sm text-[#ffe600] w-6">
                          #{idx + 1}
                        </span>
                        <div
                          className="w-8 h-8 border border-black flex items-center justify-center font-mono font-black text-xs text-black shadow-neo-sm"
                          style={{ backgroundColor: p.color }}
                        >
                          {p.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-sm font-black text-white">
                              {p.name}
                            </span>
                            {p.id === myPlayerId && (
                              <span className="text-[10px] font-mono text-[#00f0ff] font-bold">
                                (YOU)
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] font-mono text-gray-400">
                            Distance Error: {p.distance !== undefined ? `${p.distance.toLocaleString()} km` : 'No Guess'}
                          </span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="font-mono text-sm font-black text-[#a3e635]">
                          +{p.roundScore?.toLocaleString() || 0} PTS
                        </span>
                        <p className="font-mono text-[10px] text-gray-400">
                          Total: {p.score.toLocaleString()} PTS
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {isHost && (
                <button
                  type="button"
                  onClick={nextRound}
                  className="mt-6 btn-neo bg-[#a3e635] hover:bg-[#bbf455] text-black px-6 py-4 text-sm font-black uppercase tracking-wider gap-2 shadow-neo w-full"
                >
                  <span>ADVANCE SQUAD TO NEXT ROUND</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    )
  }

  // ==========================================
  // VIEW 4: FINAL VICTORY SCREEN
  // ==========================================
  const sortedFinalPlayers = [...roomState.players].sort((a, b) => b.score - a.score)
  const winner = sortedFinalPlayers[0]

  return (
    <main className="min-h-screen bg-[#0c1017] text-white select-none pb-16">
      <div className="mx-auto max-w-4xl px-6 pt-12">
        <div className="border-[3px] border-black bg-[#161a23] p-8 sm:p-12 shadow-neo-xl text-center">
          <div className="inline-flex items-center gap-2 border-2 border-black bg-[#ffe600] text-black px-4 py-1.5 font-mono text-xs font-black uppercase shadow-neo-sm mb-6">
            <Trophy className="w-4 h-4" />
            <span>MISSION DEBRIEFING COMPLETE</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight text-white">
            VICTORY GOES TO
          </h1>

          {/* Winner Showcase */}
          <div className="mt-6 inline-block border-[3px] border-black bg-black p-6 sm:p-8 shadow-neo-lg">
            <div
              className="w-16 h-16 border-2 border-black mx-auto flex items-center justify-center font-mono font-black text-xl text-black shadow-neo mb-3"
              style={{ backgroundColor: winner?.color }}
            >
              👑
            </div>
            <h2 className="text-3xl font-black uppercase" style={{ color: winner?.color }}>
              {winner?.name}
            </h2>
            <p className="font-mono text-xl font-black text-[#ffe600] mt-1">
              {winner?.score.toLocaleString()} TOTAL POINTS
            </p>
          </div>

          {/* Complete Final Standings Podium */}
          <div className="mt-10 border-2 border-black bg-black/60 p-6 shadow-neo-sm text-left">
            <h3 className="font-mono text-xs font-black uppercase text-gray-300 tracking-wider mb-4 border-b border-black pb-2 flex items-center gap-2">
              <Award className="w-4 h-4 text-[#ffe600]" />
              <span>FINAL SQUAD RANKINGS</span>
            </h3>

            <div className="space-y-3">
              {sortedFinalPlayers.map((p, idx) => (
                <div
                  key={p.id}
                  className="border-2 border-black bg-[#161a23] p-4 shadow-neo-sm flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-black text-lg text-[#ffe600] w-6">
                      #{idx + 1}
                    </span>
                    <div
                      className="w-8 h-8 border border-black flex items-center justify-center font-mono font-black text-xs text-black"
                      style={{ backgroundColor: p.color }}
                    >
                      {p.name.substring(0, 2).toUpperCase()}
                    </div>
                    <span className="font-mono text-base font-black text-white">{p.name}</span>
                  </div>

                  <span className="font-mono text-lg font-black text-[#a3e635]">
                    {p.score.toLocaleString()} PTS
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            {isHost && (
              <button
                type="button"
                onClick={restartMatch}
                className="btn-neo bg-[#a3e635] hover:bg-[#bbf455] text-black px-8 py-4 text-sm font-black uppercase tracking-wider gap-2 shadow-neo-lg"
              >
                <RotateCcw className="w-4 h-4" />
                <span>START REMATCH WITH SQUAD</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => navigate('/multiplayer')}
              className="btn-neo bg-white hover:bg-[#ffe600] text-black px-8 py-4 text-sm font-black uppercase tracking-wider gap-2 shadow-neo-lg"
            >
              <Sparkles className="w-4 h-4" />
              <span>RETURN TO MULTIPLAYER HUB</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
