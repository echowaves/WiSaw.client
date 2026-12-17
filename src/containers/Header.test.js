/* eslint-disable react/react-in-jsx-scope */
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'

import Header from './Header'

const renderHeader = (pathname) =>
  render(
    <MemoryRouter initialEntries={[pathname]}>
      <Header themeMode='system' onThemeModeChange={() => {}} />
    </MemoryRouter>
  )

describe('header nav (audit U-2)', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('offers search one click away from a photo page', () => {
    renderHeader('/photos/7b8a9c1d-2e3f-4a5b-6c7d-8e9f0a1b2c3d')

    const search = screen.getByRole('link', { name: 'Search' })
    expect(search.getAttribute('href')).toBe('/search')
  })

  it('marks Search active on the search route', () => {
    renderHeader('/search')

    expect(screen.getByRole('link', { name: 'Search' })).toHaveClass('active')
  })
})
