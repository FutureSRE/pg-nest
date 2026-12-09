// Deterministic pseudo-random helpers so generated sample data is stable between renders.

export function hashString(value) {
  let hash = 0
  for (const char of String(value)) hash = (hash * 31 + char.charCodeAt(0)) | 0
  return Math.abs(hash) + 1
}

export function seededRandom(seed) {
  let state = seed % 2147483647
  if (state <= 0) state += 2147483646
  return () => {
    state = (state * 16807) % 2147483647
    return (state - 1) / 2147483646
  }
}
