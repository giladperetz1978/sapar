import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './auth/AuthContext'
import AuthModal from './components/AuthModal'
import Navbar from './components/Navbar'
import AdminPage from './pages/AdminPage'
import PagesHubPage from './pages/PagesHubPage'
import PitchPage from './pages/PitchPage'
import ProviderPage from './pages/ProviderPage'
import SearchPage from './pages/SearchPage'
import TabletPage from './pages/TabletPage'

function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <div className="app-container">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/present" element={<PitchPage />} />
              <Route path="/pages" element={<PagesHubPage />} />
              <Route path="/" element={<SearchPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/provider/:providerId" element={<ProviderPage />} />
              <Route path="/provider/:providerId/tablet" element={<TabletPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <AuthModal />
        </div>
      </HashRouter>
    </AuthProvider>
  )
}

export default App
