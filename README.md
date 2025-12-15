# WorthWatching

Dette projekt er en lille web‑app bygget i React som viser film og serier ved hjælp af The Movie Database (TMDB) API.

I README'en finder du:

* hvad projektet kan
* hvordan du starter det
* hvordan du indsætter din API‑nøgle
* hvordan du tilføjer film og serier
* hvordan projektets filer hænger sammen

---

## Hvad kan appen?

I WorthWatching kan du:

* Søge efter film og serier
* Se information om film og TV‑serier (titel, billede, rating m.m.)
* Give stjerner (rating)
* Se udvalgte anbefalinger (forudvalgte film/serier)
* Have en bruger‑side
* Filtrere indhold efter "vibes" / stemning

Alt data kommer fra **TMDB (The Movie Database)**.

---

## Teknologier brugt

* **React** (frontend)
* **Vite** (hurtig udviklingsserver)
* **JavaScript (JSX)**
* **SCSS/CSS** til styling
* **TMDB API** til film‑data

---

## Før du starter (krav)

Du skal have installeret:

* **Node.js** ([https://nodejs.org](https://nodejs.org))

  * vælg LTS‑versionen

Når Node er installeret, kan du bruge kommandoen `npm`.

---

## Sådan starter du projektet

1. Åbn mappen med projektet
2. Åbn en terminal i mappen
3. Kør disse kommandoer:

```bash
npm install
npm run dev
```

4. Åbn din browser og gå til:

```
http://localhost:5173
```

---

## VIGTIGT: TMDB API (sådan virker det)

For at appen virker, skal du have en **TMDB API‑nøgle**.

### 1. Opret en TMDB konto

* Gå til: [https://www.themoviedb.org]
* Opret en gratis konto

### 2. Opret en API‑nøgle

* Gå til **Settings → API**
* Opret en **Read Access Token (v4 auth)**

Du får en meget lang tekststreng (starter ofte med `eyJ...`).

---

## Sådan indsætter du API‑nøglen

I projektets rodmappe findes en fil der hedder: .env
(Hvis filen ikke findes så skal du lave din egen)

Indholdet skal se sådan ud:

```env
VITE_TMDB_API_KEY= INDSÆT API KEY HER
VITE_TMDB_READ_TOKEN= INDSÆT READ TOKEN HER
```

Genstart serveren bagefter:

```bash
npm run dev
```

---

## Sådan tilføjer du film og serier manuelt

Der findes en liste med udvalgte film og serier i filen:

```
src/data/tmdbClient.js
```

I denne fil finder du:

```js
const SELECTED_ITEMS = [
  { id: 157336, mediaType: "movie" }, // Interstellar
  { id: 27205, mediaType: "movie" }, // Inception
];
```

### Sådan tilføjer du en ny film:

1. Gå til [https://www.themoviedb.org]
2. Find filmen eller serien
3. Kig på URL’en

Eksempel:
https://www.themoviedb.org/movie/603-the-matrix

Her er ID’et:

603

4. Tilføj den til listen:

```js
{ id: 603, mediaType: "movie" }, // The Matrix
```

### For serier:

```js
{ id: 1399, mediaType: "tv" }, // Game of Thrones
```

---

## Vigtige mapper og filer (forklaret simpelt)

### `src/`

Her ligger alt det vigtige.

#### `components/`

Små genbrugelige dele af appen:

* `MovieCard.jsx` – Håndtererr film-kortet
* `SeriesCard.jsx` – Håndterer serie-kortett
* `SearchElement.jsx` – Håndterer søgeelementet
* `StarRating.jsx` – Håndterer stjerne-rating systemet
* `Header.jsx` – Håndterer headeren
* `Footer.jsx` – Håndterer footeren (som er lavet til at attributerer TMDB som man skal.)

#### `pages/`

Hele sider:

* `HomePage.jsx` – forsiden
* `ContentPage.jsx` – film/serie visning
* `UserPage.jsx` – brugerens side

#### `data/`

Alt der snakker med TMDB:

* `tmdbClient.js` – API‑kald
* `tmdbDetails.js` – henter detaljer
* `customMeta.js` – ekstra data (custom data såsom vibes)

#### `styles/`

Alt styling (SCSS/CSS).

---

## Hvis noget ikke virker

Tjek dette først:

* Har du indsat API‑nøglen korrekt?
* Har du genstartet `npm run dev`?
* Er Node installeret?

Fejl kan ses i **browserens konsol** (F12).

---

## Klar til brug 

Når API‑nøglen er sat korrekt, burde appen virke med det samme.

Du kan nu:

* søge film
* tilføje nye film
* ændre design
* udvide funktioner

---
