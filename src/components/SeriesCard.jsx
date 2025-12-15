import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getPosterUrl } from "../data/tmdbClient";
import { fetchDetailsAndCredits } from "../data/tmdbDetails";
import StatusTooltip from "./StatusTooltip";

export default function SeriesCard({ item }) {
  // State til detaljer om serien
  const [details, setDetails] = useState(null);
  // State til loading-status
  const [loading, setLoading] = useState(true);
  // til mobil
  const [showOverlay, setShowOverlay] = useState(false);

  // Grunddata for serien
  const title = item.name || item.original_name || "Ukendt serie";
  const mediaType = "tv";

  // Hent ekstra detaljer og credits
  useEffect(() => {
    async function load() {
      try {
        const fullDetails = await fetchDetailsAndCredits(item.id, mediaType);
        setDetails(fullDetails);
      } catch (err) {
        console.error("Kunne ikke hente detaljer for serie:", title, err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [item.id, mediaType, title]);

  // Første og sidste udgivelsesdato
  const firstAir = details?.first_air_date || item.first_air_date || null;
  const lastAir = details?.last_air_date || item.last_air_date || null;

  const startYear = firstAir ? firstAir.slice(0, 4) : null;
  const endYear = lastAir ? lastAir.slice(0, 4) : null;

  // Tjek om serien stadig er i produktion
  const inProduction =
    details?.in_production ||
    details?.status === "Returning Series" ||
    details?.status === "In Production";

  // Antal sæsoner
  const seasons =
    details?.number_of_seasons ?? item.number_of_seasons ?? null;

  const seasonLabel =
    seasons != null
      ? `${seasons} sæson${seasons === 1 ? "" : "er"}`
      : "Ukendt antal sæsoner";

  // Instruktør/creator og cast
  const director = details?.director || "Ukendt";
  const cast = details?.cast || [];

  // Tags, status og vurdering
  const genres = details?.genres || [];
  const vibes = item.vibes || [];
  const customStatus = item.status;
  const worthRating =
    item.worthRating ?? Math.round((item.vote_average || 0) * 10);

  // Afledt status fra API'en hvis der ikke er sat en custom status
  const derivedStatus =
    customStatus || (inProduction ? "ongoing" : "afsluttet");

  const statusLabel =
    derivedStatus === "uafsluttet"
      ? "Uafsluttet"
      : derivedStatus === "ongoing"
      ? "Kører stadig"
      : "Afsluttet";

  // Samlet år-linje til visning
  const yearLine = (() => {
    if (startYear && endYear && !inProduction) {
      return startYear === endYear
        ? startYear
        : `${startYear} - ${endYear}`;
    }
    if (startYear && inProduction) return `${startYear} - nu`;
    if (startYear) return startYear;
    return "Ukendt år";
  })();

  // Streaming-platforme
  const streamingRaw = item.streaming || [];
  const streaming = streamingRaw.map((p) =>
    typeof p === "string"
      ? { name: p, logoPath: null }
      : { name: p.name, logoPath: p.logoPath || null }
  );

  return (
<article className="card">
  <div className="poster">
    {/* Badges placeret inde i poster, men uden for link */}
    <span className="media-badge tv">Serie</span>

    <span className="status-badge">
      {statusLabel}
      <StatusTooltip status={derivedStatus} />
    </span>

      {/* Klikbart link + overlay */}
      <Link
        to={`/content/tv/${item.id}`}
        className="card-link"
        aria-label={`Se detaljer for serien ${title}, ${yearLine}`}
      >
        <img
          src={getPosterUrl(item.poster_path)}
          alt={`Plakat for serien ${title}`}
        />

        <div id={`overlay-${item.id}`} className={`hover-overlay ${showOverlay ? "active" : ""}`}>
          <div className="info-left">
            <p>
              {yearLine} • {seasonLabel}
            </p>

            <p>
              <span>Instruktør / Creator:</span>{" "}
              {loading ? "Henter..." : director}
            </p>

            <p>
              <span>Main Cast:</span>{" "}
              {loading ? "Henter..." : cast.length > 0 ? cast.join(", ") : "Ukendt"}
            </p>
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
        <div className="tags">
          {vibes.length === 0 ? (
            <span>Ingen vibes</span>
          ) : (
            vibes.map((vibe) => <span key={vibe}>{vibe}</span>)
          )}
        </div>

        {/* Streaming-platforme */}
            <div className="streaming-logos">
              {streaming.length > 0 && (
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
        </div>
      </article>
  );
}
