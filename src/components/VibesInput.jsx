import { useEffect, useState } from "react";
import { ALL_VIBES } from "../data/customMeta";

export default function VibesVoting({ activeVibes = [] }) {
  // State til antal stemmer pr. vibe
  const [votes, setVotes] = useState({});
  // State der sikrer at man kun kan stemme én gang
  const [voted, setVoted] = useState(false);

  // Initialiserer stemmetal med tilfældige værdier for at give et indtryk af hvordan det kunne se ud
  useEffect(() => {
    const initialVotes = {};
    ALL_VIBES.forEach((v) => {
      initialVotes[v] = Math.floor(Math.random() * 30) + 1;
    });
    setVotes(initialVotes);
  }, []);

  // Håndterer stemme på en vibe
  function vote(vibe) {
    if (voted) return;

    setVotes((prev) => ({
      ...prev,
      [vibe]: prev[vibe] + 1,
    }));

    setVoted(true);
  }

  return (
    // Wrapper til vibe-afstemning
    <div className="vibes-container">
      <strong id="vibe-group-label">Hvilken vibe passer bedst?</strong>

      {/* Liste af vibes som en radio-gruppe */}
      <div
        className="vibe-grid"
        role="radiogroup"
        aria-labelledby="vibe-group-label"
      >
        {ALL_VIBES.map((vibe) => (
          <button
            key={vibe}
            role="radio"
            aria-checked={activeVibes.includes(vibe)}
            onClick={() => vote(vibe)}
            className={`
              vibe-chip
              ${activeVibes.includes(vibe) ? "active" : ""}
              ${voted ? "disabled" : ""}
            `}
            disabled={voted}
          >
            {vibe} <span>({votes[vibe] ?? 0})</span>
          </button>
        ))}
      </div>

      {/* Feedback efter der er stemt */}
      {voted && (
        <p className="voted-hint" aria-live="polite">
          Tak for din stemme 🙌
        </p>
      )}
    </div>
  );
}
