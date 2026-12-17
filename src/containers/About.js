/* eslint-disable react/react-in-jsx-scope */
import { lazy, useEffect } from 'react'
import { Link } from 'react-router-dom'
import ReactGA from 'react-ga4'
import RouteSeo from './RouteSeo'

const Footer = lazy(() => import('./Footer'))

const About = () => {
  useEffect(() => {
    ReactGA.send({ hitType: 'pageview', page: '/about' })
  }, [])

  return (
    <>
      {/* Audit X-3 (bounded): the alignment this page used to repeat on twelve elements is set
          once here and inherited. Audit A-1: the Contact link is a router Link now, so it
          navigates without a full reload; its inline colour stays because the contrast contract
          reads it from this source. */}
      <main className='container' style={{ padding: '20px', textAlign: 'left', color: 'var(--text-primary)' }}>
        <RouteSeo pathname='/about' />

        <h1>About WiSaw</h1>
        <p>
          Welcome to WiSaw – a platform where authenticity meets creativity.
          WiSaw stands for &quot;What I Saw,&quot; and our mission is to celebrate unfiltered,
          genuine moments captured through the lenses of everyday creators around the world.
          Whether you&apos;re a professional photographer, an aspiring content creator, or just someone who loves sharing life&apos;s moments,
          WiSaw is here to showcase your vision and inspire others.
        </p>
        <h2>Our Mission
        </h2>
        <p>
          We believe that every image has a story to tell,
          and the best stories come from real, unaltered moments.
          Our goal is to build a community-driven library of free,
          authentic stock photos and videos that anyone can use to enhance their creative projects.
          By offering royalty-free, high-quality content, we aim to empower individuals and businesses
          with the tools they need to communicate their ideas effectively.
        </p>
        <h2>What Makes Us Different</h2>
        <ul>
          <li>
            <strong>Authenticity First:</strong> At WiSaw, we prioritize real, everyday visuals over staged or overly edited content. Each contribution reflects genuine human experiences.
          </li>
          <li>
            <strong>Community-Driven:</strong> Our platform thrives on the creativity and passion of our contributors. We&apos;re committed to building a supportive environment where creators can share their work with the world.
          </li>
          <li>
            <strong>Completely Free:</strong> All content on WiSaw is free to use for personal and commercial purposes, with clear licensing terms that ensure peace of mind.
          </li>
        </ul>
        <h2>Join Our Community</h2>
        <p>Whether you&apos;re here to find the perfect photo or video for your project or to share your unique perspective, we welcome you to the WiSaw family. Together, we can redefine what stock media means by putting authenticity and creativity at the forefront.

          Thank you for being a part of our journey. Let&apos;s create something amazing together.

        </p>
        <h2>Contact Us</h2>
        <p>Have questions, feedback, or just want to say hello? <Link to='/contact' style={{ color: 'var(--link)' }}>Reach out to us</Link>. We&apos;d love to hear from you!</p>

      </main>
      <Footer />
    </>
  )
}

export default About
