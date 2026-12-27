/**
 * Format a positive integer with K/M/B suffix for display in stat tiles.
 * Negative inputs are not expected in this codebase (stats are counts) so they
 * fall through to toLocaleString without special handling.
 *
 * Precision rules (chosen to make small changes visible):
 *   - <  1K       → "N"        (raw toLocaleString)
 *   - 1K-100K     → "N.NK+"    (one decimal — surfaces hundreds-level moves)
 *   - 100K-1M     → "NK+"      (whole K — value already has 3 sig figs)
 *   - 1M+         → "N.NM+"    (one decimal)
 *   - 1B+         → "N.NNB+"   (two decimals — so M-scale additions to a
 *                                B-scale number are still visible. AI Tokens
 *                                at billions-scale gets hit hardest: adding
 *                                14M of local inference to 9.3B was invisible
 *                                at 1 decimal precision)
 *
 * @param {number} n
 * @returns {string}
 */
export function formatBigNumber(n) {
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B+`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M+`;
  if (n >= 100_000) return `${Math.floor(n / 1000)}K+`;
  if (n >= 1_000) return `${(n / 1000).toFixed(1)}K+`;
  return n.toLocaleString();
}

/**
 * Format a delta (signed) for display next to a stat tile.
 * Always shows the sign so positive numbers read as "+12" not "12".
 *
 * @param {number} d
 * @returns {string}
 */
export function formatDelta(d) {
  if (d === 0) return "±0";
  const sign = d > 0 ? "+" : "−"; // unicode minus for visual symmetry with +
  const abs = Math.abs(d);
  // Two decimals at B-scale, mirroring formatBigNumber — the AI Tokens delta is
  // billions-scale, and "+6191.9M" reads worse than "+6.19B".
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(2)}B`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) return `${sign}${(abs / 1000).toFixed(abs >= 100_000 ? 0 : 1)}K`;
  return `${sign}${abs.toLocaleString()}`;
}

/**
 * Format a plain calendar date ("YYYY-MM-DD") for display, e.g. "Dec 27, 2026".
 * JavaScript reads such a string as midnight UTC, so formatting it in the
 * visitor's own zone shows the day before anywhere west of UTC. Formatting in
 * UTC keeps the date that was written.
 *
 * @param {string|null|undefined} iso
 * @returns {string|null} null when the value is missing or not a date.
 */
export function formatCalendarDate(iso) {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d)) return null;
  return d.toLocaleDateString("en-US", { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" });
}
