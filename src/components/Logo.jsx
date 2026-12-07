/* The Leezova logo, from leezova.com: the "L" mark (traced to SVG from /brand/leezova-mark.png,
   so it stays sharp and takes the ink colour) beside the LEEZOVA wordmark (/brand/leezova-wordmark.png,
   used as a mask so it can take any colour). */
export function LogoMark({ className = "" }) {
  return (
    <svg className={`lz-mark ${className}`} viewBox="155 122 714 781" aria-hidden="true" focusable="false">
      <path className="lz-p1" d="M155 122H321V903H155L320 318Z" />
      <path className="lz-p2" d="M335 122H472V697H800V834H335Z" />
      <path className="lz-p3" d="M484 122H540V684H484Z" />
      <path className="lz-p4" d="M815 698H869V903H335V848H815Z" />
    </svg>
  );
}

export default function Logo({ className = "", word = true }) {
  return (
    <span className={`logo ${className}`}>
      <LogoMark />
      {word && <span className="lz-wordmark" aria-hidden="true" />}
    </span>
  );
}
