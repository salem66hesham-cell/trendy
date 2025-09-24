// 🔑 مفتاحك هنا مباشرة
const API_KEY = 'df8a14bc654b0eaf329c64d414a82e8d';
const BASE = 'https://api.themoviedb.org/3';

async function _get(path, params = {}) {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set('api_key', API_KEY);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }

  const res = await fetch(url);
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status} ${res.statusText} ${text}`);
  }
  return res.json();
}

export const getTrendingMovies = () => _get('/trending/movie/day');
export const getPopularMovies = (page = 1) => _get('/movie/popular', { page });
export const searchMovies = (query, page = 1) =>
  _get('/search/movie', { query, page });
export const getMovieDetails = (id) => _get(`/movie/${id}`);
