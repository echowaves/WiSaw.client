/* eslint-disable react/react-in-jsx-scope */
import { Suspense, useCallback, useEffect, useLayoutEffect, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { HelmetProvider } from '@dr.pogodin/react-helmet'
import ReactGA from 'react-ga4'

// import logo from './logo.svg'
import './App.css'
import AppErrorBoundary from './containers/AppErrorBoundary'
import { lazyWithRetry } from './utils/lazyWithRetry'
import { clearDetailSkeleton, getActiveDetailFrame, isDetailPath, subscribeDetailSkeleton } from './utils/detailSkeleton'
import { STATIC_FRAME_ATTRIBUTE, getStaticFrameHost, releaseStaticFrame } from './utils/staticFrame'
const Home = lazyWithRetry(() => import('./containers/Home'))
const PhotosComponent = lazyWithRetry(() => import('./containers/PhotosComponent'))
const SearchComponent = lazyWithRetry(() => import('./containers/SearchComponent'))
const NoMatch = lazyWithRetry(() => import('./containers/NoMatch'))
const Header = lazyWithRetry(() => import('./containers/Header'))
const About = lazyWithRetry(() => import('./containers/About'))
const Contact = lazyWithRetry(() => import('./containers/Contact'))
const Terms = lazyWithRetry(() => import('./containers/Terms'))

const THEME_STORAGE_KEY = 'wisaw-theme-mode'
const THEME_COOKIE_KEY = 'wisaw-theme-mode'
const THEME_MODES = ['light', 'dark', 'system']
const GA_TRACKING_ID = 'G-J1W2RB0D7R'

const getCookieValue = (cookieName) => {
  if (typeof document === 'undefined') {
    return null
  }

  const cookiePrefix = `${cookieName}=`
  const matchedCookie = document.cookie
    .split(';')
    .map((cookiePart) => cookiePart.trim())
    .find((cookiePart) => cookiePart.startsWith(cookiePrefix))

  if (!matchedCookie) {
    return null
  }

  try {
    return decodeURIComponent(matchedCookie.slice(cookiePrefix.length))
  } catch {
    return null
  }
}

const setCookieValue = (cookieName, cookieValue) => {
  if (typeof document === 'undefined') {
    return
  }

  const oneYearInSeconds = 60 * 60 * 24 * 365
  document.cookie = `${cookieName}=${encodeURIComponent(cookieValue)}; path=/; max-age=${oneYearInSeconds}; SameSite=Lax`
}

const getLocalStorageValue = (storageKey) => {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage.getItem(storageKey)
  } catch {
    return null
  }
}

const setLocalStorageValue = (storageKey, storageValue) => {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    window.localStorage.setItem(storageKey, storageValue)
  } catch {
    return null
  }
}

const resolvePersistedThemeMode = () => {
  const themeFromLocalStorage = getLocalStorageValue(THEME_STORAGE_KEY)
  if (THEME_MODES.includes(themeFromLocalStorage)) {
    return themeFromLocalStorage
  }

  const themeFromCookie = getCookieValue(THEME_COOKIE_KEY)
  if (THEME_MODES.includes(themeFromCookie)) {
    return themeFromCookie
  }

  return null
}

const getInitialThemeMode = () => {
  const persistedThemeMode = resolvePersistedThemeMode()
  if (THEME_MODES.includes(persistedThemeMode)) {
    return persistedThemeMode
  }

  return 'system'
}

