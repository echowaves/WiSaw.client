/* eslint-disable react/react-in-jsx-scope */
import { lazy, useEffect } from 'react'
import ReactGA from 'react-ga4'
import RouteSeo from './RouteSeo'

const Footer = lazy(() => import('./Footer'))

const Terms = () => {
  useEffect(() => {
    ReactGA.send({ hitType: 'pageview', page: '/terms' })
  }, [])

  return (
    <>
      {/* Audit X-3 (bounded): the alignment this page used to repeat on twenty-one elements is
          set once here and inherited. */}
      <main className='container' style={{ padding: '20px', textAlign: 'left', color: 'var(--text-primary)' }}>
        <RouteSeo pathname='/terms' />

        <h1>Terms and Conditions</h1>
        <p>
          {/* Audit craft: the numeric date was ambiguous (10-31 vs 31-10); a machine-readable
              dateTime plus an unambiguous display removes the guess. */}
          Last Updated: <time dateTime='2026-10-31'>October 31, 2026</time>
        </p>
        <p>Welcome to WiSaw! By accessing and using our website (wisaw.com), you agree to comply with the following Terms and Conditions. Please read them carefully before using our services.</p>

        <h2>1. Acceptance of Terms</h2>

        <p>By accessing or using WiSaw, you agree to be bound by these Terms and Conditions and our Privacy Policy. If you do not agree with any part of these terms, please do not use our platform.</p>

        <h2>2. Use of Content</h2>

        <ul>
          <li>All images and videos on WiSaw are free to use for personal and commercial purposes unless otherwise stated.</li>

          <li>Attribution is not required but is appreciated when possible.</li>

          <li>You may not sell, redistribute, or claim ownership of any content found on WiSaw.</li>

          <li>Content must not be used in any manner that is illegal, misleading, defamatory, or offensive.</li>
        </ul>

        <h2>3. User-Generated Content</h2>
        <p>
          By uploading content to WiSaw, you grant us a non-exclusive, royalty-free, worldwide license to distribute, modify, and display your content.

          You must have the necessary rights to upload any content and ensure it does not infringe on any third-party rights.

          We reserve the right to remove any content that violates our policies or is deemed inappropriate.
        </p>

        <h2>
          4. Child Safety and CSAM Prevention
        </h2>
        <p>
          WiSaw has zero tolerance for child sexual abuse material (CSAM) or any content that sexually exploits or endangers minors. Uploading, sharing, soliciting, or distributing such content is strictly prohibited and violates these Terms.
        </p>
        <ul>
          <li>We screen uploads using automated detection tools, including industry-standard hash matching, together with human review of flagged content and user reports.</li>
          <li>We promptly remove violating content, terminate the responsible accounts, and take steps to prevent re-uploads.</li>
          <li>We report known or apparent CSAM to the National Center for Missing &amp; Exploited Children (NCMEC) via its CyberTipline as required by U.S. law (18 U.S.C. § 2258A), to the appropriate authorities in other jurisdictions, and we cooperate fully with law enforcement investigations.</li>
          <li>If you suspect CSAM or any child exploitation on WiSaw, report it to us immediately via the contact link below; we treat these reports as urgent.</li>
        </ul>

        <h2>
          5. Limitation of Liability
        </h2>
        <p>
          WiSaw provides content &quot;as is&quot; without warranties of any kind.

          We do not guarantee the accuracy, completeness, or reliability of any content available on our platform.

          WiSaw is not liable for any damages arising from the use of our website or content.

        </p>

        <h2>
          6. Third-Party Links
        </h2>
        <p>
          WiSaw may contain links to third-party websites. We are not responsible for the content, policies, or practices of any third-party sites.
        </p>

        <h2>
          7. Changes to Terms
        </h2>
        <p>
          We may update these Terms and Conditions at any time. Your continued use of WiSaw after changes are made constitutes your acceptance of the new terms.
        </p>

        <h2>
          8. Contact Us
        </h2>

        <p>
          {/* Audit C-5: the support link opens a new tab; screen-reader users need that said out
              loud, so the anchor carries a visually-hidden cue (Bootstrap's utility). */}
          If you have any questions or concerns about these Terms and Conditions, please <a href='https://www.echowaves.com/support' target='_blank' rel='noopener noreferrer'>submit a request<span className='visually-hidden'> (opens in a new tab)</span></a>.
        </p>

      </main>
      <Footer />
    </>
  )
}

export default Terms
