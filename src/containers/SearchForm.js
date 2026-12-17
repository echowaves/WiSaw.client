/* eslint-disable react/react-in-jsx-scope */
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import Button from 'react-bootstrap/Button'
import Col from 'react-bootstrap/Col'
import Form from 'react-bootstrap/Form'
import Row from 'react-bootstrap/Row'

/**
 * The search row both feed routes carry (audit H-8): Home and SearchComponent shipped
 * byte-identical copies of this form - same state, same submit, same markup - and this is that
 * form now. `seedText` reproduces what Search did with its own state: the field pre-fills from
 * the URL term and re-seeds whenever the term changes.
 */
const SearchForm = ({ seedText = '' }) => {
  const [searchText, setSearchText] = useState(seedText)
  const navigate = useNavigate()

  useEffect(() => {
    setSearchText(seedText)
  }, [seedText])

  const handleSearch = function (event) {
    if (event) {
      event.preventDefault()
    }

    if (searchText && searchText.trim()) {
      navigate(`/search/${encodeURIComponent(searchText.trim())}`)
      setSearchText('')
    }
  }

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'right',
        paddingBottom: '10px'
      }}
    >
      <Form onSubmit={handleSearch}>
        <Row>
          <Col xs='auto'>
            <Form.Control
              type='text'
              placeholder='What are you looking for...'
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              aria-label='Search input'
            />
          </Col>
          <Col xs='auto'>
            <Button variant='primary' type='submit'>
              Search
            </Button>
          </Col>
        </Row>
      </Form>
    </div>
  )
}

export default SearchForm
