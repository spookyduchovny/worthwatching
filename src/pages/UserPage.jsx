// src/pages/UserPage.jsx
import React, { useEffect, useState } from "react";
import { fetchSelectedContent } from "../data/tmdbClient";
import { attachCustomMeta } from "../data/customMeta";
import MovieCard from "../components/MovieCard";
import SeriesCard from "../components/SeriesCard";

// Midlertidige, hardcoded lister som eksempel på brugerdata
// ID’erne matcher titler hentet fra TMDB
const FAVORITE_IDS = [157336, 27205]; // Interstellar, Inception
const WORTH_TO_WATCH_IDS = [70523, 577922]; // Dark, Tenet

export default function UserPage() {
  // State til alt indhold samt loading-status
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Hent indhold én gang når siden loader
  useEffect(() => {
    async function load() {
      try {
        const results = await fetchSelectedContent();
        // Tilføj custom metadata som vibes, status og streaming
        const withMeta = results.map(attachCustomMeta);
        setItems(withMeta);
      } catch (err) {
        console.error("Kunne ikke hente indhold til UserPage", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, []);

  // Filtrer indhold baseret på brugerens favorit- og watch-lister
  const favorites = items.filter((item) => FAVORITE_IDS.includes(item.id));
  const worthToWatch = items.filter((item) =>
    WORTH_TO_WATCH_IDS.includes(item.id)
  );

  // Bestem om der skal vises MovieCard eller SeriesCard
  // Samme logik som bruges på HomePage
  const renderCard = (item) => {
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
  };

  return (
    <main className="user-main" aria-label="Brugerprofil og brugerindhold">
      {/* Sidebar med brugerinfo, lister og statistik */}
      <aside className="user-sidebar">
        <div className="profile">
          <img
            src="./img/profile.jpg"
            className="profile-pic"
            alt="Brugerens profilbillede"
          />
          <h2>Hej, Bruger!</h2>
        </div>

        {/* Hurtigt overblik over brugerens data */}
        <div className="user-menu">
          <p>
            <strong>Yndlingsfilm:</strong> Interstellar
          </p>
          <p>
            <strong>Watchliste:</strong> 12 film
          </p>
          <p>
            <strong>Worth to Watch List:</strong> 8 film
          </p>
        </div>

        {/* Brugerens egne (custom) lister */}
        <div className="user-section">
          <div className="user-section-header">
            <h3>Dine Lister</h3>
            <button
              className="add-list-btn"
              aria-label="Opret ny liste"
            >
              + Ny Liste
            </button>
          </div>

          <div className="custom-lists">
            <div className="list-card">
              <h4>Hygge-aften-film</h4>
              <p>12 titler</p>
            </div>

            <div className="list-card">
              <h4>Uhyggelige film til oktober</h4>
              <p>8 titler</p>
            </div>
          </div>
        </div>

        {/* Simpelt statistik-overblik */}
        <div className="user-stats">
          <h3>Dine Statistikker</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <h4>Timer set i alt</h4>
              <p className="stat-number">128 timer</p>
            </div>

            <div className="stat-card">
              <h4>Mest sete vibes</h4>
              <p className="stat-number">Tåreperser</p>
            </div>

            <div className="stat-card">
              <h4>Mest sete genre</h4>
              <p className="stat-number">Sci-Fi</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Hovedindhold med brugerens fremgang og lister */}
      <section className="user-content">
        <div className="progress-section">
          <h3>Din Fremgang</h3>
          <div className="progress-list">
            <p>
              Du mangler <strong>2 episoder</strong> i "Dark"
            </p>
            <p>
              Du har <strong>7 film</strong> i watchlisten du ikke er startet på
            </p>
          </div>
        </div>

        {/* Favoritter */}
        <div className="user-section">
          <h3>Favorit Film</h3>
          <div className="user-grid">
            {loading && <p>Henter dine favoritter...</p>}
            {!loading && favorites.length === 0 && (
              <p>Du har ingen favoritter endnu.</p>
            )}
            {!loading && favorites.map((item) => renderCard(item))}
          </div>
        </div>

        {/* Worth to Watch-liste */}
        <div className="user-section">
          <div className="user-section-header">
            <h3>Worth to Watch Liste</h3>
            <div className="add-user-container">
              <button
                className="add-user-btn"
                aria-label="Tilføj bruger til listen"
              >
                Tilføj bruger
              </button>
              <span className="info-tooltip" role="tooltip">
                <i className="fas fa-info-circle" aria-hidden="true"></i>
                <span className="tooltip-text">
                  Tilføj en bruger til watchlisten.
                </span>
              </span>
            </div>
          </div>

          <div className="user-grid">
            {loading && <p>Henter din liste...</p>}
            {!loading && worthToWatch.length === 0 && (
              <p>Ingen "worth to watch"-titler endnu.</p>
            )}
            {!loading && worthToWatch.map((item) => renderCard(item))}
          </div>
        </div>
      </section>
    </main>
  );
}
