const TMDB_BASE_URL = "https://api.themoviedb.org/3";

const READ_TOKEN = import.meta.env.VITE_TMDB_READ_TOKEN;

// Headers til TMDB API-anmodninger
const HEADERS = {
  Authorization: `Bearer ${READ_TOKEN}`,
  "Content-Type": "application/json;charset=utf-8",
};

// Liste over udvalgte items (film og serier) med TMDB id og type
const SELECTED_ITEMS = [
  // FILM
  { id: 157336, mediaType: "movie" }, // Interstellar
  { id: 27205, mediaType: "movie" }, // Inception
  { id: 438631, mediaType: "movie" }, // Dune 1
  { id: 693134, mediaType: "movie" }, // Dune 2
  { id: 155, mediaType: "movie" }, // The Dark Knight
  { id: 603, mediaType: "movie" }, // The Matrix
  { id: 329865, mediaType: "movie" }, // Arrival
  { id: 577922, mediaType: "movie" }, // Tenet
  { id: 102382, mediaType: "movie" }, // The Amazing Spider-Man 2
  { id: 262504, mediaType: "movie" }, // Allegiant

  // SERIER
  { id: 1396, mediaType: "tv" }, // Breaking Bad
  { id: 1399, mediaType: "tv" }, // Game of Thrones
  { id: 66732, mediaType: "tv" }, // Stranger Things
  { id: 46648, mediaType: "tv" }, // True Detective
  { id: 76479, mediaType: "tv" }, // The Boys
  { id: 1437, mediaType: "tv" }, // Firefly
  { id: 69061, mediaType: "tv" }, // The OA
  { id: 67744, mediaType: "tv" }, // Mindhunter
  { id: 4607, mediaType: "tv" }, // Lost
  { id: 70523, mediaType: "tv" }, // Dark
];

/**
 * Henter detaljer og streamingtjenester for de udvalgte items fra TMDB.
 * Returnerer array af objekter med TMDB-data + media_type + streaming.
 */
export async function fetchSelectedContent() {
  if (!READ_TOKEN) {
    console.error(
      "⚠️ VITE_TMDB_READ_TOKEN er ikke sat. Tjek din .env i projektroden."
    );
    return [];
  }

  try {
    const requests = SELECTED_ITEMS.map(async ({ id, mediaType }) => {
      const detailsUrl = `${TMDB_BASE_URL}/${mediaType}/${id}?language=en-US`;
      const providersUrl = `${TMDB_BASE_URL}/${mediaType}/${id}/watch/providers`;

      const [detailsRes, providersRes] = await Promise.all([
        // URLs til detaljer og streamingproviders
        fetch(detailsUrl, { headers: HEADERS }),
        fetch(providersUrl, { headers: HEADERS }),
      ]);

      if (!detailsRes.ok) {
        const text = await detailsRes.text();
        console.error(
          `❌ TMDB details error for ${mediaType} ${id}:`,
          detailsRes.status,
          detailsRes.statusText,
          text
        );
        throw new Error(`TMDB details error ${detailsRes.status}`);
      }

      const details = await detailsRes.json();

      let streaming = [];

      if (providersRes.ok) {
        const providersData = await providersRes.json();
        const dk = providersData.results?.DK; // Streamingdata for Danmark

        // KUN flatrate (streaming-abonnementer og ikke købe/lejefilm)
        const flatrate = dk?.flatrate || [];

        // Lav { name, logoPath } objekter
        const rawProviders = flatrate
          .filter((p) => p.provider_name && p.logo_path)
          .map((p) => ({
            name: p.provider_name,
            logoPath: p.logo_path,
          }));

        // Fjern dubletter per navn
        const map = new Map();
        rawProviders.forEach((p) => {
          if (!map.has(p.name)) {
            map.set(p.name, p);
          }
        });

        streaming = Array.from(map.values());
      }

      console.log("STREAMING PROVIDERS:", mediaType, id, streaming);
      
      // Returner TMDB-data med media_type og streaming
      return {
        ...details,
        media_type: mediaType,
        streaming, // [{ name, logoPath }, ...]
      };
    });

    const all = await Promise.all(requests);
    return all;
  } catch (err) {
    console.error("💥 fetchSelectedContent FEJLEDE:", err);
    return [];
  }
}

/**
 * Returnerer fuld URL til poster.
 * Hvis path mangler, returner standardposter.
 */
export function getPosterUrl(path) {
  if (!path) return "/img/interstellar.jpg";
  return `https://image.tmdb.org/t/p/w500${path}`;
}

/**
 * Søg TMDB på film og serier.
 * Fjerner personer fra resultaterne.
 */
export async function searchTMDB(query) {
  if (!query) return [];

  const url = `${TMDB_BASE_URL}/search/multi?query=${encodeURIComponent(
    query
  )}&language=en-US&page=1&include_adult=false`;

  const res = await fetch(url, { headers: HEADERS });

  if (!res.ok) {
    console.error("TMDB search fejlede:", res.status);
    return [];
  }

  const data = await res.json();

  return (data.results || []).filter(
    (item) => item.media_type === "movie" || item.media_type === "tv"
  );
}