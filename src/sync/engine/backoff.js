/** Espera creciente con azar entre reintentos: 5 s, 15 s, 1 min, 3 min y después cada 5 min. */
const STEPS = [5_000, 15_000, 60_000, 180_000, 300_000]

export const backoffDelay = (attempt, random = Math.random) => {
  const base = STEPS[Math.min(Math.max(attempt, 0), STEPS.length - 1)]
  return Math.round(base * (0.8 + random() * 0.4))
}
