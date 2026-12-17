import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import './Header.css'

const Header = function ({ themeMode, onThemeModeChange }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()
  const themeIconMap = {
    light: '☀️',
    dark: '🌙',
    system: '◐'
  }

  const themeOptions = [
    { label: 'Light', value: 'light' },
    { label: 'Dark', value: 'dark' },
    { label: 'System', value: 'system' }
  ]

  const toggleMenu = () => {
    setMenuOpen(!menuOpen)
  }

  const isActive = (path) => {
    return location.pathname === path
  }

  return (
    <header id='header'>
      <div className='header-container'>
        <div className='logo-container'>
          <Link to='/' className='logo-link'>
            <div className='logo-icon'>
              <img
                width='48'
                height='48'
                src='/wisaw-mark-192.webp'
                alt='WiSaw logo'
              />
            </div>
            <div className='logo-text-container'>
              <span className='logo-title'>WiSaw</span>
              <span className='logo-subtitle'>What I Saw</span>
            </div>
          </Link>
        </div>

        <nav className={`nav-menu ${menuOpen ? 'open' : ''}`}>
          <ul>
            {/* Audit U-2: search before the informational pages — a visitor who likes a photo can
                pivot to search without returning home first. /search renders the search form. */}
            <li>
              <Link
                to='/search'
                className={isActive('/search') ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                Search
              </Link>
            </li>
            <li>
              <Link
                to='/about'
                className={isActive('/about') ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                About
              </Link>
            </li>
            <li>
              <Link
                to='/contact'
                className={isActive('/contact') ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                Contact
              </Link>
            </li>
            <li>
              <Link
                to='/terms'
                className={isActive('/terms') ? 'active' : ''}
                onClick={() => setMenuOpen(false)}
              >
                Terms
              </Link>
            </li>
          </ul>
        </nav>

        <div className='header-actions'>
          <div className='theme-dropdown'>
            <span className='theme-dropdown-icon' aria-hidden='true'>
              {themeIconMap[themeMode] || '◐'}
            </span>
            <select
              id='theme-mode-select'
              className='theme-dropdown-select'
              aria-label='Theme mode'
              value={themeMode}
              onChange={(event) => onThemeModeChange(event.target.value)}
            >
              {themeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div
            className='hamburger-menu' onClick={toggleMenu}
            onKeyDown={(e) => e.key === 'Enter' && toggleMenu()}
            tabIndex={0}
            role='button'
            aria-label='Menu'
            aria-expanded={menuOpen}
          >
            <div className={`hamburger-bar ${menuOpen ? 'open' : ''}`} />
            <div className={`hamburger-bar ${menuOpen ? 'open' : ''}`} />
            <div className={`hamburger-bar ${menuOpen ? 'open' : ''}`} />
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
