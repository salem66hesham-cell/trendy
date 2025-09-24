import { useEffect, useState, useMemo } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getDetails, getCredits, getVideos, getSimilar } from "../services/api.js";

export default function MovieDetails() {
  const { type, id } = useParams(); // 'movie' | 'tv'
  const navigate = useNavigate();

  const [details, setDetails] = useState(null);
  const [cast, setCast] = useState([]);
  const [videos, setVideos] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const poster = details?.poster_path
    ? `https://image.tmdb.org/t/p/w500${details.poster_path}`
    : null;

  const title = details?.title || details?.name || "";
  const year = (details?.release_date || details?.first_air_date || "").slice(0, 4) || "—";
  const rating =
    typeof details?.vote_average === "number" ? details.vote_average.toFixed(1) : "—";
  const genres = useMemo(
    () => (details?.genres ? details.genres.map((g) => g.name).join(" • ") : ""),
    [details]
  );

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");

    (async () => {
      if (!type || !id) {
        setError("Invalid route parameters.");
        if (alive) setLoading(false);
        return;
      }

      try {
        const [d, c, v, s] = await Promise.all([
          getDetails(type, id),
          getCredits(type, id),
          getVideos(type, id),
          getSimilar(type, id),
        ]);
        if (!alive) return;
        setDetails(d);
        setCast(c.cast?.slice(0, 10) || []);
        setVideos(v.results || []);
        setSimilar(s.results?.slice(0, 12) || []);
      } catch (e) {
        if (!alive) return;
        setError(e.message || "Failed to load details.");
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [type, id]);

  if (loading) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "40px" }}>
        <div className="loading">Loading details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "40px", color: "#fca5a5" }}>
        <h2>Error: {error}</h2>
        <button className="btn" onClick={() => navigate(-1)} style={{ marginTop: 16 }}>
          ← Back to Trending
        </button>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "40px", color: "#fca5a5" }}>
        <h2>Not found.</h2>
        <button className="btn" onClick={() => navigate(-1)} style={{ marginTop: 16 }}>
          ← Back to Trending
        </button>
      </div>
    );
  }

  const trailer = videos.find((v) => v.site === "YouTube" && v.type === "Trailer");

  return (
    <div className="container">
      <button className="btn" onClick={() => navigate(-1)} style={{ marginBottom: 16 }}>
        ⬅ Back
      </button>

      <div className="hero">
        <div className="hero-poster">
          {poster ? (
            <img src={poster} alt={`${title} poster`} />
          ) : (
            <div className="no-poster">No Poster</div>
          )}
        </div>

        <div className="hero-content">
          <h1 className="section-title">{title} ({year})</h1>
          <div className="card-meta">
            {genres ? `${genres}` : ""} • ⭐ {rating}
          </div>
          <p className="overview">{details.overview || "No overview available."}</p>

          {trailer && (
            <div className="trailer-container">
              <h3 className="section-title" style={{ fontSize: 18, marginBottom: 12 }}>Trailer</h3>
              <div className="video-wrapper">
                <iframe
                  src={`https://www.youtube.com/embed/${trailer.key}`}
                  title={`${title} Trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {cast.length > 0 && (
        <>
          <h2 className="section-title">Top Cast</h2>
          <div className="cast-grid">
            {cast.map((p) => {
              const avatar = p.profile_path
                ? `https://image.tmdb.org/t/p/w185${p.profile_path}`
                : "https://via.placeholder.com/185x278?text=No+Photo";
              return (
                <div key={p.cast_id || p.credit_id} className="cast-item">
                  <img src={avatar} alt={p.name} title={p.character || "Cast member"} />
                  <div className="cast-info">
                    <div className="card-title">{p.name}</div>
                    <div className="card-meta">{p.character || "—"}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {similar.length > 0 && (
        <>
          <h2 className="section-title">Similar</h2>
          <div className="grid">
            {similar.map((m) => (
              <MovieCardInline key={`${m.id}-${m.media_type || type}`} item={m} typeDefault={type} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

/* Inline simplified card for "Similar" section */
function MovieCardInline({ item, typeDefault }) {
  const type = item.media_type || typeDefault || (item.first_air_date ? "tv" : "movie");
  const poster = item.poster_path
    ? `https://image.tmdb.org/t/p/w342${item.poster_path}`
    : null;
  const img = poster || "https://via.placeholder.com/342x513?text=No+Image";
  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "").slice(0, 4) || "—";
  const rating = typeof item.vote_average === "number" ? item.vote_average.toFixed(1) : "—";

  return (
    <Link to={`/details/${type}/${item.id}`} className="card" title={`View details for ${title}`}>
      <img src={img} alt={`${title} poster`} />
      <div className="card-body">
        <div className="card-title">{title}</div>
        <div className="card-meta">
          <span className="year">{year}</span>
          <span className="rating-badge">⭐ {rating}</span>
        </div>
      </div>
    </Link>
  );
}