import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../src/App.jsx'

// Mock movie service to avoid real network calls
vi.mock('../src/services/movieService.js', () => {
  return {
    getTrendingMovies: vi.fn(async () => ({
      results: [
        { id: 1, title: 'Inception', poster_path: '/x.jpg', vote_average: 8.8, release_date: '2010-07-16' }
      ]
    })),
    getPopularMovies: vi.fn(async () => ({
      results: [
        { id: 2, title: 'Interstellar', poster_path: '/y.jpg', vote_average: 8.6, release_date: '2014-11-07' }
      ]
    })),
    searchMovies: vi.fn(async () => ({ results: [] })),
    getMovieDetails: vi.fn(async (id) => ({
      id: Number(id),
      title: 'Mock Movie',
      poster_path: '/z.jpg',
      vote_average: 8.0,
      release_date: '2020-01-01',
      runtime: 120,
      overview: 'Mock overview'
    }))
  }
})

beforeEach(() => {
  // isolate localStorage between tests
  localStorage.clear()
})

function renderWithRouter(initialPath = '/') {
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <App />
    </MemoryRouter>
  )
}

describe('App routing & pages', () => {
  it('renders Home (Trending Now) and shows a movie card', async () => {
    renderWithRouter('/')
    // Heading present
    expect(screen.getByText(/Trending Now/i)).toBeInTheDocument()

    // Movie from mocked service appears
    await waitFor(() => {
      expect(screen.getByText('Inception')).toBeInTheDocument()
    })
  })

  it('renders Discover page at /movies', async () => {
    renderWithRouter('/movies')
    expect(screen.getByText(/Discover/i)).toBeInTheDocument()

    // Popular movies loaded
    await waitFor(() => {
      expect(screen.getByText('Interstellar')).toBeInTheDocument()
    })
  })

  it('renders 404 on unknown routes', () => {
    renderWithRouter('/this/does/not/exist')
    expect(screen.getByText('404')).toBeInTheDocument()
    expect(screen.getByText(/wrong turn/i)).toBeInTheDocument()
  })
})
