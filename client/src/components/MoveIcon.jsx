import React from 'react';

/**
 * Clean geometric SVG icons for Rock (0), Paper (1), Scissors (2).
 */
export default function MoveIcon({ move, className = 'w-12 h-12' }) {
  if (move === 0) {
    // Rock: faceted bold fist / mineral polyhedron
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Rock"
      >
        <path
          d="M20 14L42 12L52 24L49 44L34 52L15 47L11 28L20 14Z"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <path
          d="M20 14L27 28L42 12M27 28L11 28M27 28L34 52M27 28L52 24"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.7"
        />
      </svg>
    );
  }

  if (move === 1) {
    // Paper: sleek layered sheet
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Paper"
      >
        <path
          d="M18 10H38L48 20V52C48 53.1 47.1 54 46 54H18C16.9 54 16 53.1 16 52V12C16 10.9 16.9 10 18 10Z"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <path
          d="M38 10V20H48"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M24 30H40M24 38H40M24 46H34"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.75"
        />
      </svg>
    );
  }

  if (move === 2) {
    // Scissors: crisp crossed blades
    return (
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-label="Scissors"
      >
        <circle
          cx="18"
          cy="46"
          r="7"
          stroke="currentColor"
          strokeWidth="2.8"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <circle
          cx="18"
          cy="18"
          r="7"
          stroke="currentColor"
          strokeWidth="2.8"
          fill="currentColor"
          fillOpacity="0.12"
        />
        <path
          d="M24 22L52 44M24 42L52 20"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="35" cy="32" r="2.2" fill="currentColor" />
      </svg>
    );
  }

  // Idle / hidden question state before first round or during shake
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Ready"
    >
      <circle
        cx="32"
        cy="32"
        r="20"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeDasharray="6 6"
        opacity="0.6"
      />
      <circle cx="32" cy="32" r="5" fill="currentColor" opacity="0.6" />
    </svg>
  );
}
