/* eslint-disable react/react-in-jsx-scope */
import { lazy, useEffect } from 'react'
import ReactGA from 'react-ga4'
import RouteSeo from './RouteSeo'

const Footer = lazy(() => import('./Footer'))

// Owner decision 2026-12-17 (audit C-2): the Contact page must deliver what its meta description
// promises - report a photo or video, request removal, ask about licensing, send product feedback.
// Each is an explicit, labeled action; every category routes to the one support destination that
// exists. Sections are h2 under the h1 (audit C-1: the old page skipped h2).
const SUPPORT_URL = 'https://www.echowaves.com/support'
const EXTERNAL = { target: '_blank', rel: 'noopener noreferrer' }

const Contact = () => {
  useEffect(() => {
    ReactGA.send({ hitType: 'pageview', page: '/contact' })
  }, [])

  return (
    <>
      <main className='container' style={{ padding: '20px', textAlign: 'left', color: 'var(--text-primary)' }}>
        <RouteSeo pathname='/contact' />

        <h1>Contact Us</h1>
        <p>
          We&apos;d love to hear from you! If you have any questions, feedback, or concerns,
          please feel free to reach out to us using the information below.
        </p>

        <h2>How can we help?</h2>
        <p>Each option below opens our support form:</p>
        <ul>
          <li><a href={SUPPORT_URL} {...EXTERNAL}>Report a photo or video</a></li>
          <li><a href={SUPPORT_URL} {...EXTERNAL}>Request removal of your content</a></li>
          <li><a href={SUPPORT_URL} {...EXTERNAL}>Ask about licensing</a></li>
          <li><a href={SUPPORT_URL} {...EXTERNAL}>Send product feedback</a></li>
        </ul>

        <h2>Social media</h2>
        <p>Follow us on social media for updates and news.</p>
        <ul>
          <li><a href='https://www.facebook.com/echowaves2/' {...EXTERNAL}>Facebook</a></li>
          <li><a href='https://x.com/echowaves' {...EXTERNAL}>x.com</a></li>
          <li><a href='https://www.linkedin.com/groups/13040336/' {...EXTERNAL}>LinkedIn</a></li>
        </ul>
      </main>
      <Footer />
    </>
  )
}

export default Contact
