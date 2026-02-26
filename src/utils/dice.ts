/**
 * Dice utilities for Call of Cthulhu 7th Edition combat.
 */

/** Roll a d100 (Percentile die). Returns 1–100. */
export const rollD100 = (): number => Math.floor(Math.random() * 100) + 1;

/**
 * Calculate initiative value from DEX and a d100 roll.
 *
 * Rule: DEX is the integer part; the d100 result becomes the decimal.
 * Example: DEX=40, roll=29 → initiative=40.29
 *
 * A roll of 100 is treated as 00 (lowest tie-break outcome).
 */
export const calculateInitiative = (dexterity: number, roll: number): number => {
  const decimal = roll === 100 ? 0 : roll;
  return parseFloat(`${dexterity}.${String(decimal).padStart(2, '0')}`);
};

/**
 * Format an initiative value for display.
 * Returns "—" if initiative has not been rolled yet.
 */
export const formatInitiative = (initiative: number | null): string => {
  if (initiative === null) return '—';
  const parts = initiative.toFixed(2).split('.');
  return `${parts[0]}.${parts[1]}`;
};

/** Generate a simple UUID-like id */
export const generateId = (): string =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
