import { useEffect, useState } from 'react'
import { getTrendingMovies } from '../services/movieService.js'
import MovieCard from '../components/MovieCard.jsx'

export default function Home() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    (async () => {
      try {
        setLoading(true)
        const data = await getTrendingMovies()
        setMovies(data.results || [])
      } catch (e) {
        setError(e.message || 'Failed to load trending')
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  return (
    <section>
      <div className="hero">
        <h1 className="section-title">Trending Now</h1>
        <p style={{opacity:.8, margin:'6px 0 2px'}}>Fresh picks updated daily.</p>
      </div>

      {loading && <p style={{marginTop:16}}>Loading…</p>}
      {error && <p style={{marginTop:16, color:'#fca5a5'}}>Error: {error}</p>}
      {!loading && !error && (
        <div className="grid" style={{marginTop:16}}>
          {movies.map(m => <MovieCard key={m.id} movie={m} />)}
        </div>
      )}
    </section>
  )
}
