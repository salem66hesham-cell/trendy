import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import MovieCard from '../src/components/MovieCard.jsx'
import { MovieProvider } from '../src/context/MovieContext.jsx'

const sampleMovie = {
  id: 42,
  title: 'The Answer',
  poster_path: '/poster.jpg',
  vote_average: 7.5,
  release_date: '2024-05-04'
}

function renderCard(movie = sampleMovie) {
  return render(
    <MemoryRouter>
      <MovieProvider>
        <MovieCard movie={movie} />
      </MovieProvider>
    </MemoryRouter>
  )
}

describe('MovieCard', () => {
  it('renders title, rating badge, and poster', () => {
    renderCard()
    expect(screen.getByText('The Answer')).toBeInTheDocument()
    expect(screen.getByText(/★/)).toBeInTheDocument()
    const img = screen.getByRole('img', { name: /The Answer/i })
    expect(img).toBeInTheDocument()
  })

  it('link goes to /movie/:id', () => {
    renderCard()
    const link = screen.getAllByRole('link', { name: /The Answer/i })[0]
    expect(link.getAttribute('href')).toBe('/movie/42')
  })

  it('toggles favorites button text on click', () => {
    renderCard()
    const btn = screen.getByRole('button', { name: /Save/i })
    expect(btn).toBeInTheDocument()

    fireEvent.click(btn)
    expect(screen.getByRole('button', { name: /Remove/i })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Remove/i }))
    expect(screen.getByRole('button', { name: /Save/i })).toBeInTheDocument()
  })
})
