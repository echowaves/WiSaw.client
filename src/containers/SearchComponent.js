/* eslint-disable react/react-in-jsx-scope */
import { lazy, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import './PhotosComponent.css'

import ReactGA from 'react-ga4'

// import PropTypes from 'prop-types'
import { gql } from '@apollo/client'
// import stringifyObject from 'stringify-object'
import * as CONST from '../consts'
import FeedGrid, { FeedLoader } from './FeedGrid'
import RouteSeo from './RouteSeo'
import SearchForm from './SearchForm'

const Footer = lazy(() => import('./Footer'))

// Both settled h1 states share one title style so the results page and the term-less prompt
// cannot drift (audit S-1 gave the prompt the page its first h1).
const PAGE_TITLE_STYLE = {
  fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
  lineHeight: '1.2',
  marginBottom: '1rem',
  color: 'var(--text-primary)'
}

const FEED_FOR_TEXT_SEARCH = gql`
  query feedForTextSearch(
    $searchTerm: String!
    $pageNumber: Int!
    $batch: String!
  ) {
    feedForTextSearch(
      searchTerm: $searchTerm
      pageNumber: $pageNumber
      batch: $batch
    ) {
      photos {
        id
        uuid
        imgUrl
        thumbUrl
        videoUrl
        video
        commentsCount
        watchersCount
        lastComment
        createdAt
        width
        height
      }
      batch
      noMoreData
    }
  }
`

const SearchComponent = function () {
  const { searchString } = useParams()

  const [photos, setPhotos] = useState([])
  const [pageNumber, setPageNumber] = useState(0)
  const [noMoreData, setNoMoreData] = useState(true)
  const [requestComplete, setRequestComplete] = useState(false)
  // Audit S-2: a failed query is not an empty result set. The page used to say "Nothing found"
  // for both, sending visitors to rephrase a search that never ran.
  const [searchFailed, setSearchFailed] = useState(false)
  const [activeSearchTerm, setActiveSearchTerm] = useState('')
  const derivePaginationState = (resetFlag, currentPage, currentPhotos) => {
    if (resetFlag) {
      return { targetPage: 0, existingPhotos: [] }
    }
    return { targetPage: currentPage, existingPhotos: currentPhotos }
  }
  const handleSearchFailure = (reset) => {
    if (reset) {
      setPhotos([])
      setPageNumber(0)
    }
    setNoMoreData(true)
    setRequestComplete(true)
    setSearchFailed(true)
    return {
      photos: [],
      batch: '0',
      noMoreData: true
    }
  }

  const runSearchQuery = async (term, page) => {
    const response = await CONST.gqlClient.query({
      query: FEED_FOR_TEXT_SEARCH,
      variables: {
        searchTerm: term,
        batch: '0',
        pageNumber: page
      }
    })

    const payload = response?.data?.feedForTextSearch || {}
    return {
      photos: payload.photos || [],
      batch: payload.batch ?? '0'
    }
  }

  const applySearchResults = ({ existingPhotos, incomingPhotos, targetPage, batch }) => {
    const reachedEnd = incomingPhotos.length === 0
    setPhotos([...existingPhotos, ...incomingPhotos])
    setPageNumber(targetPage + 1)
    setNoMoreData(reachedEnd)
    setRequestComplete(true)
    setSearchFailed(false)
    return {
      photos: incomingPhotos,
      batch,
      noMoreData: reachedEnd
    }
  }

  const retrySearch = function () {
    // Same recovery shape as Home's H-1 retry: back through the loading frame, then the query
    // again. pageNumber is still 0 after a failed first page, so this refetches page 0 cleanly.
    setRequestComplete(false)
    retrievePhotos()
  }

  // Audit S-2: the settled empty area is two different truths - the search failed, or it ran and
  // found nothing - and the page used to conflate them into "Nothing found".
  const renderSearchEmptyState = function () {
    if (searchFailed) {
      return (
        <div className='feed-feedback'>
          <p className='feed-feedback-copy'>
            Search didn&apos;t load. Check your connection and try again.
          </p>
          <button type='button' className='button' onClick={retrySearch}>
            Try again
          </button>
        </div>
      )
    }
    return (
      <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-secondary)' }}>
        <h2>Nothing found</h2>
        <p>Try adjusting your search terms</p>
      </div>
    )
  }

  useEffect(() => {
    // A new term is a new search: any previous failure stops being the page's truth.
    setSearchFailed(false)

    const sanitizedTerm = (searchString || '').trim()

    if (!sanitizedTerm) {
      setActiveSearchTerm('')
      setPhotos([])
      setPageNumber(0)
      setNoMoreData(true)
      setRequestComplete(true)
      return
    }

    setPhotos([])
    setPageNumber(0)
    setNoMoreData(true)
    setActiveSearchTerm(sanitizedTerm)
  }, [searchString])

  useEffect(() => {
    if (!activeSearchTerm) return

    const initSearch = async () => {
      setRequestComplete(false)

      // The raw term stays in the browser: it can be personal, and it already rides the URL and
      // the page heading. Analytics only needs to know that a search pageview happened.
      ReactGA.send({
        hitType: 'pageview',
        page: '/search'
      })

      await retrievePhotos({ reset: true, searchTerm: activeSearchTerm })
    }

    initSearch()
  }, [activeSearchTerm])

  const retrievePhotos = async ({ reset = false, searchTerm = activeSearchTerm } = {}) => {
    if (!searchTerm) {
      setRequestComplete(true)
      return handleSearchFailure(reset)
    }

    const { targetPage, existingPhotos } = derivePaginationState(reset, pageNumber, photos)

    try {
      const { photos: incomingPhotos, batch } = await runSearchQuery(searchTerm, targetPage)
      return applySearchResults({
        existingPhotos,
        incomingPhotos,
        targetPage,
        batch
      })
    } catch (err) {
      console.error('Error retrieving search photos:', err.message)
      return handleSearchFailure(reset)
    }
  }

  // Search keeps the term in the alt text; the card itself is the shared layout's (see FeedGrid)
  const altFor = (photo) => photo?.lastComment ||
    (searchString ? `${searchString} - WiSaw` : 'Free stock photo on WiSaw')

  if (requestComplete) {
    return (
      <>
        <FeedGrid
          photos={photos}
          next={() => retrievePhotos()}
          hasMore={!noMoreData}
          scrollKey={activeSearchTerm}
          altFor={altFor}
        >
          {searchString && (
            <h1 style={PAGE_TITLE_STYLE}>Search results for: {searchString}</h1>
          )}

          <SearchForm seedText={searchString || ''} />

          {/* Show message when no search string provided */}
          {!searchString && (
            <div style={{ textAlign: 'center', padding: '50px 20px', color: 'var(--text-primary)' }}>
              <h1 style={PAGE_TITLE_STYLE}>Search WiSaw</h1>
              <p>Enter a search term to find photos and videos</p>
            </div>
          )}

          {/* The settled empty area: a search that failed (S-2) or one that found nothing */}
          {searchString && photos?.length === 0 && renderSearchEmptyState()}

          <RouteSeo pathname='/search' term={searchString ?? ''} />
        </FeedGrid>
        <Footer />
      </>
    )
  }

  return (
    <main className='initial-loading-container'>
      <FeedLoader label='Loading content' />
    </main>
  )
}

export default SearchComponent
