import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchTMDB } from "../data/tmdbClient";
import MovieCard from "../components/MovieCard";
import SeriesCard from "../components/SeriesCard";

function SearchElement() {
  // Hent søgeparameter fra URL
  const [params] = useSearchParams();
  const query = params.get("q");

  // State til resultater og loading-status
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  // Hent resultater når query ændres
  useEffect(() => {
    if (!query) return;

    setLoading(true);

    searchTMDB(query)
      .then((data) => {
        setResults(data); // gem resultater
        setLoading(false);
      })
      .catch((err) => {
        console.error("Search fejl:", err);
        setLoading(false);
      });
  }, [query]);

  // Viser denne besked hvis ingen query er angivet
  if (!query)
    return (
      <main className="search-page">
        <p>Skriv noget i søgefeltet</p>
      </main>
    );

  return (
    <main
      className="search-page"
      aria-live="polite"
      aria-busy={loading}
    >
      {/* Overskrift med søgeterm */}
      <h1>Resultater for “{query}”</h1>

      {/* Loading-indikator */}
      {loading && <p>Søger...</p>}

      {/* Ingen resultater */}
      {!loading && results.length === 0 && (
        <p>Ingen resultater fundet</p>
      )}

      {/* Vis resultater */}
      {!loading && results.length > 0 && (
        <ul className="search-grid" role="list">
          {results.map((item) => {
            if (item.media_type === "movie") {
              return (
                <li key={item.id}>
                  <MovieCard item={item} />
                </li>
              );
            }

            if (item.media_type === "tv") {
              return (
                <li key={item.id}>
                  <SeriesCard item={item} />
                </li>
              );
            }

            return null; // andre typer ignoreres
          })}
        </ul>
      )}
    </main>
  );
}

export default SearchElement;
