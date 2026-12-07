/* The drawing-sheet vocabulary shared by About, Solutions and Work. */
import { SHOW_PLACEHOLDER_MARKS } from "../data/flags";

/** Mono annotation label, e.g. "fig. 1 — your project". */
export function Fig({ children, as: Tag = "p", className = "" }) {
  return <Tag className={`wb-mono fig-label ${className}`}>{children}</Tag>;
}

/** A numbered pin: a small accent circle with a white number. Pass onClick to make it a button. */
export function Pin({ n, label, active, onClick, className = "", ...rest }) {
  if (!onClick) return <span className={`pin ${className}`} aria-hidden="true">{n}</span>;
  return (
    <button type="button" className={`pin ${active ? "on" : ""} ${className}`} aria-pressed={!!active} aria-label={label} onClick={onClick} {...rest}>
      {n}
    </button>
  );
}

/** A dashed dimension line with end ticks and a label: |– – – – ↔ 12 weeks – – – –| */
export function Dim({ children, draw = false, lineRef }) {
  return (
    <div className="dim">
      <span className="dim-line" ref={lineRef} data-wb={draw ? "draw" : undefined} aria-hidden="true" />
      <b>{children}</b>
      <span className="dim-line" data-wb={draw ? "draw" : undefined} aria-hidden="true" />
    </div>
  );
}

/**
 * A number that counts up when seen. The real value is in the HTML from the start:
 * screen readers and crawlers get the sr-only copy; the visible copy is animated.
 */
export function Num({ value, suffix = "", prefix = "", delay = 0 }) {
  const text = `${prefix}${value}${suffix}`;
  if (typeof value !== "number") return <>{text}</>;
  return (
    <>
      <span aria-hidden="true" data-wb="count" data-to={value} data-suffix={suffix} data-prefix={prefix} data-delay={delay}>{text}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}

/** Small "placeholder" tag on content the team still needs to supply or confirm. */
export function Placeholder({ children = "placeholder" }) {
  if (!SHOW_PLACEHOLDER_MARKS) return null;
  return <span className="placeholder-mark">{children}</span>;
}
