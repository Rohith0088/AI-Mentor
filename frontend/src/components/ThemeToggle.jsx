import { useTheme } from '../context/ThemeContext'
import { Sun, Moon } from 'lucide-react'

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme()
  const isLight = theme === 'light'

  return (
    <button
      onClick={toggleTheme}
      className="theme-toggle"
      data-active={isLight ? 'true' : 'false'}
      aria-label="Toggle theme"
      title={`Switch to ${isLight ? 'dark' : 'light'} mode`}
    >
      <div className="toggle-knob">
        {isLight ? <Sun /> : <Moon />}
      </div>
    </button>
  )
}
