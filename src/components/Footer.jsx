import React from "react";
import tmdbLogo from "/img/tmdb.svg";

export default function Footer() {
  return (
    <footer className="tmdb-footer">
      <p>
        Data hentet fra{" "}
        <a
          href="https://www.themoviedb.org/"
          target="_blank"
          rel="noopener noreferrer"
          className="tmdb-link"
        >
          <img src={tmdbLogo} alt="TMDB" className="tmdb-logo" />
        </a>
      </p>
    </footer>
  );
}
