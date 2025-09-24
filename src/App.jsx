// src/App.jsx
import { useState, useEffect, useMemo, useRef } from "react";
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import MovieCard from "./components/MovieCard";
import MovieDetails from "./components/MovieDetails";
import {
  getTrendingMovies,
  getTrendingTV,
  getTrendingCartoons,
  searchMulti,
} from "./services/api.js";
import "./assets/styles/main.css";

export default function App() {
  // Section states
  const [section, setSection] = useState("movies");
  const [movies, setMovies] = useState([]);
  const [tv, setTv] = useState([]);
  const [cartoons, setCartoons] = useState([]);
  const [pageMovies, setPageMovies] = useState(1);
  const [pageTV, setPageTV] = useState(1);
  const [pageCartoons, setPageCartoons] = useState(1);
  const [totalMoviesPages, setTotalMoviesPages] = useState(Infinity);
  const [totalTVPages, setTotalTVPages] = useState(Infinity);
  const [totalCartoonsPages, setTotalCartoonsPages] = useState(Infinity);

  // Search states
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchPage, setSearchPage] = useState(1);
  const [totalSearchPages, setTotalSearchPages] = useState(Infinity);
  const [isSearchActive, setIsSearchActive] = useState(false);

  // Shared status
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // ref for scrolling after load more
  const endRef = useRef(null);

  // Unique merge helper (robust when media_type missing)
  const uniqueMerge = (prev, next, fallbackType) => {
    const keyOf = (x) => `${x.media_type || fallbackType || "unknown"}-${x.id}`;
    const map = new Map(prev.map((x) => [keyOf(x), x]));
    next.forEach((n) => map.set(keyOf(n), n));
    return Array.from(map.values());
  };

  // Initial load for sections (skip when search active)
  useEffect(() => {
    if (isSearchActive) return;
    (async () => {
      setLoading(true);
      try {
        const [m1, t1, c1] = await Promise.all([
          getTrendingMovies(1),
          getTrendingTV(1),
          getTrendingCartoons(1),
        ]);
        setMovies(m1.results || []);
        setTv(t1.results || []);
        setCartoons(c1.results || []);
        setTotalMoviesPages(m1.total_pages || Infinity);
        setTotalTVPages(t1.total_pages || Infinity);
        setTotalCartoonsPages(c1.total_pages || Infinity);
        setErr("");
      } catch (e) {
        setErr(e.message || "Failed to load");
      } finally {
        setLoading(false);
      }
    })();
  }, [isSearchActive]);

  // Search handler
  const handleSearch = async (query) => {
    if (!query.trim()) return;
    setErr("");
    setLoading(true);
    setIsSearchActive(true);
    setSearchPage(1);
    try {
      const data = await searchMulti(query, 1);
      setSearchResults(data.results || []);
      setTotalSearchPages(data.total_pages || Infinity);
      setSearchQuery(query);
    } catch (e) {
      setErr(e.message || "Search failed");
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Load more for search
  const loadMoreSearch = async () => {
    if (searchPage >= totalSearchPages || loading) return;
    setLoading(true);
    setErr("");
    try {
      const data = await searchMulti(searchQuery, searchPage + 1);
      setSearchResults((prev) =>
        uniqueMerge(prev, data.results || [], /* fallbackType */ "multi")
      );
      setSearchPage((p) => p + 1);
      setTotalSearchPages(data.total_pages || totalSearchPages);
    } catch (e) {
      setErr(e.message || "Failed to load more search results");
    } finally {
      setLoading(false);
      setTimeout(
        () =>
          endRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
        50
      );
    }
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setSearchPage(1);
    setTotalSearchPages(Infinity);
    setIsSearchActive(false);
    setErr("");
  };

  // Section nav handler
  const handleNav = (target) => (e) => {
    e.preventDefault(); // امنع تحريك الهاش دائمًا
    if (isSearchActive) return; // تجاهل أثناء البحث
    setSection(target);
    document
      .querySelector(".container")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Can load more for sections
  const canLoadMoreSection = useMemo(() => {
    if (section === "movies") return pageMovies < totalMoviesPages;
    if (section === "tv") return pageTV < totalTVPages;
    return pageCartoons < totalCartoonsPages;
  }, [
    section,
    pageMovies,
    pageTV,
    pageCartoons,
    totalMoviesPages,
    totalTVPages,
    totalCartoonsPages,
  ]);

  // Can load more for search
  const canLoadMoreSearch = useMemo(
    () => searchPage < totalSearchPages,
    [searchPage, totalSearchPages]
  );

  // Load more for sections
  const loadMoreSection = async () => {
    if (!canLoadMoreSection || loading || isSearchActive) return;
    setLoading(true);
    setErr("");
    try {
      if (section === "movies") {
        const nextPage = pageMovies + 1;
        const data = await getTrendingMovies(nextPage);
        setMovies((prev) => uniqueMerge(prev, data.results || [], "movie"));
        setPageMovies(nextPage);
        setTotalMoviesPages(data.total_pages || totalMoviesPages);
      } else if (section === "tv") {
        const nextPage = pageTV + 1;
        const data = await getTrendingTV(nextPage);
        setTv((prev) => uniqueMerge(prev, data.results || [], "tv"));
        setPageTV(nextPage);
        setTotalTVPages(data.total_pages || totalTVPages);
      } else if (section === "cartoons") {
        const nextPage = pageCartoons + 1;
        const data = await getTrendingCartoons(nextPage);
        setCartoons((prev) => uniqueMerge(prev, data.results || [], "cartoon"));
        setPageCartoons(nextPage);
        setTotalCartoonsPages(data.total_pages || totalCartoonsPages);
      }
    } catch (e) {
      setErr(e.message || "Failed to load more");
    } finally {
      setLoading(false);
      setTimeout(
        () =>
          endRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
        50
      );
    }
  };

  // Current list for sections
  const currentList = useMemo(() => {
    if (section === "tv") return tv;
    if (section === "cartoons") return cartoons;
    return movies;
  }, [section, movies, tv, cartoons]);

  // Unified load more
  const loadMore = () => {
    if (isSearchActive) {
      loadMoreSearch();
    } else {
      loadMoreSection();
    }
  };

  const canLoadMore = isSearchActive ? canLoadMoreSearch : canLoadMoreSection;

  return (
    <>
      {/* Top search bar */}
      <Navbar
        searchQuery={searchQuery}
        onSearchQueryChange={setSearchQuery}
        onSearchSubmit={handleSearch}
      />

      {/* Sticky navigation */}
      <nav className="nav">
        <div className="nav-inner">
          <div className="brand">🎬 Trendy</div>
          <div className="menu">
            {isSearchActive ? (
              <button className="clear-btn" onClick={handleClearSearch} style={{ marginLeft: "auto" }}>
                ← Back to Trending
              </button>
            ) : (
              <>
                <a
                  href="#movies"
                  aria-current={section === "movies" ? "page" : undefined}
                  className={section === "movies" ? "active" : ""}
                  onClick={handleNav("movies")}
                >
                  Movies
                </a>
                <a
                  href="#tv"
                  aria-current={section === "tv" ? "page" : undefined}
                  className={section === "tv" ? "active" : ""}
                  onClick={handleNav("tv")}
                >
                  TV Shows
                </a>
                <a
                  href="#cartoons"
                  aria-current={section === "cartoons" ? "page" : undefined}
                  className={section === "cartoons" ? "active" : ""}
                  onClick={handleNav("cartoons")}
                >
                  Cartoons
                </a>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Main container */}
      <div className="container">
        {err && (
          <div
            style={{
              background: "#2a1320",
              border: "1px solid #7c3aed55",
              color: "#fca5a5",
              padding: 12,
              borderRadius: 12,
              marginBottom: 12,
              whiteSpace: "pre-wrap",
            }}
          >
            {err}
          </div>
        )}

        {/* Header title */}
        {isSearchActive ? (
          <div className="section-header">
            <h1 className="section-title">Search Results for "{searchQuery}"</h1>
            <button className="clear-btn" onClick={handleClearSearch}>
              Clear
            </button>
          </div>
        ) : (
          <>
            {section === "movies" && <h1 className="section-title">Trending Movies</h1>}
            {section === "tv" && <h1 className="section-title">Trending TV Shows</h1>}
            {section === "cartoons" && <h1 className="section-title">Trending Cartoons</h1>}
          </>
        )}

        {/* Grid */}
        <div className="grid">
          {(isSearchActive ? searchResults : currentList).map((item) => (
            <MovieCard key={`${item.media_type || "unknown"}-${item.id}`} movie={item} />
          ))}
        </div>

        {/* Load more */}
        <div ref={endRef} className="load-more">
          <button className="btn" onClick={loadMore} disabled={loading || !canLoadMore}>
            {loading ? "Loading..." : canLoadMore ? "Load More" : "No more results"}
          </button>
        </div>
      </div>

      {/* Routes (single place) */}
      <Routes>
        <Route path="/details/:type/:id" element={<MovieDetails />} />
      </Routes>
    </>
  );
}
