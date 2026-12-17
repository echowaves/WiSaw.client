import { lazy } from 'react'

import { Link } from 'react-router-dom'
import { Helmet } from '@dr.pogodin/react-helmet'
import { LOCALE, ROBOTS_NOINDEX, SITE_NAME } from '../utils/seoDefaults'
const Footer = lazy(() => import('./Footer'))

// Audit S-3: not-found is a recovery point, not a wall. The copy mirrors public/404.html on
// purpose — this route and the CloudFront static page are the two not-found surfaces, and they
// should speak with one voice. The wording is generic on purpose: NoMatch is also the catch-all
// for any unknown path, not just a missing photo.
const NoMatch = function () {
  return (
    <>
      <Helmet>
        <title>404 - Page Not Found | WiSaw</title>
        <meta name='prerender-status-code' content='404' />
        <meta name='description' content='The page you are looking for could not be found. Browse free stock photos and videos on WiSaw.' />
        <meta name='robots' content={ROBOTS_NOINDEX} />
        <meta property='og:site_name' content={SITE_NAME} />
        <meta property='og:locale' content={LOCALE} />
        <link rel='canonical' href='https://wisaw.com' />
      </Helmet>
      <main
        style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-primary)' }}
      >
        <h1>That page isn't here</h1>
        <p
          style={{
            color: 'var(--text-secondary)',
            lineHeight: 1.55,
            margin: '10px auto 24px',
            maxWidth: 460
          }}
        >
          The photo or video may have been removed, or the address has a typo. Browse what people
          are shooting today instead.
        </p>
        <p style={{ margin: '0 0 10px' }}>
          <Link to='/' style={{ color: 'var(--link)', fontWeight: 600 }}>
            Browse free photos and videos
          </Link>
        </p>
        <p style={{ margin: 0 }}>
          <Link to='/search'>or try a search</Link>
        </p>
      </main>
      <Footer />
    </>
  )
}

export default NoMatch
