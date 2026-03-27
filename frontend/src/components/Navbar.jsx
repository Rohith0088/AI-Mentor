import { TrendingUp, LogOut, User } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'
import ShimmerButton from './ShimmerButton'

export default function Navbar({ onNavigate, currentPage, onSupport }) {
  const { user, logout } = useAuth()

  const handleLogout = async () => {
    try {
      await logout()
      onNavigate('landing')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  return (
    <nav className="relative z-10 flex items-center justify-between py-5 page-container page-container-tight">
      <div
        className="flex items-center gap-3 cursor-pointer"
        onClick={() => onNavigate('landing')}
      >
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'var(--color-text)' }}
        >
          <TrendingUp size={22} style={{ color: 'var(--color-surface)' }} />
        </div>
        <span className="text-xl font-bold tracking-tight" style={{ color: 'var(--color-text)' }}>
          WealthMentor<span style={{ color: 'var(--color-text-dim)' }}>.ai</span>
        </span>
      </div>

      <div className="navbar-actions flex items-center gap-3 shrink-0">
        {user && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium"
            style={{ background: 'var(--color-surface-lighter)', color: 'var(--color-text-muted)' }}
          >
            <User size={12} />
            {user.displayName || user.email?.split('@')[0]}
          </div>
        )}
        
        <ShimmerButton onClick={onSupport} className="navbar-support" />
        
        <ThemeToggle />

        {user ? (
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg transition-colors cursor-pointer"
            style={{ color: 'var(--color-text-muted)' }}
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        ) : (
          <button
            onClick={() => onNavigate('input')}
            className="btn-primary text-sm px-5 py-2.5"
          >
            Start Planning
          </button>
        )}
      </div>
    </nav>
  )
}
