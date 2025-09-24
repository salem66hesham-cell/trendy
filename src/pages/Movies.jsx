import { useState } from 'react'
import SearchBar from '../components/SearchBar.jsx'
import MovieCard from '../components/MovieCard.jsx'
import { searchMovies, getPopularMovies } from '../services/movieService.js'
import useEffectOnce from '../hooks/useEffectOnce.js'

export default function Movies() {
  const [movies, setMovies] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffectOnce(() => {
    (async () => {
      try {
        setLoading(true)
        const data = await getPopularMovies()
        setMovies(data.results || [])
      } catch (e) { setError(e.message) }
      finally { setLoading(false) }
    })()
  })

  const handleSearch = async (q) => {
    if (!q) return
    try {
      setLoading(true)
      const data = await searchMovies(q)
      setMovies(data.results || [])
      setError('')
    } catch (e) {
      setError(e.message || 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h1 className="section-title">Discover</h1>
      <SearchBar onSearch={handleSearch} />
      {loading && <p>Loading…</p>}
      {error && <p style={{color:'#fca5a5'}}>Error: {error}</p>}
      <div className="grid" style={{marginTop:16}}>
        {movies.map(m => <MovieCard key={m.id} movie={m} />)}
      </div>
    </section>
  )
}
