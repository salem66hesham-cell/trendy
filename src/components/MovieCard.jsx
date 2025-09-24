// src/components/MovieCard.jsx
import { Link } from "react-router-dom";

export default function MovieCard({ movie }) {
  // Safeguards
  if (!movie) return null;

  // Prefer mapped fields; fallback to raw TMDB fields
  const title =
    movie.title ||
    movie.name ||
    movie.original_title ||
    movie.original_name ||
    "Untitled";

  const year =
    movie.year ||
    (movie.release_date || movie.first_air_date || "").slice(0, 4) ||
    "—";

  const ratingValue = movie.rating ?? movie.vote_average;
  const rating =
    typeof ratingValue === "number" && !Number.isNaN(ratingValue)
      ? ratingValue.toFixed(1)
      : "—";

  const poster =
    movie.poster ||
    (movie.poster_path ? `https://image.tmdb.org/t/p/w342${movie.poster_path}` : null);

  const img = poster || "https://via.placeholder.com/342x513?text=No+Image";

  const overviewSnippet = movie.overview
    ? movie.overview.length > 120
      ? movie.overview.slice(0, 120) + "…"
      : movie.overview
    : null;

  // Auto-detect type; you can force "movie" if your list is movies only
  const type = movie.media_type || (movie.first_air_date ? "tv" : "movie");

  // Final details path (DYNAMIC)
  const detailsPath = `/details/${type}/${movie.id}`;

  // If you prefer a fixed /movies/:id route, replace the line above with:
  // const detailsPath = `/movies/${movie.id}`;

  // If no ID, render a disabled card
  if (!movie.id) {
    return (
      <article className="card" role="article" aria-label={`${title} card (no id)`}>
        <img src={img} alt={`${title} poster`} loading="lazy" />
        <div className="card-body">
          <h3 className="card-title" title={title}>{title}</h3>
          <div className="card-meta">
            <span className="year">{year}</span>
            <span className="rating-badge">⭐ {rating}</span>
          </div>
          {overviewSnippet && <p className="card-overview">{overviewSnippet}</p>}
          <div className="know-more-btn" style={{ opacity: 0.5, cursor: "not-allowed" }}>
            No Details Available
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="card" role="article" aria-label={`${title} card`}>
      {/* Poster area navigates to details */}
      <Link
        to={detailsPath}
        aria-label={`View details for ${title} (${year})`}
        title={`View details for ${title}`}
      >
        <img src={img} alt={`${title} poster`} loading="lazy" />
      </Link>

      <div className="card-body">
        {/* Title area also navigates to details */}
        <h3 className="card-title" title={title}>
          <Link to={detailsPath} aria-label={`Open ${title} details`} className="card-title-link">
            {title}
          </Link>
        </h3>

        <div className="card-meta">
          <span className="year">{year}</span>
          <span className="rating-badge" aria-label={`rating ${rating}`}>
            ★ {rating}
          </span>
        </div>

        {overviewSnippet && <p className="card-overview">{overviewSnippet}</p>}

        {/* Separate Link button (not nested inside another Link) */}
        <Link
          className="know-more-btn"
          to={detailsPath}
          aria-label={`Know more about ${title}`}
        >
          Know More
        </Link>
      </div>
    </article>
  );
}
