const TMDB_BASE_URL = "https://api.themoviedb.org/3";

/**
 * Henter detaljer, credits, streaming og reviews for en film eller serie fra TMDB.
 *
 * @param {number} id - TMDB-id for item
 * @param {"movie"|"tv"} mediaType - Type af content
 * @returns {object} - Samlet objekt med detaljer, director, top cast, streaming og reviews
 */
export async function fetchDetailsAndCredits(id, mediaType) {
  const type = mediaType === "tv" ? "tv" : "movie";

  // URL'er til de forskellige TMDB-endpoints
  const detailsUrl = `${TMDB_BASE_URL}/${type}/${id}?language=en-US&append_to_response=videos,recommendations`;
  const creditsUrl = `${TMDB_BASE_URL}/${type}/${id}/credits?language=en-US`;
  const providersUrl = `${TMDB_BASE_URL}/${type}/${id}/watch/providers`;
  const reviewsUrl = `${TMDB_BASE_URL}/${type}/${id}/reviews?language=en-US`;

  const headers = {
    Authorization: `Bearer ${import.meta.env.VITE_TMDB_READ_TOKEN}`,
    "Content-Type": "application/json;charset=utf-8",
  };

  // Hent alle data parallelt for performance
  const [detailsRes, creditsRes, providersRes, reviewsRes] = await Promise.all([
    fetch(detailsUrl, { headers }),
    fetch(creditsUrl, { headers }),
    fetch(providersUrl, { headers }),
    fetch(reviewsUrl, { headers }),
  ]);

  if (!detailsRes.ok || !creditsRes.ok || !providersRes.ok || !reviewsRes.ok) {
    throw new Error("Fejl ved hentning af detaljer, credits, providers eller reviews");
  }

  const details = await detailsRes.json();
  const credits = await creditsRes.json();
  const providers = await providersRes.json();
  const reviews = (await reviewsRes.json()).results || [];

  // Find instruktør:
  // For film: crew med job "Director"
  // For serier: created_by fra detaljer
  const director =
    credits.crew?.find((p) => p.job === "Director")?.name ||
    details.created_by?.[0]?.name ||
    null;

  // Top 2 skuespillere
  const cast = credits.cast?.slice(0, 2).map((c) => c.name) || [];

  // Streaming-tjenester (DK, flatrate = abonnement)
  const dkProviders = providers.results?.DK?.flatrate || [];
  const streaming = dkProviders.map((p) => ({
    name: p.provider_name,
    logoPath: p.logo_path,
  }));

  // Returnér samlet objekt med alle relevante felter
  return {
    ...details,
    director,
    cast,
    streaming,
    reviews,
  };
}
