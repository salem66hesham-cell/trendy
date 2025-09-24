import { useMovies } from '../context/MovieContext.jsx'
import MovieCard from '../components/MovieCard.jsx'

export default function Favorites() {
  const { favorites } = useMovies()
  return (
    <section>
      <h1 className="section-title">Your Favorites</h1>
      {favorites.length === 0 ? (
        <p style={{opacity:.8}}>No favorites yet — go add some ⭐</p>
      ) : (
        <div className="grid" style={{marginTop:16}}>
          {favorites.map(m => <MovieCard key={m.id} movie={m} />)}
        </div>
      )}
    </section>
  )
}
