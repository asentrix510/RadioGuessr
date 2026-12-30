import { useState } from 'react'
import {
  Compass,
  Languages,
  Key,
  Unlock,
  Lock,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  AlertCircle,
} from 'lucide-react'
import type { StationHint } from '../../../data/hints'

interface HintDrawerProps {
  hints: StationHint[]
  unlockedLevels: number[]
  onUnlockHint: (level: number) => void
  disabled?: boolean
}

export default function HintDrawer({
  hints,
  unlockedLevels,
  onUnlockHint,
  disabled = false,
}: HintDrawerProps) {
  const [isOpen, setIsOpen] = useState(true)

  const getIcon = (level: number) => {
    switch (level) {
      case 1:
        return <Compass className="w-4 h-4 text-[#00f0ff]" />
      case 2:
        return <Languages className="w-4 h-4 text-[#ffe600]" />
      case 3:
        return <Key className="w-4 h-4 text-[#ff3366]" />
      default:
        return <HelpCircle className="w-4 h-4" />
    }
  }

  const totalPenalty = hints
    .filter((h) => unlockedLevels.includes(h.level))
    .reduce((acc, h) => acc + h.penalty, 0)

  return (
    <div className="border-[3px] border-black bg-[#161a23] shadow-neo overflow-hidden">
      {/* Header Bar */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-[#10131a] hover:bg-black/40 p-4 border-b-2 border-black flex items-center justify-between text-left transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="border-2 border-black bg-[#ffe600] p-1.5 shadow-neo-sm">
            <HelpCircle className="w-4 h-4 text-black" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-black uppercase text-white tracking-wider">
                TACTICAL INTEL DECODER
              </span>
              <span className="border border-black bg-[#00f0ff] px-2 py-0.2 font-mono text-[10px] font-black text-black">
                {unlockedLevels.length} / 3 DECRYPTED
              </span>
            </div>
            <p className="text-[10px] font-mono text-gray-400 mt-0.5">
              Hearing English songs on foreign radio? Decrypt signal intel to pinpoint origin.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {totalPenalty > 0 && (
            <span className="font-mono text-xs font-black text-[#ff3366] bg-black border border-[#ff3366] px-2 py-0.5 shadow-neo-sm">
              -{totalPenalty} PTS PENALTY
            </span>
          )}
          <div className="p-1 border border-black bg-white text-black shadow-neo-sm">
            {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </button>

      {/* Hints List */}
      {isOpen && (
        <div className="p-4 space-y-3 bg-[#131720]">
          {hints.map((hint) => {
            const isUnlocked = unlockedLevels.includes(hint.level)

            return (
              <div
                key={hint.level}
                className={`border-2 border-black transition-all ${
                  isUnlocked
                    ? 'bg-[#0f131c] shadow-neo-sm'
                    : 'bg-[#181d28]/70 hover:bg-[#1a202d]'
                }`}
              >
                {/* Hint Bar Header */}
                <div className="p-3 flex flex-wrap items-center justify-between gap-3 border-b border-black/40">
                  <div className="flex items-center gap-2">
                    <div className="p-1.5 border border-black bg-black">
                      {getIcon(hint.level)}
                    </div>
                    <div>
                      <div className="font-mono text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                        <span>HINT 0{hint.level}: {hint.title}</span>
                        {isUnlocked && (
                          <span className="border border-black bg-[#a3e635] text-black text-[9px] px-1.5 py-0.2 font-black uppercase shadow-neo-sm">
                            DECRYPTED
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] font-mono text-gray-400">
                        Intel Penalty: <span className="text-[#ff3366] font-bold">-{hint.penalty} PTS</span>
                      </span>
                    </div>
                  </div>

                  {!isUnlocked ? (
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => onUnlockHint(hint.level)}
                      className="btn-neo bg-[#ffe600] hover:bg-[#ffea33] text-black text-[11px] px-3.5 py-1.5 font-black uppercase tracking-wider gap-1.5 shadow-neo-sm disabled:opacity-50 disabled:pointer-events-none"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>DECRYPT INTEL (-{hint.penalty} PTS)</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 font-mono text-[11px] text-[#a3e635] font-black uppercase">
                      <Unlock className="w-3.5 h-3.5" />
                      <span>INTEL ACTIVE</span>
                    </div>
                  )}
                </div>

                {/* Intel Content Body */}
                {isUnlocked ? (
                  <div className="p-3 bg-black/50 border-t border-black font-mono text-xs text-gray-200 leading-relaxed animate-in fade-in slide-in-from-top-1 duration-200">
                    <div className="flex items-start gap-2">
                      <span className="text-[#00f0ff] font-black select-none mt-0.5">❯</span>
                      <p>{hint.text}</p>
                    </div>
                  </div>
                ) : (
                  <div className="px-3 py-2 text-[11px] font-mono text-gray-500 italic flex items-center gap-2">
                    <AlertCircle className="w-3.5 h-3.5 text-gray-500" />
                    <span>Encrypted signal telemetry. Unlock to reveal geographical & linguistic clues.</span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
