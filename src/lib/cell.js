// Closed-form properties of the double-arrowhead cell, from Qiao & Chen (2015),
// as used in the DAH_Inverse_Design notebook. Angles in degrees.
const rad = Math.PI / 180
export const T1 = [40, 80]
export const T2 = [10, 50]
const WALL = 1 / 30

export const poisson = (t1, t2) => -1 / (Math.tan(t1 * rad) * Math.tan(t2 * rad))

export const density = (t1, t2) =>
  (WALL * (Math.sin(t1 * rad) + Math.sin(t2 * rad))) / Math.sin((t1 - t2) * rad)

export function stiffness(t1, t2) {
  const [c1, c2, s1, s2] = [Math.cos(t1 * rad), Math.cos(t2 * rad), Math.sin(t1 * rad), Math.sin(t2 * rad)]
  const c = c1 * c2
  return ((-4 * (c1 - c2)) / (s1 * s2)
    - ((c - 1) ** 2 * (c - 3)) / (s1 * s2 * (c1 - c2))
    + ((c + 3) * (c - 1)) / (c1 - c2)) / 4
}

// Change in Poisson's ratio for each degree of error in the angles.
export const sensitivity = (t1, t2) =>
  rad * Math.hypot(
    1 / (Math.tan(t2 * rad) * Math.sin(t1 * rad) ** 2),
    1 / (Math.tan(t1 * rad) * Math.sin(t2 * rad) ** 2),
  )

export const valid = (t1, t2) => t1 - t2 >= 2 && density(t1, t2) < 1

// All valid angle pairs that give this Poisson's ratio, ordered by theta 1.
export function solutions(nu, n = 400) {
  const out = []
  for (let i = 0; i <= n; i++) {
    const t1 = T1[0] + ((T1[1] - T1[0]) * i) / n
    const t2 = Math.atan(-1 / (nu * Math.tan(t1 * rad))) / rad
    if (t2 >= T2[0] && t2 <= T2[1] && valid(t1, t2)) out.push([t1, t2])
  }
  return out
}

// Contour levels for Poisson's ratio, most negative first: eleven bands.
export const LEVELS = [-4, -3, -2.2, -1.7, -1.3, -1, -0.8, -0.6, -0.45, -0.32]

// Band 0 is the mildest auxetic (blue), band 10 the strongest (red).
export const bandOf = (nu) => LEVELS.filter((l) => nu < l).length
