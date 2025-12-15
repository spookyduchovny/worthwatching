import React from "react";

// Tekster der forklarer de forskellige status-typer
const STATUS_TEXTS = {
  afsluttet:
    "Indholdet er afsluttet og har en endelig, officiel afslutning.",
  uafsluttet:
    "Indholdet blev aflyst før det nåede frem til en fuld eller tilfredsstillende afslutning.",
  ongoing:
    "Dette betyder at indholdet stadig kører og får nye afsnit eller film.",
};

export default function StatusTooltip({ status }) {
  // Find forklarende tekst ud fra status
  const text =
    STATUS_TEXTS[status] || "Statusforklaring ikke tilgængelig";

  // Unikt id til tooltip for tilgængelighed
  const tooltipId = `status-tooltip-${status}`;

  return (
    // Wrapper til tooltip
    <span className="info-tooltip">
      {/* Knap der aktiverer tooltip */}
      <button
        type="button"
        className="tooltip-btn"
        aria-describedby={tooltipId}
        aria-label="Forklaring af status"
      >
        <i className="fa-solid fa-circle-info" aria-hidden="true"></i>
      </button>

      {/* Tooltip med forklarende tekst */}
      <span
        id={tooltipId}
        className="tooltip-text"
        role="tooltip"
      >
        {text}
      </span>
    </span>
  );
}
