const API_KEY = "df8a14bc654b0eaf329c64d414a82e8d";
const BASE = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p";

export const img = (path, size = "w342") =>
  path ? `${IMG_BASE}/${size}${path}` : null;

export const mapItem = (raw) => ({
  id: raw.id,
  media_type: raw.media_type || (raw.first_air_date ? "tv" : "movie"),
  title: raw.title || raw.name || "Untitled",
  year: (raw.release_date || raw.first_air_date || "").slice(0, 4),
  rating: typeof raw.vote_average === "number" ? Number(raw.vote_average.toFixed(1)) : null,
  poster: img(raw.poster_path, "w342"),
  backdrop: img(raw.backdrop_path, "w780"),
  overview: raw.overview || "",
  release_date: raw.release_date, // For fallback in components
  first_air_date: raw.first_air_date, // For fallback in components
  genres: raw.genres || [], // Added for details mapping if needed
  raw, // Keep raw for edge cases
});

export const mapResults = (list = []) => list.map(mapItem);

async function _get(path, params = {}, { timeoutMs = 12000 } = {}) {
  const url = new URL(`${BASE}${path}`);
  url.searchParams.set("api_key", API_KEY);
  url.searchParams.set("language", "en-US");
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const controller = new AbortController();
  const t = setTimeout(() => controller.abort("timeout"), timeoutMs);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`API ${res.status} ${res.statusText}: ${txt}`.trim());
    }
    return res.json();
  } catch (e) {
    if (e.name === "AbortError") throw new Error("Request timeout");
    throw e;
  } finally {
    clearTimeout(t);
  }
}

// Trending (return { results, total_pages })
export const getTrendingMovies = async (page = 1) => {
  const data = await _get("/trending/movie/day", { page });
  return {
    results: mapResults(data.results || []),
    total_pages: data.total_pages || 0,
  };
};

export const getTrendingTV = async (page = 1) => {
  const data = await _get("/trending/tv/day", { page });
  return {
    results: mapResults(data.results || []),
    total_pages: data.total_pages || 0,
  };
};

export const getTrendingCartoons = async (page = 1) => {
  const data = await _get("/trending/all/day", { page });
  const filtered = (data.results || []).filter((r) => r.genre_ids?.includes(16)); // Genre 16 = Animation
  return {
    results: mapResults(filtered),
    total_pages: data.total_pages || 0, // Approximate; filtered results may vary per page
  };
};

// Search (movies + TV via /search/multi)
export const searchMulti = async (query, page = 1) => {
  if (!query.trim()) throw new Error("Query required");
  const data = await _get("/search/multi", { query: query.trim(), page, include_adult: false });
  return {
    results: mapResults(data.results || []),
    total_pages: data.total_pages || 0,
  };
};

// Details (raw data for direct use in components)
export const getDetails = (type, id) => _get(`/${type}/${id}`); // Used in advanced MovieDetails
export const getCredits = (type, id) => _get(`/${type}/${id}/credits`);
export const getVideos = (type, id) => _get(`/${type}/${id}/videos`);

// Similar (return { results, total_pages } with mapping)
export const getSimilar = async (type, id, page = 1) => {
  const data = await _get(`/${type}/${id}/similar`, { page });
  return {
    results: mapResults(data.results || []),
    total_pages: data.total_pages || 0,
  };
};

// Specific type helpers (for simple fetches; return mapped data)
export const getMovieDetails = async (id) => {
  const data = await _get(`/movie/${id}`);
  return mapResults([data])[0]; // Mapped for consistency
};

export const getTVDetails = async (id) => {
  const data = await _get(`/tv/${id}`);
  return mapResults([data])[0]; // Mapped for consistency (TV/cartoons)
};