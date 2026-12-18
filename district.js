export const isCity = (m) => (m >= 4 && m <= 6) || (m >= 15 && m <= 17)
export const dimension = (map) => (isCity(map) ? 1024 * 2 ** (map >= 15 ? map - 15 : map - 4) : 38)
export function building(i, j, map) {
  const x = i * 32 + 16,
    z = j * 32 + 16
  const hash =
    (Math.imul(i + 90 + (map >= 15 ? map * 19 : 0), 73856093) ^ Math.imul(j + 70, 19349663)) >>> 0
  const park = hash % (map === 15 ? 3 : map === 16 ? 9 : map === 17 ? 4 : 6) === 0
  return {
    x,
    z,
    w: park ? 2 : 10 + (hash % 7),
    d: park ? 2 : 10 + ((hash >> 5) & 7),
    h: park
      ? 6
      : map === 15
        ? 5 + 3 * (hash % 2)
        : map === 16
          ? 8 + 3 * (hash % 7)
          : map === 17
            ? 5 + 3 * (hash % 4)
            : 5 + 3 * (hash % 5),
    park,
    hash,
  }
}
const cache = new Map()
function walls(i, j, map) {
  const key = [map, i, j].join(',')
  if (cache.has(key)) return cache.get(key)
  const b = building(i, j, map),
    { x, z, w, d, h } = b
  if (b.park) return [b]
  const out = []
  for (let side of [-1, 1]) {
    out.push({ x: x + side * (w / 2 - 0.2), z, w: 0.4, h, d })
    for (let n of [-1, 1])
      out.push({ x: x + n * (w + 3) * 0.25, z: z + side * (d / 2 - 0.2), h, w: (w - 3) / 2, d: 0.4 })
  }
  out.push({ x, z, w, d, h, base: 4.15 })
  if (cache.size > 240) cache.clear()
  cache.set(key, out)
  return out
}
export function collideCity(x, y, z, r, map) {
  return walls(Math.floor(x / 32), Math.floor(z / 32), map).find(
    (b) =>
      (!b.base || y >= b.base) &&
      Math.abs(b.x - x) < b.w / 2 + r &&
      Math.abs(b.z - z) < b.d / 2 + r &&
      y < b.h - 0.002,
  )
}
export function* nearby(x, z, range, map) {
  for (let i = Math.floor((x - range) / 32); i <= Math.floor((x + range) / 32); i++)
    for (let j = Math.floor((z - range) / 32); j <= Math.floor((z + range) / 32); j++)
      yield* walls(i, j, map)
}
export function city(T, map, mobile) {
  const half = dimension(map) / 2,
    low = mobile || map === 4 || map === 15,
    r = low ? 2 : 4
  const scene = new T.Scene(),
    sky = { 15: 0xc2e8ff, 16: 0x37296b, 17: 0xffb18c }[map] ?? 0xb3e7ff
  scene.background = new T.Color(sky)
  scene.fog = new T.Fog(sky, low ? 23 : 49, low ? 64 : 123)
  scene.add(new T.HemisphereLight(0xfffaff, 0xffd9c3, 2.1))
  const sun = new T.DirectionalLight(0xfff6df, 1.88)
  sun.position.set(45, 71, 29)
  scene.add(sun)
  const mesh = new T.InstancedMesh(
    new T.BoxGeometry(),
    new T.MeshLambertMaterial(),
    (2 * r + 1) ** 2 * 196 + 5,
  )
  mesh.frustumCulled = false
  scene.add(mesh)
  let lastI, lastJ, n
  const m = new T.Matrix4(),
    color = new T.Color()
  function cube(c, x, y, z, w, h, d) {
    mesh.setMatrixAt(n, m.makeScale(w, h, d).setPosition(x, y, z))
    mesh.setColorAt(n++, color.set(c))
  }
  function tree(x, z, s) {
    cube(0x9e5945, x, 1 * s, z, 0.77 * s, 2 * s, 0.77 * s)
    cube(
      map === 15 ? 0x5386ac : map === 16 ? 0xec53c4 : map === 17 ? 0xec6032 : 0x188475,
      x,
      3 * s,
      z,
      3 * s,
      3 * s,
      3 * s,
    )
    cube(
      map === 15 ? 0xffffff : map === 16 ? 0x24ffee : map === 17 ? 0xffbd3d : 0x46c690,
      x,
      4.6 * s,
      z,
      2.2 * s,
      1.7 * s,
      2.2 * s,
    )
  }
  function cell(i, j) {
    const { x, z, w, h, d, hash, park } = building(i, j, map)
    if (Math.max(Math.abs(x), Math.abs(z)) > half) return
    cube(0xf6e6c6, x, -0.06, z, 24, 0.12, 24)
    cube(
      map === 15 ? 0xebfaff : map === 16 ? 0x555688 : map === 17 ? 0xffcb80 : 0xa6d964,
      x,
      0.006,
      z,
      21,
      0.012,
      21,
    )
    for (let k = -12; k <= 12; k += 6) {
      cube(0xfff4c2, x + k, 0.009, z - 16, 3, 0.018, 0.17)
      cube(0xfff4c2, x - 16, 0.009, z + k, 0.17, 0.018, 3)
    }
    for (let k = -2; k <= 2; k++) {
      cube(0xffffff, x - 10.5, 0.018, z - 16, 0.74, 0.018, 6)
      cube(0xffffff, x - 16, 0.018, z - 10.5, 6, 0.018, 0.74)
    }
    if (park) {
      tree(x, z, 1.16)
      return
    }
    const wall =
      map === 15
        ? [0x2082bd, 0x446295, 0xc34c48][hash % 3]
        : map === 16
          ? [0x4b367c, 0x354783, 0x253251][hash % 3]
          : map === 17
            ? [0xdb7956, 0xfca65d, 0xf8d486][hash % 3]
            : [0xfc9271, 0x35b9cf, 0xffc249, 0x9288e6, 0xf77daf, 0x48cb9f, 0x4c9aff][hash % 7]
    cube(0x7d985c, x - 0.64, 0.017, z - 0.64, w + 1.6, 0.02, d + 1.6)
    for (const o of walls(i, j, map)) {
      const base = o.base || 0
      cube(wall, o.x, (o.h + base) / 2, o.z, o.w, o.h - base, o.d)
    }
    cube(0xf4debd, x, 0.028, z, w, 0.05, d)
    cube(0x23567e, x, 0.06, z, 3.2, 0.02, d)
    cube(0x38bda8, x, 0.076, z, 2.85, 0.018, d)
    cube(0xffefa4, x, 4.06, z, 2.4, 0.15, 1.3)
    for (let s of [-1, 1]) {
      cube(0x243857, x + s * (w / 2 - 0.23), 0.24, z, 0.54, 0.42, d)
      cube(0x2b4971, x + s * (w / 2 - 0.39), 2.1, z, 0.1, 2.16, 4.5)
      for (let n = -1; n <= 1; n++)
        cube(n === 0 ? 0xffbe47 : 0x35d7b2, x + s * (w / 2 - 0.46), 2.1, z + n * 1.35, 0.08, 1.7, 1.08)
    }
    cube(0xfff1d2, x, h - 0.18, z, w + 0.59, 0.4, d + 0.59)
    cube(0x34446a, x, h + 0.05, z, w - 0.6, 0.09, d - 0.6)
    for (let sign of [-1, 1]) {
      for (let n of [-1, 1]) cube(0xfff0cc, x + n * 1.58, 2, z + (sign * d) / 2, 0.18, 4, 0.34)
      cube(0x234065, x, 3.85, z + (sign * d) / 2, 3.5, 0.57, 0.45)
      cube(0x63ffe4, x, 3.82, z + sign * (d / 2 + 0.24), 1.85, 0.18, 0.12)
      cube(0xff485c, x, 4.12, z + sign * (d / 2 + 0.5), 3.6, 0.32, 1.31)
      cube(0x294975, x + (sign * w) / 2, 1.62, z, 0.14, 2.64, d * 0.75)
      for (let y = 4.8; y < h - 1; y += 3) {
        for (let k of [-0.3, 0, 0.3]) {
          const glass =
            map === 16
              ? (hash + k * 10) % 2 === 0
                ? 0x29fafe
                : 0xff57ce
              : (hash + y + k) % 4 > 3
                ? 0xffea98
                : 0x295a84
          cube(glass, x + k * w, y, z + (sign * d) / 2, w * 0.19, 1.69, 0.13)
          cube(glass, x + (sign * w) / 2, y, z + k * d, 0.13, 1.69, d * 0.19)
        }
        cube(map === 16 ? 0x9358fa : 0xffebcd, x, y - 0.92, z + (sign * d) / 2, w + 0.23, 0.23, 0.36)
        cube(map === 16 ? 0x9358fa : 0xffebcd, x + (sign * w) / 2, y - 0.92, z, 0.36, 0.23, d + 0.23)
      }
    }
    if (map === 15) {
      for (let j = 0; j < 4; j++) cube(0xfaffff, x, h + 0.34 + j * 0.63, z, w + 1, 0.65, d + 1 - 2.7 * j)
      cube(0xa94e43, x + 3, h + 1.6, z, 1.3, 3.8, 1.3)
    }
    if (map === 16) {
      for (const sign of [-1, 1]) cube(0x4afaff, x + sign * w * 0.5, h * 0.5, z, h * 0.015, h, 0.43)
      cube(0xf835b7, x, h + 0.3, z, w + 0.5, 0.4, d + 0.4)
      cube(0x39ffe3, x, h + 3, z, 0.32, 6, 0.32)
    }
    if (map === 17) {
      for (let j = 0; j < 4; j++) cube(0xeb8944, x, h + j * 0.81, z, w - 2 * j, 0.85, d - 2 * j)
      for (let j of [-1, 1]) cube(0xffdfa0, x + j * (w / 2 - 0.6), h * 0.5, z + d / 2, 0.83, h + 1, 0.83)
    }
    tree(x - 9, z + 9, 0.81)
    tree(x + 9, z - 9, 0.74)
  }
  scene.userData.follow = (p) => {
    let a = Math.floor(p.x / 32),
      b = Math.floor(p.z / 32)
    if (a === lastI && b === lastJ) return
    lastI = a
    lastJ = b
    n = 0
    cube(
      map === 15 ? 0x98bcdc : map === 16 ? 0x241e4a : map === 17 ? 0xb97358 : 0x687795,
      0,
      -0.17,
      0,
      2 * half,
      0.32,
      2 * half,
    )
    for (let sign of [-1, 1]) {
      cube(0xffca41, sign * half, 1, 0, 0.45, 2, 2 * half)
      cube(0xffca41, 0, 1, sign * half, 2 * half, 2, 0.45)
    }
    for (let i = a - r; i <= a + r; i++) for (let j = b - r; j <= b + r; j++) cell(i, j)
    mesh.count = n
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true
  }
  scene.userData.release = () => {
    mesh.dispose()
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
  return scene
}
