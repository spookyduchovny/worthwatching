// src/pages/ContentPage.jsx
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchDetailsAndCredits } from "../data/tmdbDetails";
import { getPosterUrl } from "../data/tmdbClient";
import { attachCustomMeta } from "../data/customMeta";
import StatusTooltip from "../components/StatusTooltip";
import MovieCard from "../components/MovieCard";
import SeriesCard from "../components/SeriesCard";
import StarRating from "../components/StarRating";
import VibesInput from "../components/VibesInput";

export default function ContentPage() {
  // Hent id og type fra URL
  const { id, type } = useParams(); // type = "movie" | "tv"

  // State til indhold og loading-status
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  // Hent detaljer, credits og custom metadata
  useEffect(() => {
    async function load() {
      try {
        const data = await fetchDetailsAndCredits(id, type);
        const merged = attachCustomMeta(data);
        setItem(merged);
      } catch (err) {
        console.error("Fejl ved hentning af content:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id, type]);

  // Loading og fejltilstande
  if (loading) return <p>Henter indhold...</p>;
  if (!item) return <p>Kunne ikke finde indhold.</p>;

  // Oversat status til visning
  const status =
    item.status === "ongoing"
      ? "I gang"
      : item.status === "uafsluttet"
      ? "Uafsluttet"
      : "Afsluttet";

  // Find nyeste officielle trailer fra YouTube
  const trailerKey =
    item.videos?.results
      ?.filter(
        (v) =>
          v.site === "YouTube" &&
          v.type === "Trailer" &&
          (v.official === true ||
            v.name.toLowerCase().includes("official"))
      )
      ?.sort((a, b) =>
        b.published_at.localeCompare(a.published_at)
      )
      ?.at(0)?.key || null;

  // Streaming-tjenester
  const streaming = item.streaming || [];

  return (
    <main
      className="film-detail"
      aria-label={`${item.title || item.name} detaljer`}
    >
      <div className="top-media">
        <div className="title-rating">
          {/* Titel */}
          <h1>{item.title || item.name}</h1>

          {/* Officiel / beregnet rating */}
          <p className="rating">
            ★ {item.worthRating}% værd at se
          </p>

          {/* Brugerens egen rating */}
          <StarRating
            initialRating={Math.round(item.vote_average / 2)}
            aria-label="Din vurdering af indholdet"
          />
        </div>

        {/* Poster */}
        <div className="poster">
          <img
            src={getPosterUrl(item.poster_path)}
            alt={`Poster for ${item.title || item.name}`}
          />
        </div>

        {/* Basisinformation */}
        <div className="info">
          <p>
            <strong>Instruktør:</strong>{" "}
            {item.director || "Ukendt"}
          </p>

          <p>
            <strong>Main Cast:</strong>{" "}
            {item.cast?.length
              ? item.cast.join(", ")
              : "Ukendt"}
          </p>

          <p>
            <strong>Genre:</strong>{" "}
            {(item.genres || []).map((g) => g.name).join(", ")}
          </p>

          {/* Vibes input */}
          <VibesInput
            allowedVibes={item.vibes || []}
            aria-label="Vælg vibes for indholdet"
          />

          {/* Status */}
          <p>
            <strong>Status:</strong> {status}{" "}
            <StatusTooltip status={item.status} />
          </p>

          {/* Streaming-tjenester */}
          <div className="streaming">
            <p>
              <strong>Streaming-tjenester:</strong>
            </p>
            <div className="chips" role="list">
              {streaming.length === 0 && <span>Ingen data</span>}
              {streaming.map((p) => (
                <img
                  key={p.name}
                  src={`https://image.tmdb.org/t/p/w45${p.logoPath}`}
                  alt={p.name}
                  role="listitem"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Trailer */}
        {trailerKey && (
          <div className="trailer">
            <iframe
              src={`https://www.youtube.com/embed/${trailerKey}`}
              title={`Trailer for ${item.title || item.name}`}
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        )}
      </div>

      {/* Beskrivelse og anmeldelser */}
      <div className="desc-reviews-container">
        <div className="description">
          <h2>Beskrivelse</h2>
          <p>
            {item.overview || "Ingen beskrivelse tilgængelig."}
          </p>
        </div>

        <div className="reviews">
          <h2>Brugeranmeldelser</h2>

          {item.reviews.length === 0 && (
            <p>Ingen anmeldelser fundet.</p>
          )}

          {item.reviews.slice(0, 2).map((review) => {
            const shortText =
              review.content.length > 300
                ? review.content.slice(0, 600) + "..."
                : review.content;

            return (
              <div key={review.id} className="review-box">
                <h3>{review.author}</h3>
                <p>{shortText}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Relateret indhold */}
      <div className="related">
        <h2>Relaterede titler</h2>

        {!item.recommendations?.results?.length && (
          <p>Ingen relaterede titler fundet.</p>
        )}

        <div className="related-grid">
          {item.recommendations?.results
            ?.slice(0, 8)
            .map((rec) => {
              const type =
                rec.media_type ||
                (item.title ? "movie" : "tv");

              return type === "movie" ? (
                <MovieCard key={rec.id} item={rec} />
              ) : (
                <SeriesCard key={rec.id} item={rec} />
              );
            })}
        </div>
      </div>
    </main>
  );
}
