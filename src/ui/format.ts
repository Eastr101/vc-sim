// Display helpers. Engine stores raw numbers; the UI decides how they look.

export function money(x: number): string {
  if (x >= 1e9) return `$${(x / 1e9).toFixed(1)}B`;
  if (x >= 1e6) return `$${(x / 1e6).toFixed(1)}M`;
  if (x >= 1e3) return `$${Math.round(x / 1e3)}k`;
  return `$${Math.round(x)}`;
}

export const pct = (x: number) => `${(x * 100).toFixed(1)}%`;

/** A 0-1 score shown out of 10. */
export const score = (x: number) => `${(x * 10).toFixed(1)} / 10`;
