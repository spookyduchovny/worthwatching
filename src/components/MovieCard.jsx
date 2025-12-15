import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPosterUrl } from "../data/tmdbClient";
import { fetchDetailsAndCredits } from "../data/tmdbDetails";
import StatusTooltip from "./StatusTooltip";

export default function MovieCard({ item }) {
    // State til detaljer om filmen
  const [details, setDetails] = useState(null);
    // State til loading-status
  const [loading, setLoading] = useState(true);
  const [showOverlay, setShowOverlay] = useState(false); // til mobil

  const title = item.title || item.name || "Ukendt titel";
  const year = (item.release_date || item.first_air_date || "").slice(0, 4);
  const mediaType = item.media_type || "movie";

  // Hent ekstra detaljer og credits
  useEffect(() => {
    async function load() {
      try {
        const fullDetails = await fetchDetailsAndCredits(item.id, mediaType);
        setDetails(fullDetails);
      } catch (err) {
        console.error("Kunne ikke hente detaljer for", title, err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [item.id, mediaType, title]);

  // Info om filmen 
  const director = details?.director || "Ukendt";
  const cast = details?.cast || [];
  const runtime =
    details?.runtime ||
    (details?.episode_run_time?.[0]
      ? `${details.episode_run_time[0]} min`
      : "Ukendt spilletid");

  const genres = details?.genres || [];
  const vibes = item.vibes || [];
  const status = item.status || "afsluttet";
  const worthRating =
    item.worthRating ?? Math.round((item.vote_average || 0) * 10);

  const statusLabel =
    status === "uafsluttet"
      ? "Uafsluttet"
      : status === "ongoing"
      ? "Kører stadig"
      : "Afsluttet";

  const streamingRaw = item.streaming || [];
  const streaming = streamingRaw.map((p) =>
    typeof p === "string"
      ? { name: p, logoPath: null }
      : { name: p.name, logoPath: p.logoPath || null }
  );

  return (
<article className="card">
  {/* Klikbar poster + overlay */}
  <div className="poster">
    <span className={`media-badge ${item.media_type}`}>
      {item.media_type === "movie" ? "Film" : "Serie"}
    </span>

    <span className="status-badge">
      {statusLabel}
      <StatusTooltip status={status} />
    </span>
    
    {/* Klikbart link + overlay */}
    <Link
      to={`/content/${mediaType}/${item.id}`}
      className="card-link"
      aria-label={`Se detaljer for ${title}, ${year || "ukendt år"}`}
    >
      <img src={getPosterUrl(item.poster_path)} alt={`Plakat for ${title}`} />

      <div
        id={`overlay-${item.id}`} // id til aria-controls
        className={`hover-overlay ${showOverlay ? "active" : ""}`}
      >
        <div className="info-left">
          <p className="meta">
            <span>{year || "Ukendt år"} • {runtime} minutter</span>
          </p>
          <p><span>Instruktør:</span> {loading ? "Henter..." : director}</p>
          <p><span>Main Cast:</span> {loading ? "Henter..." : cast.length ? cast.join(", ") : "Ukendt"}</p>
        </div>
      </div>
    </Link>
  </div>

  {/* Vis mere info-knap kun på mobil */}
  <button
    className="show-overlay-btn"
    onClick={() => setShowOverlay(!showOverlay)}
    aria-expanded={showOverlay} // fortæller skærmlæsere om tilstanden
    aria-controls={`overlay-${item.id}`} // refererer til overlay
  >
    {showOverlay ? "Skjul info" : "Vis mere info"}
  </button>

      {/* Titel */}
      <h3>{title}</h3>

      {/* Genre */}
      {genres.length > 0 && (
        <div className="tags genres">
          {genres.slice(0, 1).map((genre) => (
            <span key={genre.id}>{genre.name}</span>
          ))}
        </div>
      )}

      {/* Vurdering */}
      <div className="card-meta">
        <div className="rating-box">
          ★ {worthRating}% værd at se
        </div>
      </div>

      {/* Vibes / tags */}
      <div className="tags vibes">
        {vibes.length === 0 ? (
          <span>Ingen vibes</span>
        ) : (
          vibes.map((vibe) => <span key={vibe}>{vibe}</span>)
        )}
      </div>

      {/* Streaming-platforme */}
      {streaming.length === 0 ? (
        <div className="streaming-box">
          <span className="label">Tilgængelig på</span>
          <span>Ingen streaming-data</span>
        </div>
      ) : (
        <div className="streaming-box">
          <span className="label">Tilgængelig på</span>
          <div className="logos">
            {streaming.map((provider) => {
              const logoUrl = provider.logoPath
                ? `https://image.tmdb.org/t/p/w45${provider.logoPath}`
                : null;

              return logoUrl ? (
                <img
                  key={provider.name}
                  src={logoUrl}
                  alt={provider.name}
                  title={provider.name}
                />
              ) : (
                <span key={provider.name}>{provider.name}</span>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
}
