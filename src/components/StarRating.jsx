import React, { useState } from "react";

export default function StarRating({
  initialRating = 0,
  max = 5,
  label = "Bedøm indhold"
}) {
  // State til den valgte rating
  const [rating, setRating] = useState(initialRating);
  // State til hover-effekt
  const [hover, setHover] = useState(0);

  // Håndterer tastatur-input for tilgængelighed
  const handleKeyDown = (e, value) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setRating(value);
    }
  };

  return (
    // Wrapper for stjerne-rating
    <div
      className="star-rating"
      role="radiogroup"
      aria-label={label}
    >
      {/* Opret stjerner baseret på max-værdi */}
      {[...Array(max)].map((_, i) => {
        const value = i + 1;
        const filled = value <= (hover || rating);

        return (
          <span
            key={value}
            role="radio"
            aria-checked={rating === value}
            tabIndex={0}
            className={`star ${filled ? "filled" : ""}`}
            aria-label={`${value} ud af ${max} stjerner`}
            onClick={() => setRating(value)}
            onKeyDown={(e) => handleKeyDown(e, value)}
            onMouseEnter={() => setHover(value)}
            onMouseLeave={() => setHover(0)}
          >
            ★
          </span>
        );
      })}

      {/* Viser den valgte rating som tekst */}
      <span className="rating-text" aria-live="polite">
        {rating} / {max}
      </span>
    </div>
  );
}
