/* eslint-disable react/react-in-jsx-scope */
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

// No route under test needs data: a query that never answers keeps the render honest.
vi.mock('./consts', () => ({
  gqlClient: { query: () => new Promise(() => {}) }
}))
vi.mock('react-ga4', () => ({ default: { initialize: vi.fn(), send: vi.fn() } }))
vi.mock('./containers/Footer', () => ({ default: () => 'site footer' }))

const App = (await import('./App')).default

describe('the catch-all route', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('renders the helpful not-found page for an unknown path, without redirecting home', async () => {
    document.body.innerHTML = "<div id='root'></div><div id='wisaw-app'></div>"
    window.history.pushState({}, '', '/totally-made-up-path')

    render(<App />, { container: document.getElementById('wisaw-app') })

    // Awaiting the flush with real-time polling: the lazy NoMatch chunk may need a cold transform,
    // which microtasks alone do not cover.
    expect(
      await screen.findByRole('heading', { level: 1, name: "That page isn't here" })
    ).toBeTruthy()

    // The pathless <Route element={<NoMatch />} /> this replaced never matched in react-router 7:
    // unknown paths fell through to a silent redirect home. The splat must meet the visitor with
    // the recovery page (audit S-3) and leave the address bar alone.
    expect(screen.getByRole('link', { name: 'Browse free photos and videos' })).toBeTruthy()
    expect(window.location.pathname).toBe('/totally-made-up-path')
  })
})
