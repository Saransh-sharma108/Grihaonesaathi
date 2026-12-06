import React from 'react';
import { Link } from 'react-router-dom';

export default function BrandLockup({ onClick }) {
  return (
    <Link
      to="/"
      onClick={onClick}
      className="flex items-center gap-1.5 rounded-heritage focus-visible:ring-2 focus-visible:ring-forest focus-visible:ring-offset-2 sm:gap-2.5"
      aria-label="Griha Saathi — Home"
    >
      <img
        src="/assets/griha-saathi-emblem.png"
        alt=""
        aria-hidden="true"
        className="block h-11 w-auto shrink-0 object-contain sm:h-12"
      />
      <span className="flex flex-col justify-center">
        <span className="font-serif text-[15px] font-bold leading-tight text-forest sm:text-lg">
          Griha Saathi
        </span>
        <span className="whitespace-nowrap font-sans text-[8px] font-semibold leading-tight tracking-[0.02em] text-brass-text sm:text-[9px] sm:tracking-[0.05em]">
          गृह साथी • HOMES WITH TRUST
        </span>
      </span>
    </Link>
  );
}