const App = function () {
  const [themeMode, setThemeMode] = useState(getInitialThemeMode)

  useEffect(() => {
    if (window.__wisawGaInitialized) {
      return
    }

    ReactGA.initialize([
      {
        trackingId: GA_TRACKING_ID,
        gtagOptions: {
          send_page_view: false,
          allow_google_signals: false,
          allow_ad_personalization_signals: false
        }
      }
    ])

    window.__wisawGaInitialized = true
  }, [])

  useEffect(() => {
    const rootElement = document.documentElement
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    const applyTheme = () => {
      const resolvedTheme = themeMode === 'system'
        ? (mediaQuery.matches ? 'dark' : 'light')
        : themeMode

      rootElement.setAttribute('data-theme', resolvedTheme)
      rootElement.setAttribute('data-theme-mode', themeMode)
      rootElement.style.colorScheme = resolvedTheme
    }

    applyTheme()

    if (themeMode !== 'system') {
      return undefined
    }

    const handleSystemThemeChange = () => {
      applyTheme()
    }

    mediaQuery.addEventListener('change', handleSystemThemeChange)

    return () => {
      mediaQuery.removeEventListener('change', handleSystemThemeChange)
    }
  }, [themeMode])

  useEffect(() => {
    setLocalStorageValue(THEME_STORAGE_KEY, themeMode)
    setCookieValue(THEME_COOKIE_KEY, themeMode)
  }, [themeMode])

  const handleThemeModeChange = (nextThemeMode) => {
    if (THEME_MODES.includes(nextThemeMode)) {
      setThemeMode(nextThemeMode)
    }
  }

  return (
    <AppErrorBoundary>
      <HelmetProvider>
        <BrowserRouter>
          <AppShell themeMode={themeMode} onThemeModeChange={handleThemeModeChange} />
        </BrowserRouter>
      </HelmetProvider>
    </AppErrorBoundary>
  )
}

const renderLoadingFallback = () => (
  <div style={{
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    fontSize: '1.2rem',
    color: 'var(--link)'
  }}
  >
    Loading...
  </div>
)

// Marks the mount point as still holding index.html's own first frame, which src/index.js stamps
// when no detail frame was captured and this shell clears once it has something better to show.
// Re-exported from utils/staticFrame.js, where AppErrorBoundary can reach it too.
export { STATIC_FRAME_ATTRIBUTE }

/**
 * Like SlotMountNotice, but it fires before the browser paints. The static first frame and React's
 * version of the same chrome cannot both be on screen for even one frame — two headers, two h1s —
 * so the handoff has to land in the commit that put the route content there, not after it.
 */
const StaticFrameHandoff = ({ onMount }) => {
  useLayoutEffect(() => {
    onMount()
    // Releasing twice costs nothing, and unmounting is the one case where this boundary will never
    // get to show its content: a lazy chunk that fails after boot swaps the tree for
    // AppErrorBoundary, and a frame left marked there would stay on screen above the error panel —
    // with no Header, no real copy, and nothing able to clear it.
    return onMount
  }, [onMount])
  return null
}

// How long the header slot may hold its reservation with no Header in sight. Only reached when the
// lazy chunk never arrives (lazyWithRetry exhausted): keeping the gate shut forever would leave a
// permanently empty 72px band and no sticky header at all, which is worse than one late jump.
export const HEADER_SLOT_FINAL_WAIT_MS = 8000

// Renders nothing; reports that its siblings rendered, i.e. that whatever Suspense boundary holds
// them has resolved. Used to hand a reserved slot over only once it really has content.
const SlotMountNotice = ({ onMount }) => {
  useEffect(() => {
    onMount()
  }, [onMount])
  return null
}

