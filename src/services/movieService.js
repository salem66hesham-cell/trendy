const API_KEY = 'df8a14bc654b0eaf329c64d414a82e8d'
const BASE = 'https://api.themoviedb.org/3'

async function _get(path, params = {}) {
  const url = new URL(${BASE})
  url.searchParams.set('api_key', API_KEY)
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v)
  const res = await fetch(url)
  if (!res.ok) throw new Error(API  )
  return res.json()
}

export const getTrendingMovies = () => _get('/trending/movie/day')
