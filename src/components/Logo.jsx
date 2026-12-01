import { useId } from "react";

export default function Logo({ className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <span className={`logo ${className}`}>
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5CE1CF" />
            <stop offset="1" stopColor="#A99BFF" />
          </linearGradient>
          <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2C2466" />
            <stop offset="1" stopColor="#17132F" />
          </linearGradient>
        </defs>
        <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="18" fill={`url(#${id}b)`} stroke="rgba(255,255,255,.22)" strokeWidth="1.5" />
        <circle cx="32" cy="34" r="17" fill="none" stroke="#fff" strokeWidth="4" />
        <path d="M15.5 37c5-4 10 3 16.5 0s11.5-4 16.5 0c-1.2 7.9-8 14-16.5 14S16.7 44.9 15.5 37z" fill={`url(#${id}w)`} />
        <rect className="lz-spark" x="27" y="9" width="10" height="10" rx="3" fill="#FFD27D" />
      </svg>
      <span className="lz-word">leezova<i className="lz-star" /></span>
    </span>
  );
}
