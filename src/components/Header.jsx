import React, { useState, useRef, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

function Header() {
  // State til om menuen er åben
  const [menuOpen, setMenuOpen] = useState(false);
  // State til søgefeltets tekst
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const menuRef = useRef(null);

  // Skifter menuens åbne/lukke status
  const toggleMenu = () => setMenuOpen((o) => !o);
  // Lukker menuen
  const closeMenu = () => setMenuOpen(false);

  // Håndterer søgning
  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return; // gør ingenting hvis søgefeltet er tomt
    navigate(`/search?q=${encodeURIComponent(query)}`); // naviger til søgeside
    setQuery(""); // ryd søgefelt
    closeMenu(); // luk menuen
  };

  // Luk menu med Escape-tasten
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") closeMenu();
    }

    if (menuOpen) {
      document.addEventListener("keydown", onKeyDown);
    }

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="header">
      <div className="header-left">
        {/* Logo som linker til startside */}
        <Link to="/" className="logo" onClick={closeMenu}>
          Worth Watching?
        </Link>

        {/* Desktop navigation */}
        <nav className="nav desktop-nav" aria-label="Hovednavigation">
          <NavLink to="/" onClick={closeMenu}>
            Startside
          </NavLink>
          <NavLink to="/bruger" onClick={closeMenu}>
            Min profil
          </NavLink>
        </nav>
      </div>

      <div className="header-right">
        {/* Søgefelt til desktop */}
        <form
          className="search desktop-nav"
          onSubmit={handleSearch}
          role="search"
        >
          <label htmlFor="desktop-search" className="sr-only">
            Søg film eller serier
          </label>
          <input
            id="desktop-search"
            type="text"
            placeholder="Søg film eller serier..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {/* Knappen til at åbne/lukke menu på mobil */}
        <button
          className="menu-btn"
          onClick={toggleMenu}
          aria-label="Åbn menu"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <i className="fa-solid fa-bars" aria-hidden="true"></i>
        </button>
      </div>

      {/* Mobil menu */}
      <nav
        id="mobile-menu"
        ref={menuRef}
        className={`nav bottom-header ${menuOpen ? "open" : ""}`}
        aria-label="Mobil navigation"
        aria-hidden={!menuOpen}
      >
        {/* Luk-knap på mobilmenu */}
        <button
          className="close-btn"
          onClick={closeMenu}
          aria-label="Luk menu"
        >
          <i className="fa-solid fa-xmark" aria-hidden="true"></i>
        </button>

        {/* Søgefelt på mobil */}
        <form className="search" onSubmit={handleSearch} role="search">
          <label htmlFor="mobile-search" className="sr-only">
            Søg film eller serier
          </label>
          <input
            id="mobile-search"
            type="text"
            placeholder="Søg film eller serier..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </form>

        {/* Links i mobilmenu */}
        <NavLink to="/" onClick={closeMenu}>
          Startside
        </NavLink>
        <NavLink to="/bruger" onClick={closeMenu}>
          Min profil
        </NavLink>
      </nav>
    </header>
  );
}

export default Header;
