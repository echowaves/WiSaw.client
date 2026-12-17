/* eslint-disable react/react-in-jsx-scope */
import { createElement, Suspense } from 'react'

import { render, screen } from '@testing-library/react'
import { HelmetProvider } from '@dr.pogodin/react-helmet'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

// Synchronous stand-in for the lazy Footer: the real chunk has nothing to do with this page's
// recovery content. Like App.js, the test renders inside a Suspense boundary, because that is
// what carries NoMatch's lazy Footer in the real app.
vi.mock('./Footer', () => ({ default: () => createElement('footer', null, 'site footer') }))

const NoMatch = (await import('./NoMatch')).default

// NoMatch needs router context only for its Link actions, and it no longer reads the location,
// so it renders directly instead of through a Routes match.
const renderAt = (pathname) =>
  render(
    <HelmetProvider>
      <Suspense fallback={null}>
        <MemoryRouter initialEntries={[pathname]}>
          <NoMatch />
        </MemoryRouter>
      </Suspense>
    </HelmetProvider>
  )

describe('not-found state (audit S-3)', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('offers recovery actions instead of the requested path', async () => {
    renderAt('/photos/7b8a9c1d-2e3f-4a5b-6c7d-8e9f0a1b2c3d')

    // Awaiting the flush: the lazy Footer settles first, then the boundary paints its content.
    expect(
      await screen.findByRole('heading', { level: 1, name: "That page isn't here" })
    ).toBeTruthy()
    expect(
      screen.getByRole('link', { name: 'Browse free photos and videos' }).getAttribute('href')
    ).toBe('/')
    expect(screen.getByRole('link', { name: 'or try a search' }).getAttribute('href')).toBe('/search')

    // The old failure mode this slice removes: the raw pathname as the page's only content.
    expect(document.body.textContent).not.toContain('7b8a9c1d')
  })

  it('speaks the same language on a non-photo 404', async () => {
    // NoMatch is also the catch-all for any unknown path, so the copy must not be photo-only.
    renderAt('/totally-made-up-path')

    expect(
      await screen.findByRole('heading', { level: 1, name: "That page isn't here" })
    ).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Browse free photos and videos' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'or try a search' })).toBeTruthy()
  })
})
