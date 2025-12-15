// Dine custom metadata (vibes, status, worthRating)
export const customMetaById = {
  157336: { vibes: ["Tankevækkende", "Nørdet"], status: "afsluttet" }, // Interstellar
  27205: { vibes: ["Tankevækkende", "Spænding"], status: "afsluttet" }, // Inception
  438631: { vibes: ["Eventyr", "Actionfyldt"], status: "afsluttet" }, // Dune 1
  693134: { vibes: ["Actionfyldt", "Mørk"], status: "afsluttet" }, // Dune 2
  155: { vibes: ["Mørk", "Spænding"], status: "afsluttet" }, // The Dark Knight
  603: { vibes: ["Nørdet", "Actionfyldt"], status: "afsluttet" }, // The Matrix
  329865: { vibes: ["Tankevækkende", "Tåreperser"], status: "afsluttet" }, // Arrival
  577922: { vibes: ["Nørdet", "Spænding"], status: "afsluttet" }, // Tenet
  102382: { vibes: ["Actionfyldt"], status: "uafsluttet" }, // The Amazing Spider-Man 2
  262504: { vibes: ["Spænding"], status: "uafsluttet" }, // Allegiant

  // SERIER
  1396: { vibes: ["Mørk", "Spænding"], status: "afsluttet" }, // Breaking Bad
  1399: { vibes: ["Eventyr", "Mørk"], status: "uafsluttet" }, // Game of Thrones
  66732: { vibes: ["Bingeværdig", "Nørdet"], status: "ongoing" }, // Stranger Things
  46648: { vibes: ["Mørk", "Spænding"], status: "ongoing" }, // True Detective
  76479: { vibes: ["Actionfyldt", "Bingeværdig"], status: "ongoing" }, // The Boys
  1437: { vibes: ["Eventyr", "Hyggeaften"], status: "uafsluttet" }, // Firefly
  69061: { vibes: ["Tåreperser", "Tankevækkende"], status: "uafsluttet" }, // The OA
  67744: { vibes: ["Mørk", "Spænding"], status: "uafsluttet" }, // Mindhunter
  4607: { vibes: ["Bingeværdig", "Eventyr"], status: "afsluttet" }, // Lost
  70523: { vibes: ["Mørk", "Nørdet"], status: "afsluttet" }, // Dark
};

// Alle vibes der kan stemmes på lige pt.
export const ALL_VIBES = [
  "Tankevækkende",
  "Nørdet",
  "Spænding",
  "Eventyr",
  "Actionfyldt",
  "Mørk",
  "Tåreperser",
  "Bingeværdig",
  "Hyggeaften",
  "Feel-good",
];

/**
 * Fletter TMDB-resultat og dine custom felter sammen.
 */
export function attachCustomMeta(item) {
  const meta = customMetaById[item.id] || {};

  return {
    ...item,

    vibes: meta.vibes || [],
    status: meta.status || "afsluttet",

    worthRating:
      meta.worthRating !== undefined
        ? meta.worthRating
        : Math.round((item.vote_average || 0) * 10),

    // Streaming: brug meta.streaming hvis du en dag vil override,
    // ellers tag det, der kommer fra TMDB (som er [{name, logoPath}])
    streaming: meta.streaming || item.streaming || [],
  };
}

/**
 * Finder alle unikke streamingtjenester på tværs af en liste af items.
 * Returnerer et array med objekter: { name, logoPath } sorteret alfabetisk.
 */
export function getAllStreamingServices(items) {
  const map = new Map(); // Brug Map til at sikre unikke tjenester baseret på navn

  items.forEach((item) => {
    const providers = item.streaming || []; // Hent streamingdata, eller tom liste hvis ingen

    providers.forEach((provider) => {
      if (!provider) return; // Spring over hvis provider er null/undefined

      // Håndter tilfælde hvor provider er en simpel string, fx "Netflix"
      if (typeof provider === "string") {
        const name = provider;
        if (!map.has(name)) {
          map.set(name, { name, logoPath: null }); // Ingen logo tilgængeligt
        }
        return; // Spring videre til næste provider
      }

      // Håndter provider som objekt med name og eventuelt logoPath
      const name = provider.name;
      if (!name) return; // Spring over hvis navnet mangler

      const logoPath = provider.logoPath || provider.logo_path || null;

      if (!map.has(name)) {
        // Tilføj ny streamingtjeneste
        map.set(name, { name, logoPath });
      } else {
        // Hvis tjenesten allerede findes, men vi nu har fundet et logo, opdater det
        const existing = map.get(name);
        if (!existing.logoPath && logoPath) {
          existing.logoPath = logoPath;
        }
      }
    });
  });

  // Konverterer map til array og sorter alfabetisk efter navn
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name)
  );
}