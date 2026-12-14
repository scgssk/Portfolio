// The contour scale used by every figure on the site, low to high.
export const BANDS = [
  '#2b2f8c', '#2f5fd0', '#2a98de', '#22bfc4', '#39c98a', '#8ed64f',
  '#d6dc3c', '#f8c22f', '#f88c26', '#e64d20', '#a81818',
]

export const BANDS_RGB = BANDS.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)))

export const bandIndex = (v) => Math.min(BANDS.length - 1, Math.max(0, Math.floor(v * BANDS.length)))
export const bandColor = (v) => BANDS[bandIndex(v)]
