/*
 * Bay Icon: small geometry helpers for the curved hotels (points are [x, z], +z = the sea).
 */
/* global THREE */

/** A smooth closed line through a few points */
export const smooth = (points, n = 90) =>
  new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal')
    .getSpacedPoints(n)
    .slice(0, n)
    .map((p) => [p.x, p.z])

export const circle = (cx, cz, r, n = 48, rz = r) =>
  Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r, cz + Math.sin((i / n) * Math.PI * 2) * rz])

const area = (p) => p.reduce((s, [x, z], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * z, 0) / 2

/** The same line, d metres further in (or out when d < 0) */
export const inset = (p, d) => {
  const side = area(p) > 0 ? 1 : -1
  return p.map(([x, z], i) => {
    const a = p[(i - 1 + p.length) % p.length]
    const b = p[(i + 1) % p.length]
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]]
    const l = Math.hypot(dx, dz) || 1
    return [x - (dz / l) * d * side, z + (dx / l) * d * side]
  })
}

/** Evenly spaced places along the line: { x, z, turn } with turn = looks outwards */
export const along = (p, gap, start = 0) => {
  const side = area(p) > 0 ? 1 : -1
  const out = []
  let left = gap * start
  for (let i = 0; i < p.length; i++) {
    const [a, b] = [p[i], p[(i + 1) % p.length]]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    while (left <= l) {
      const t = left / l
      const nx = ((b[1] - a[1]) / l) * side
      const nz = (-(b[0] - a[0]) / l) * side
      out.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, turn: Math.atan2(nx, nz) })
      left += gap
    }
    left -= l
  }
  return out
}

/** A flat plate of this form, h metres high; `hole` = another line that stays open */
export const plate = (p, h, hole) => {
  const s = new THREE.Shape(p.map(([x, z]) => new THREE.Vector2(x, -z)))
  if (hole) s.holes.push(new THREE.Path(hole.map(([x, z]) => new THREE.Vector2(x, -z))))
  const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 1 })
  g.rotateX(-Math.PI / 2)
  return g
}