// Renders Header and routes. While a detail-page frame is live for this route - the one Lambda@Edge
// painted, or the one React painted after prev/next - the Header is portaled into that frame's own
// header slot so React never reconciles its media node; otherwise it renders normally.
const AppShell = function ({ themeMode, onThemeModeChange }) {
  const location = useLocation()
  // Subscribed (not just read) so a repaint or a handoff clear - either can come from PhotosComponent
  // - re-renders this shell in or out of portal mode.
  const frame = useSyncExternalStore(subscribeDetailSkeleton, getActiveDetailFrame)
  // Any detail route with a live frame is portal mode, including the moment right after a prev/next
  // click when the frame still shows the previous photo: #root holds a page either way, so the
  // opaque .App sheet must stay out of its way and the Header belongs inside that page.
  const adopted = Boolean(frame && isDetailPath(location.pathname))

  // index.html's own first frame, on routes where React has not committed anything yet. Read once
  // from the DOM at mount — it cannot appear later, and the handoff below is the only thing that
  // removes it — so a route change never has to re-read it.
  const [staticFrame, setStaticFrame] = useState(getStaticFrameHost)

  // One step: the frame goes away in the same layout phase that put Header and route content on
  // screen, so no paint ever carries both. Dropping the state ends transparent-shell mode with it.
  const handBackFrame = useCallback(() => {
    if (releaseStaticFrame()) {
      setStaticFrame(null)
    }
  }, [])

  // Handing #root back to React: only a route that is not a detail page at all can do it. Moving
  // between two detail pages must not - `paintClientDetailFrame` replaces the frame in one step, so
  // prev/next never shows a blank page (idempotent with PhotosComponent's own clear).
  useLayoutEffect(() => {
    if (!isDetailPath(location.pathname)) {
      clearDetailSkeleton()
    }
  }, [location.pathname])

  // Sticky travel for the portalled Header: while adopted it lives inside the edge's fixed-height
  // header slot, and a sticky element cannot escape its containing block - pinned once at the
  // slot's top, it would scroll away after ~72px instead of travelling the page. display:contents
  // drops the slot's own box (its reserved height stays painted until the handoff clear) so the
  // header's containing block becomes the tall .wsk and it keeps its travel. Cleared with the
  // inline style on handoff; the edge never styles this slot's display, so nothing else competes.
  //
  // It must wait for the Header to be in there, though: the Header is a lazy chunk, and dropping the
  // reservation while the slot is still empty takes the page's header height away with nothing to
  // replace it - the frame jumps up by a whole header, then back down when the chunk lands. Measured
  // on a throttled phone at 412x915: two shifts of the entire viewport, 0.14 CLS on its own.
  const [headerInSlot, setHeaderInSlot] = useState(false)
  const markHeaderInSlot = useCallback(() => setHeaderInSlot(true), [])

  // The notice is the normal path; this timer is the only escape hatch. Keyed on the frame so every
  // adopted page arms its own wait, and cleared as soon as the Header reports in.
  useEffect(() => {
    if (!adopted || !frame || headerInSlot) {
      return undefined
    }
    const timer = setTimeout(() => setHeaderInSlot(true), HEADER_SLOT_FINAL_WAIT_MS)
    return () => clearTimeout(timer)
  }, [adopted, frame, headerInSlot])

  useEffect(() => {
    if (!adopted || !frame || !headerInSlot) {
      return undefined
    }
    const headerSlot = frame.headerSlot
    headerSlot.style.display = 'contents'
    return () => { headerSlot.style.display = '' }
  }, [adopted, frame, headerInSlot])

  // The .App wrapper lives here (not in App) because adopted mode must switch it to the
  // transparent modifier: #wisaw-app comes after #root in DOM order, and the default .App is an
  // opaque min-height:100vh sheet that would paint over the edge-painted page. Same reason the
  // Suspense fallback is null while adopted - "Loading..." must never cover visible content, and
  // the same applies to index.html's first frame while it is still the page (transparentShell).
  const transparentShell = adopted || staticFrame != null

  return (
    <div className={transparentShell ? 'App App--adopted' : 'App'}>
      <Suspense fallback={transparentShell ? null : renderLoadingFallback()}>
        {adopted
          ? createPortal(
            <>
              <Header themeMode={themeMode} onThemeModeChange={onThemeModeChange} />
              {/* Shares the Suspense boundary with the Header, so it renders only once that chunk
                  has - the signal AppShell uses before dropping the slot's reserved height. */}
              <SlotMountNotice onMount={markHeaderInSlot} />
            </>,
            frame.headerSlot
          )
          : <Header themeMode={themeMode} onThemeModeChange={onThemeModeChange} />}
        <Routes>
          <Route exact path='/' element={<Home />} />
          <Route
            exact
            path='/photos/:photoId'
            element={<PhotosComponent />}
          />
          <Route
            exact
            path='/videos/:photoId'
            element={<PhotosComponent />}
          />
          <Route
            exact
            path='/search/:searchString'
            element={<SearchComponent />}
          />
          <Route
            exact
            path='/search'
            element={<SearchComponent />}
          />
          <Route path='/about' element={<About />} />
          <Route path='/contact' element={<Contact />} />
          <Route path='/terms' element={<Terms />} />
          {/* The splat IS the catch-all. A pathless <Route element={<NoMatch />} /> used to sit
              here, but react-router 7 gives a pathless route no match of its own: it never
              rendered, and every unknown path fell through to a silent redirect home - the dead
              end the helpful not-found page (audit S-3) exists to replace. Direct loads of
              unknown URLs never reach the router; CloudFront answers them with public/404.html
              at a real 404. This governs client-side navigation. */}
          <Route path='*' element={<NoMatch />} />
        </Routes>
        {staticFrame && <StaticFrameHandoff onMount={handBackFrame} />}
      </Suspense>
    </div>
  )
}

export default App
