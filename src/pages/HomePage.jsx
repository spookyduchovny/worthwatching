// src/pages/HomePage.jsx
import React, { useEffect, useState } from "react";
import { fetchSelectedContent } from "../data/tmdbClient";
import { attachCustomMeta, getAllStreamingServices } from "../data/customMeta";
import MovieCard from "../components/MovieCard";
import SeriesCard from "../components/SeriesCard";

export default function HomePage() {
  // State til data, loading og fejl
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // FILTER STATE
  const [filterType, setFilterType] = useState("all"); // "all" | "movie" | "tv"
  const [filterStatus, setFilterStatus] = useState(null); // null | "ongoing" | "afsluttet" | "uafsluttet"
  const [filterMinRating, setFilterMinRating] = useState(0); // 0-100 %
  const [filterMinYear, setFilterMinYear] = useState(1900); // årstal min
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [selectedVibes, setSelectedVibes] = useState([]);
  const [selectedStreaming, setSelectedStreaming] = useState([]); // ["Netflix", "Viaplay", ...]

  // Vis / skjul filtre
  const [showFilters, setShowFilters] = useState(true);
  const toggleFilters = () => setShowFilters(prev => !prev);
  
  // Hent film og serier ved load
  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const results = await fetchSelectedContent();
        const withMeta = results.map(attachCustomMeta);
        setItems(withMeta);
      } catch (err) {
        console.error(err);
        setError("Kunne ikke hente film/serier lige nu.");
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);
  

  // Udled alle genre & vibes der findes i de loaded items
  const allGenres = Array.from(
    new Set(items.flatMap((item) => (item.genres || []).map((g) => g.name)))
  ).sort();

  const allVibes = Array.from(
    new Set(items.flatMap((item) => item.vibes || []))
  ).sort();

  // Udled streamingtjenester (navne) ud fra data
  const streamingOptions = getAllStreamingServices(items);

  // Filter-logik
  const filteredItems = items.filter((item) => {
    const type = item.media_type === "tv" ? "tv" : "movie";

    // Type-filter
    if (filterType !== "all" && type !== filterType) {
      return false;
    }

    // Status-filter (single choice, men kan være null = ingen filter)
    const status = item.status || "afsluttet";
    if (filterStatus && status !== filterStatus) {
      return false;
    }

    // Rating-filter (worthRating er i procent)
    const rating =
      item.worthRating ?? Math.round((item.vote_average || 0) * 10);
    if (rating < filterMinRating) {
      return false;
    }

    // Årstal-filter (min år)
    const dateStr = item.release_date || item.first_air_date || "";
    const year = dateStr ? Number(dateStr.slice(0, 4)) : null;
    if (year && year < filterMinYear) {
      return false;
    }

    // Genre-filter
    if (selectedGenres.length > 0) {
      const itemGenres = (item.genres || []).map((g) => g.name);
      const hasMatch = itemGenres.some((g) => selectedGenres.includes(g));
      if (!hasMatch) return false;
    }

    // Vibes-filter
    if (selectedVibes.length > 0) {
      const itemVibes = item.vibes || [];
      const hasMatch = itemVibes.some((v) => selectedVibes.includes(v));
      if (!hasMatch) return false;
    }

    // Streaming-filter (mindst ét overlap mellem valgte og item.streaming.name)
    if (selectedStreaming.length > 0) {
      const itemStreamingNames = (item.streaming || []).map(
        (p) => p.name
      );
      const hasMatch = itemStreamingNames.some((name) =>
        selectedStreaming.includes(name)
      );
      if (!hasMatch) return false;
    }

    return true;
  });

  // Nulstil filtre
  const handleResetFilters = () => {
    setFilterType("all");
    setFilterStatus(null);
    setFilterMinRating(0);
    setFilterMinYear(1900);
    setSelectedGenres([]);
    setSelectedVibes([]);
    setSelectedStreaming([]);
  };

  const toggleStatus = (value) => {
    setFilterStatus((prev) => (prev === value ? null : value));
  };

  const toggleGenre = (genreName) => {
    setSelectedGenres((prev) =>
      prev.includes(genreName)
        ? prev.filter((g) => g !== genreName)
        : [...prev, genreName]
    );
  };

  const toggleVibe = (vibe) => {
    setSelectedVibes((prev) =>
      prev.includes(vibe)
        ? prev.filter((v) => v !== vibe)
        : [...prev, vibe]
    );
  };

  const toggleStreaming = (service) => {
    setSelectedStreaming((prev) =>
      prev.includes(service)
        ? prev.filter((s) => s !== service)
        : [...prev, service]
    );
  };

