import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from '../features/auth/context/AuthContext'

import LandingPage from '../features/landing/pages/LandingPage'
import DashboardPage from '../features/dashboard/pages/DashboardPage'
import GamePage from '../features/game/pages/GamePage'
import HistoryPage from '../features/history/pages/HistoryPage'
import LeaderboardPage from '../features/leaderboard/pages/LeaderboardPage'
import LoginPage from '../features/auth/pages/LoginPage'
import RegisterPage from '../features/auth/pages/RegisterPage'
import MultiplayerHubPage from '../features/multiplayer/pages/MultiplayerHubPage'
import MultiplayerRoomPage from '../features/multiplayer/pages/MultiplayerRoomPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/game" element={<GamePage />} />
          <Route path="/multiplayer" element={<MultiplayerHubPage />} />
          <Route path="/multiplayer/room/:roomCode" element={<MultiplayerRoomPage />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
