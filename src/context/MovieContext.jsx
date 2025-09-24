import { createContext, useContext, useEffect, useMemo, useState } from "react";

const MovieContext = createContext(null);

export function MovieProvider({ children }) {
  // UI section state (for your navbar if you use it elsewhere)
  const [section, setSection] = useState("movies");

  // Favorites (persisted)
  const [favorites, setFavorites] = useState(() => {
    try {
      const raw = localStorage.getItem("trendy:favorites");
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("trendy:favorites", JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  const toggleFavorite = (item) => {
    setFavorites((prev) => {
      const exists = prev.some((x) => x.media_type === (item.media_type || (item.first_air_date ? "tv" : "movie")) && x.id === item.id);
      if (exists) {
        return prev.filter(
          (x) => !(x.media_type === (item.media_type || (item.first_air_date ? "tv" : "movie")) && x.id === item.id)
        );
      }
      const media_type = item.media_type || (item.first_air_date ? "tv" : "movie");
      return [...prev, { ...item, media_type }];
    });
  };

  const isFavorite = (item) => {
    const media_type = item.media_type || (item.first_air_date ? "tv" : "movie");
    return favorites.some((x) => x.media_type === media_type && x.id === item.id);
  };

  const value = useMemo(
    () => ({
      section,
      setSection,
      favorites,
      toggleFavorite,
      isFavorite,
    }),
    [section, favorites]
  );

  return <MovieContext.Provider value={value}>{children}</MovieContext.Provider>;
}

export function useMovieContext() {
  const ctx = useContext(MovieContext);
  if (!ctx) throw new Error("useMovieContext must be used within MovieProvider");
  return ctx;
}