return (
  <>
    <main className="layout">
      <h1 className="sr-only">Hjem - Film og Serier</h1> {/* Skjult h1 for screen readers */}

      {/* SIDEBAR */}
      <aside className="sidebar" aria-label="Filtre">
        {showFilters && (
          <div className="filters">
            <h2>Filtre</h2>

            {/* TYPE */}
            <section className="facet-group" aria-labelledby="type-filter-label">
              <h3 id="type-filter-label">Type</h3>
              <label>
                <input
                  type="radio"
                  name="type-filter"
                  checked={filterType === "all"}
                  onChange={() => setFilterType("all")}
                />
                Alle
              </label>
              <label>
                <input
                  type="radio"
                  name="type-filter"
                  checked={filterType === "movie"}
                  onChange={() => setFilterType("movie")}
                />
                Film
              </label>
              <label>
                <input
                  type="radio"
                  name="type-filter"
                  checked={filterType === "tv"}
                  onChange={() => setFilterType("tv")}
                />
                TV-serier
              </label>
            </section>

            {/* RATING */}
            <section className="facet-group" aria-labelledby="rating-filter-label">
              <h3 id="rating-filter-label">Rating (min)</h3>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={filterMinRating}
                onChange={(e) => setFilterMinRating(Number(e.target.value))}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={filterMinRating}
                aria-label="Minimum rating"
              />
              <p>Mindst <strong>{filterMinRating}</strong>% værd at se</p>
            </section>

            {/* STATUS */}
            <section className="facet-group" aria-labelledby="status-filter-label">
              <h3 id="status-filter-label">Status</h3>
              {["ongoing", "afsluttet", "uafsluttet"].map((statusKey) => (
                <label key={statusKey}>
                  <input
                    type="checkbox"
                    checked={filterStatus === statusKey}
                    onChange={() => toggleStatus(statusKey)}
                    aria-checked={filterStatus === statusKey}
                  />
                  {statusKey.charAt(0).toUpperCase() + statusKey.slice(1)}
                </label>
              ))}
            </section>

            {/* ÅRSTAL */}
            <section className="facet-group" aria-labelledby="year-filter-label">
              <h3 id="year-filter-label">Årstal (fra)</h3>
              <input
                type="range"
                min="1900"
                max="2025"
                step="1"
                value={filterMinYear}
                onChange={(e) => setFilterMinYear(Number(e.target.value))}
                aria-valuemin={1900}
                aria-valuemax={2025}
                aria-valuenow={filterMinYear}
                aria-label="Minimum år"
              />
              <p>Vis kun titler fra <strong>{filterMinYear}</strong> og frem</p>
            </section>

            {/* GENRE */}
            <section className="facet-group" aria-labelledby="genre-filter-label">
              <h3 id="genre-filter-label">Genre</h3>
              <div className="chips">
                {allGenres.length === 0 && <span>Ingen genre-data</span>}
                {allGenres.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    className={selectedGenres.includes(genre) ? "active" : ""}
                    onClick={() => toggleGenre(genre)}
                    aria-pressed={selectedGenres.includes(genre)}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            </section>

            {/* VIBES */}
            <section className="facet-group" aria-labelledby="vibe-filter-label">
              <h3 id="vibe-filter-label">Vibes</h3>
              <div className="chips">
                {allVibes.length === 0 && <span>Ingen vibes sat</span>}
                {allVibes.map((vibe) => (
                  <button
                    key={vibe}
                    type="button"
                    className={selectedVibes.includes(vibe) ? "active" : ""}
                    onClick={() => toggleVibe(vibe)}
                    aria-pressed={selectedVibes.includes(vibe)}
                  >
                    {vibe}
                  </button>
                ))}
              </div>
            </section>

            {/* STREAMING */}
            <section className="facet-group" aria-labelledby="streaming-filter-label">
              <h3 id="streaming-filter-label">Streamingtjeneste</h3>
              <div className="chips-streaming">
                {streamingOptions.length === 0 && <span>Ingen streaming-data</span>}
                {streamingOptions.map((service) => {
                  const name = service.name;
                  const logoPath = service.logoPath;
                  const isActive = selectedStreaming.includes(name);

                  return (
                    <button
                      key={name}
                      type="button"
                      className={isActive ? "active" : ""}
                      onClick={() => toggleStreaming(name)}
                      aria-pressed={isActive}
                    >
                      {logoPath ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w45${logoPath}`}
                          alt={name}
                          className="streaming-logo"
                        />
                      ) : (
                        <span>{name}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="result-count">
              Viser {filteredItems.length} resultater
            </div>
            <button className="reset" onClick={handleResetFilters}>
              Nulstil filtre
            </button>
          </div>
        )}

        {/* Toggle-knap */}
        <button
          type="button"
          className="toggle-filters-btn"
          onClick={toggleFilters}
          aria-expanded={showFilters}
          aria-controls="filters"
        >
          <i className={`fa-solid ${showFilters ? "fa-angle-up" : "fa-angle-down"}`}></i>
          <span>{showFilters ? "Skjul filtre" : "Vis filtre"}</span>
        </button>
      </aside>

      {/* CONTENT GRID */}
      <section className="content">
        {loading && <p>Henter film og serier...</p>}
        {error && <p>{error}</p>}

        {!loading && !error && (
          <div className="grid">
            {filteredItems.map((item) => {
              const type =
                item.media_type === "tv"
                  ? "tv"
                  : item.media_type === "movie"
                  ? "movie"
                  : item.first_air_date
                  ? "tv"
                  : "movie";

              if (type === "tv") {
                return <SeriesCard key={`tv-${item.id}`} item={item} />;
              }

              return <MovieCard key={`movie-${item.id}`} item={item} />;
            })}
          </div>
        )}
      </section>
    </main>
  </>
);

}
