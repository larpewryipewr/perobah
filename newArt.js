import { tourScene } from './tour.js'
import { T, box, cyl, ball, bake, group } from './art.js'
import { plan } from './places.js'
export function districtScene(map) {
  if (map >= 10) return tourScene(map)
  const home = map === 7,
    sea = map === 8,
    night = map === 9
  const scene = new T.Scene(),
    sky = [0x88dafa, 0xffc399, 0x241857][map - 7],
    sun = new T.DirectionalLight(night ? 0xbbd8ff : 0xfff0de, 2)
  scene.background = new T.Color(sky)
  scene.fog = new T.Fog(sky, 37, 96)
  sun.position.set(6, 14, 9)
  scene.add(sun, new T.HemisphereLight(0xfffcfa, night ? 0xab5afd : 0xffdaca, 1.85))
  const g = group(scene),
    B = (...args) => box(g, ...args),
    C = (...args) => cyl(g, ...args)
  const white = 0xfff4db,
    navy = 0x223959,
    pink = 0xff3f98,
    cyan = 0x28fafa,
    red = 0xda4248
  B(home ? 0x80cc61 : sea ? 0x607690 : 0x292a5b, 0, -0.32, 0, 38, 0.64, 38)
  B(home ? 0x6bb953 : sea ? 0x229ed2 : 0x110e33, 0, -0.94, 0, 170, 0.9, 170)
  for (let s of [-1, 1]) {
    for (let flip of [true, false]) {
      const edge = (c, x, y, z, w, h, d) => (flip ? B(c, z, y, x, d, h, w) : B(c, x, y, z, w, h, d))
      edge(night ? cyan : sea ? 0xffb837 : white, 0, 0.36, 19 * s, 38, 0.72, 0.24)
      for (let i = -18; i <= 18; i += 3) {
        edge(night ? pink : navy, i, 0.67, s * 19, 0.24, 1.34, 0.24)
        if (home) {
          edge(0x349564, i, 1.7, s * 22, 3.1, 3.9, 2)
          edge(0x60b950, i, 4, s * 22, 2.6, 1.3, 1.8)
        }
        if (sea) {
          edge(white, i, 0.021, s * 9, 1.85, 0.04, 0.16)
          edge(0x9ee6ea, i, -0.47, s * (22 + Math.abs(i)), 2.22, 0.04, 0.26)
        }
        if (night) edge(i % 2 ? 0x8a50da : 0x24b7da, i, 0.02, 0, 0.048, 0.03, 38)
      }
    }
  }
  for (let k = 0; k < 36; k++) {
    let a = k * 2.399,
      x = Math.cos(a) * 43,
      z = Math.sin(a) * 43,
      h = 4 + ((k * 37) % 15)
    if (home) {
      C(0x418878, x, 4, z, 0.12, 7, h + 6, 7)
    } else if (sea) {
      B(k % 2 ? 0x687a97 : 0xc07e78, x, h / 2, z, 7, h, 7)
      if (k % 3 === 0) {
        B(0xfac23e, x, h + 3, z, 0.7, 9, 0.7)
        B(0xffac20, x, h + 7, z, 11, 0.7, 0.7)
      }
    } else {
      B(0x221747, x, h * 0.55, z, 6, h * 1.6, 6)
      for (let i = 1; i < h; i += 2) B(k % 2 ? pink : cyan, x, i, z, 6.13, 0.37, 6.13)
    }
  }
  ball(g, night ? 0xff6bab : 0xffea9e, -16, 18, -41, night ? 8 : 5)
  if (home) {
    B(0xe4ac76, 0, 0.021, 0, 20, 0.04, 18)
    for (let n = -8; n <= 8; n++) B(0xc2865f, 0, 0.045, n, 20, 0.01, 0.03)
    B(0x226089, 0, 0.057, 0, 4, 0.02, 17.8)
    B(0x39baca, 0, 0.073, 0, 3.6, 0.02, 17.6)
    for (let i of [-1, 1]) {
      B(0xecbd8b, 0, 0.01, 14 * i, 4, 0.02, 9)
      B(white, 0, 4.75, 9 * i, 20.5, 1.3, 0.68)
      B(white, 10 * i, 4.75, 0, 0.68, 1.3, 18)
      for (let j = 0; j < 6; j++) {
        B(
          j % 2 ? 0xaa303e : 0xd54b45,
          i * (8.1 - j * 0.99),
          5.63 + j * 0.49,
          0,
          5.75 - j * 0.43,
          0.56,
          19.65,
        )
      }
      B(0x2493b8, 0, 4.3, i * 9.39, 4.5, 1.3, 0.2)
      for (let n = -1; n <= 1; n++) B(0xffdd44, n, 4.3, i * 9.54, 0.6, 0.66, 0.15)
    }
  }
  if (sea) {
    for (let side of [-1, 1]) {
      B(0xf4af2c, side * 23, 6, -6, 1, 13, 1)
      B(0xf4af2c, side * 20, 12, -6, 15, 1, 1)
      B(navy, side * 15, 9, -6, 0.12, 6, 0.12)
      B(0xff6d3c, side * 15, 6, -6, 4, 2.1, 2.3)
    }
  }
  if (night)
    for (let i = 0; i < 5; i++) {
      let ring = new T.Mesh(
        new T.TorusGeometry(4 + i * 0.7, 0.12, 5, 36),
        new T.MeshBasicMaterial({ color: i % 2 ? pink : cyan }),
      )
      ring.position.y = 8 + i * 0.55
      ring.rotation.x = Math.PI / 2
      g.add(ring)
    }
  for (const o of plan(map)) {
    const { x, z, w, d, h, c, kind } = o
    B(c, x, h / 2, z, w, h, d)
    B(0x293551, x - 0.06, 0.032, z - 0.1, w + 0.21, 0.06, d + 0.18)
    if (kind === 'facade' || kind === 'side') {
      const front = kind === 'facade'
      const panel = (c, y, w, h, t) => B(c, x, y, z, front ? w : t, h, front ? t : w)
      panel(white, 2.46, 3.45, 2.55, 0.65)
      panel(0x2981aa, 2.46, 3.11, 2.2, 0.69)
      panel(white, 2.46, 0.125, 2.23, 0.71)
      panel(white, 2.46, 3.14, 0.12, 0.71)
      panel(0xe65644, 3.83, 3.84, 0.28, 1.22)
    } else if (kind === 'wall') {
      B(0x925941, x, 0.26, z, w + 0.14, 0.51, d + 0.14)
      B(white, x, 4.22, z, w + 0.1, 0.22, d + 0.1)
    } else if (kind === 'tree') {
      B(0x279771, x, 3.54, z, 3.25, 2.4, 3.25)
      B(0x58c554, x, 5, z, 2.66, 1.75, 2.66)
    } else if (kind === 'couch') {
      B(c, x, 1.36, z + Math.sign(z) * 0.62, 3, 0.75, 0.32)
      B(white, x + 0.55, 1.45, z, 0.68, 0.45, 0.58)
    } else if (kind === 'beacon') {
      for (let j = 1; j <= 5; j += 2) B(red, x, j, z, 3.46, 1, 3.46)
      B(navy, x, 6.22, z, 4.55, 0.35, 4.55)
      C(0xffee55, x, 7, z, 1.55, 1.55, 1.4)
      C(red, x, 8.35, z, 0.05, 2.06, 1.35)
    } else if (kind === 'cargo' || kind === 'crate') {
      for (let i = -0.42; i < 0.45; i += 0.14) {
        if (w >= d) B(navy, x + i * w, h / 2, z, 0.06, h, d + 0.05)
        else B(navy, x, h / 2, z + i * d, w + 0.05, h, 0.06)
      }
      for (let y of [0.17, h - 0.17]) B(white, x, y, z, w + 0.08, 0.16, d + 0.08)
    } else if (night) {
      for (let y of [0.36, h - 0.23]) B(x * z > 0 ? pink : cyan, x, y, z, w + 0.12, 0.17, d + 0.12)
      if (kind === 'tower') B(x * z > 0 ? cyan : pink, x, h / 2, z, 0.28, h - 0.98, d + 0.048)
    }
  }
  bake(g)
  return scene
}
