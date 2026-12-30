import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Users,
  Radio,
  PlusCircle,
  LogIn,
  ArrowRight,
  Shield,
  Sparkles,
  Timer,
  Globe2,
} from 'lucide-react'
import type { PlayerColor } from '../types'
import { useAuth } from '../../auth/hooks/useAuth'

const COLOR_OPTIONS: { hex: PlayerColor; label: string; class: string }[] = [
  { hex: '#ffe600', label: 'CYBER YELLOW', class: 'bg-[#ffe600] text-black' },
  { hex: '#00f0ff', label: 'ELECTRIC CYAN', class: 'bg-[#00f0ff] text-black' },
  { hex: '#a3e635', label: 'RADAR LIME', class: 'bg-[#a3e635] text-black' },
  { hex: '#ff3366', label: 'LASER PINK', class: 'bg-[#ff3366] text-white' },
  { hex: '#a855f7', label: 'DEEP VIOLET', class: 'bg-[#a855f7] text-white' },
  { hex: '#fb923c', label: 'ATOMIC ORANGE', class: 'bg-[#fb923c] text-black' },
]

export default function MultiplayerHubPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { user } = useAuth()

  const defaultRoomParam = searchParams.get('room') || ''

  const [callSign, setCallSign] = useState(user.username || 'OPERATOR_1')
  const [selectedColor, setSelectedColor] = useState<PlayerColor>('#ffe600')
  const [joinCode, setJoinCode] = useState(defaultRoomParam.toUpperCase())
  const [error, setError] = useState('')

  function handleCreateRoom() {
    if (!callSign.trim()) {
      setError('Please enter a call-sign')
      return
    }
    const code = Math.random().toString(36).substring(2, 8).toUpperCase()
    navigate(`/multiplayer/room/${code}`, {
      state: {
        isHost: true,
        callSign: callSign.trim().toUpperCase(),
        color: selectedColor,
      },
    })
  }

  function handleJoinRoom(e: React.FormEvent) {
    e.preventDefault()
    if (!callSign.trim()) {
      setError('Please enter a call-sign')
      return
    }
    const cleanCode = joinCode.trim().toUpperCase()
    if (!cleanCode || cleanCode.length < 4) {
      setError('Please enter a valid room code (at least 4 characters)')
      return
    }

    navigate(`/multiplayer/room/${cleanCode}`, {
      state: {
        isHost: false,
        callSign: callSign.trim().toUpperCase(),
        color: selectedColor,
      },
    })
  }

  return (
    <main className="min-h-screen bg-[#0c1017] text-white select-none pb-16">
      {/* Top Header */}
      <header className="border-b-[3px] border-black bg-[#161a23] px-6 py-4 shadow-neo">
        <div className="mx-auto max-w-6xl flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/dashboard')}>
            <div className="flex h-10 w-10 items-center justify-center border-2 border-black bg-[#ffe600] text-black shadow-neo-sm font-black">
              <Radio className="w-5 h-5" />
            </div>
            <div>
              <span className="font-mono text-[10px] text-[#00f0ff] uppercase tracking-widest font-black">
                TACTICAL NETWORK
              </span>
              <h1 className="text-xl font-black uppercase tracking-wider text-white">
                RADIO<span className="text-[#ffe600]">GUESSR</span> CO-OP / VS
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn-neo bg-white hover:bg-[#ffe600] text-black px-4 py-2 text-xs uppercase"
          >
            RETURN TO BASE
          </button>
        </div>
      </header>

      {/* Hero Banner */}
      <div className="mx-auto max-w-5xl px-6 pt-10">
        <div className="border-[3px] border-black bg-[#161a23] p-8 shadow-neo-lg text-center relative overflow-hidden">
          <div className="inline-flex items-center gap-2 border-2 border-black bg-[#ff3366] text-white px-3.5 py-1 font-mono text-xs font-black uppercase tracking-wider shadow-neo-sm mb-4">
            <Users className="w-4 h-4" />
            <span>PLAY WITH FRIENDS • LIVE SYNC</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">
            MULTIPLAYER AIRWAVE SQUAD
          </h2>
          <p className="mt-3 text-sm sm:text-base text-gray-300 font-mono max-w-2xl mx-auto leading-relaxed">
            Intercept live broadcasts together in real time. Place your pins on a shared 3D globe radar
            and see who has the sharpest geographical ear.
          </p>
        </div>

        {/* Operator Profile Configuration Card */}
        <section className="mt-8 border-[3px] border-black bg-[#161a23] p-6 sm:p-8 shadow-neo">
          <div className="flex items-center gap-2 border-b-2 border-black pb-4 mb-6">
            <Shield className="w-5 h-5 text-[#ffe600]" />
            <h3 className="font-mono text-xs font-black uppercase text-gray-200 tracking-wider">
              OPERATOR IDENTITY SETUP
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Call Sign */}
            <div>
              <label className="block font-mono text-xs font-black uppercase text-gray-300 mb-2">
                YOUR CALL-SIGN / NICKNAME
              </label>
              <input
                type="text"
                value={callSign}
                maxLength={18}
                onChange={(e) => {
                  setCallSign(e.target.value)
                  setError('')
                }}
                placeholder="e.g. AGENT-VIPER"
                className="w-full border-2 border-black bg-black p-3.5 font-mono text-sm uppercase text-white shadow-neo-sm outline-none focus:border-[#ffe600]"
              />
            </div>

            {/* Emblem Color Picker */}
            <div>
              <label className="block font-mono text-xs font-black uppercase text-gray-300 mb-2">
                RADAR PIN EMBLEM COLOR
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {COLOR_OPTIONS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setSelectedColor(c.hex)}
                    className={`h-11 border-2 border-black font-mono text-[10px] font-black uppercase flex items-center justify-center transition-all shadow-neo-sm ${
                      c.class
                    } ${
                      selectedColor === c.hex
                        ? 'ring-4 ring-white -translate-x-0.5 -translate-y-0.5'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                  >
                    ✓
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <div className="mt-4 border-2 border-black bg-[#ff3366] text-white p-3 font-mono text-xs font-black uppercase shadow-neo-sm">
              ⚠ {error}
            </div>
          )}
        </section>

        {/* Two Options: Create vs Join */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card A: Create Room */}
          <div className="border-[3px] border-black bg-[#161a23] p-6 sm:p-8 shadow-neo flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center border-2 border-black bg-[#00f0ff] text-black shadow-neo-sm mb-4">
                <PlusCircle className="w-6 h-6" />
              </div>
              <h4 className="text-2xl font-black uppercase tracking-tight text-white">
                CREATE PRIVATE ROOM
              </h4>
              <p className="mt-2 font-mono text-xs text-gray-400 leading-relaxed">
                Host a custom match session. Generate a private invite code to share with your friends. You control round counts and regions.
              </p>

              <div className="mt-5 space-y-2 font-mono text-xs text-gray-300 bg-black/50 border border-black p-3">
                <div className="flex items-center gap-2 text-[#a3e635]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Host authority & match configurator</span>
                </div>
                <div className="flex items-center gap-2 text-[#00f0ff]">
                  <Timer className="w-3.5 h-3.5" />
                  <span>Live synchronized countdown timer</span>
                </div>
                <div className="flex items-center gap-2 text-[#ffe600]">
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Shared 3D Globe with all players' flight arcs</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCreateRoom}
              className="mt-6 btn-neo bg-[#00f0ff] hover:bg-[#33f3ff] text-black px-6 py-4 text-sm font-black uppercase tracking-wider gap-2 shadow-neo w-full"
            >
              <PlusCircle className="w-4 h-4" />
              <span>ESTABLISH SECURE ROOM</span>
            </button>
          </div>

          {/* Card B: Join Room */}
          <div className="border-[3px] border-black bg-[#161a23] p-6 sm:p-8 shadow-neo flex flex-col justify-between">
            <div>
              <div className="flex h-12 w-12 items-center justify-center border-2 border-black bg-[#a3e635] text-black shadow-neo-sm mb-4">
                <LogIn className="w-6 h-6" />
              </div>
              <h4 className="text-2xl font-black uppercase tracking-tight text-white">
                JOIN VIA INVITE CODE
              </h4>
              <p className="mt-2 font-mono text-xs text-gray-400 leading-relaxed">
                Got a room code from a friend? Enter the 6-character transmission code below to connect your radar to their session.
              </p>

              <form onSubmit={handleJoinRoom} className="mt-6">
                <label className="block font-mono text-xs font-black uppercase text-gray-300 mb-2">
                  ENTER 6-DIGIT ROOM CODE
                </label>
                <input
                  type="text"
                  value={joinCode}
                  maxLength={10}
                  onChange={(e) => {
                    setJoinCode(e.target.value.toUpperCase())
                    setError('')
                  }}
                  placeholder="e.g. SIG492"
                  className="w-full border-2 border-black bg-black p-3.5 font-mono text-lg font-black tracking-widest text-[#ffe600] shadow-neo-sm outline-none focus:border-[#a3e635] text-center uppercase"
                />

                <button
                  type="submit"
                  className="mt-6 btn-neo bg-[#a3e635] hover:bg-[#bbf455] text-black px-6 py-4 text-sm font-black uppercase tracking-wider gap-2 shadow-neo w-full"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>CONNECT TO FREQUENCY</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
