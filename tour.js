import { T, box, cyl, ball, bake, group } from './art.js'
import { object13 } from './expansion.js'
import { tourPlan, hiddenEggs } from './places.js'
import { size } from './data.js'

export function tourScene(id) {
  const n = id - 10
  const sky = [0x52c9fc, 0xffbdef, 0xffceb7, 0x681b54, 0x589fff][n]
  const ground = [0xffdd85, 0xf494bb, 0x92be69, 0x342b42, 0x4275a0][n]
  const light = [0xffffee, 0xfff0f8, 0xffecd4, 0xff8d62, 0xe9faff][n]
  const cream = 0xfff9d6,
    night = 0x202242,
    red = 0xe53b28,
    teal = 0x23dbda,
    orange = 0xff6d21,
    yellow = 0xffcb28
  let scene = new T.Scene(),
    g = group(scene)
  scene.background = new T.Color(sky)
  scene.fog = new T.Fog(sky, 32, 89)
  const sun = new T.DirectionalLight(light, n === 3 ? 2.55 : 2.08)
  sun.position.set(-11, 21, 6)
  scene.add(sun, new T.HemisphereLight(n === 3 ? 0xffb4ed : 0xfffcfa, n === 3 ? 0xf93e29 : 0xffd7c8, 1.9))
  const B = (...v) => box(g, ...v),
    O = (...v) => ball(g, ...v),
    C = (...v) => cyl(g, ...v)
  const item = (k, x, z, scale, y = 0) => {
    const a = group(g, x, y, z)
    a.scale.setScalar(scale)
    object13(a, k)
    return a
  }
  const s = [-1, 1]
  B(ground, 0, -0.55, 0, 38, 1.1, 38)
  if (n !== 4) B([0x0dcacc, 0xa666cd, 0x52b9bb, orange][n], 0, -1.47, 0, 166, 0.94, 166)
  for (let j = 0; j < 20; j++) {
    const t = j * 2.4,
      x = Math.sin(t) * (32 + (j % 5) * 4),
      z = Math.cos(t) * (32 + (j % 5) * 4)
    if (n === 0) {
      C(0x24ad78, x, 1, z, 1.53, 7.77, 6 + (j % 6), 8)
      item(28, x, z, 1.56, 3 + (j % 3))
      B(0xa6fafa, x * 0.68, -0.975, z * 0.68, 2 + (j % 3), 0.047, 0.31)
    } else if (n === 1) {
      item(j % 2 ? 35 : 33, x, z, 2 + (j % 4))
      O(0xffc7ea, x, -0.78, z, 8, 2, 8, 9)
    } else if (n === 2) {
      C(0x73548b, x, 2, z, 0.49, 9.42, 11 + (j % 5) * 3, 7)
      item(38, x * 0.755, z * 0.755, 1.43 + (j % 2) * 0.5, -1)
    } else if (n === 3) {
      const h = 7 + (j % 6) * 2.3
      C(0x382541, x, h / 2 - 1, z, 2.03, 9, h, 7)
      C(orange, x, h - 1, z, 2.054, 2.48, 1.36, 7)
      for (let p = 0; p < 4; p++)
        O(p % 2 ? yellow : red, x + Math.sin(j + p) * 2, h + p * 1.1, z, 0.46, 0.91, 0.46, 7)
    } else {
      item(50, x, z, 5 + (j % 6), -4 + (j % 3) * 3)
      if (j % 4 === 0) {
        const y = 13 + (j % 3) * 4
        O(j % 8 ? yellow : red, x, y, z, 8, 3.1, 3.23)
        for (let i of s) O(cream, x + i * 3.21, y, z, 0.82, 2.96, 3.06)
        B(night, x, y - 3.1, z, 3.12, 1.42, 1.6)
        B(yellow, x + 7, y + 0.29, z, 1.61, 4.19, 0.4)
      }
    }
    if (n !== 3) O(cream, x, 13 + (j % 6), z, 5.12, 1.14, 2.5, 9)
  }
  O(n === 3 ? 0xff5824 : 0xfff1b3, -13, 17, -42, 6.69)
  for (let i of s) {
    for (let f of [0, 1]) {
      const edge = (c, x, y, z, w, h, d) => (f ? B(c, z, y, x, d, h, w) : B(c, x, y, z, w, h, d))
      edge([0x995738, cream, red, orange, yellow][n], 0, 0.44, 18.99 * i, 38, 0.214, 0.251)
      for (let x = -18; x <= 18; x += 3) {
        edge(n === 1 ? 0x6d422e : night, x, 0.426, 18.99 * i, 0.23, 0.861, 0.236)
        if (n === 0) {
          edge(0xf7b74e, x, 0.012, 17.92 * i, 1.7, 0.024, 0.467)
          edge(cream, x, -0.94, i * (22 + Math.abs(x) / 4), 1.53, 0.174, 0.26)
        }
        if (n === 1) edge(x % 2 ? 0x93f1f5 : 0xfff1d8, x, 0.022, 8.48 * i, 2.78, 0.056, 1.31)
        if (n === 2) edge(0xeed6aa, x, 0.012, i * 1.37, 2.985, 0.022, 2.69)
        if (n === 3) edge(x % 2 ? yellow : orange, x, 0.023, i * 8, 2.6, 0.05, 0.083)
        if (n === 4) edge(cream, x, 0.047, i * 2.66, 1.31, 0.064, 0.186)
      }
    }
    if (n === 0)
      for (let j = 0; j < 16; j++)
        B(j % 2 ? 0xba7741 : 0xd29154, 0, 0.032, (2.86 + j * 0.963) * i, 3.92, 0.066, 0.895)
    if (n === 2) {
      B(red, 0, 5.32, 9 * i, 8.41, 0.7, 0.921)
      B(night, 0, 5.78, 9 * i, 9.731, 0.356, 1.24)
      B(0xffae35, 0, 4.8, 9 * i, 1.28, 1.42, 0.335)
      B(red, 0, 4.31, 9 * i, 7.71, 0.291, 0.233)
      for (let j of s) {
        C(0xf3492a, j * 2, 3.57, i * 9, 0.371, 0.392, 0.837, 10)
        C(yellow, j * 2, 3.52, i * 9, 0.423, 0.423, 0.154)
      }
    }
    if (n === 3) {
      for (let j of s) {
        B(0xee4726, i * 9, 0.018, j * 2, 18, 0.042, 0.583)
        B(yellow, i * 9, 0.044, j * 2, 18, 0.015, 0.122)
      }
    }
    if (n === 4) for (let j = -17; j <= 17; j += 2) B(0x96aabb, 0, 0.022, j, 37.88, 0.041, 0.045)
  }
  for (let j = 0; j < 72; j++) {
    const x = Math.sin(4.1 * j) * 17,
      z = Math.cos(5.16 * j) * 17
    if (n < 3) B([0xeab660, cream, 0xff87af][n], x, 0.051, z, 0.254, 0.052, 0.11).rotation.y = j
    else if (n === 3) O(orange, x, Math.sin(j) * 1.1 + 1.23, z, 0.045, 0.112, 0.045, 5)
    else if (Math.abs(x) > 8) B(0x92afc7, x, 0.048, z, 0.413, 0.023, 0.228)
  }
  for (let { kind, x, z, w, d, h, c } of tourPlan(id)) {
    if (typeof kind === 'number') {
      const f = item(kind, x, z, 1)
      f.scale.set(w / size[kind][0], h / size[kind][1], d / size[kind][2])
      if (kind === 28 || kind === 38) f.scale.setScalar(h / size[kind][1])
    } else {
      B(c, x, h / 2, z, w, h, d)
      if (kind === 'rock' || kind === 'basalt') {
        B(n === 0 ? 0x59b952 : orange, x, h - 0.115, z, w + 0.128, 0.247, d + 0.128)
        B(n === 0 ? 0xf9cf71 : 0x493851, x, h * 0.49, z, w + 0.066, 0.208, d + 0.066)
        if (n === 3) B(0x34273f, x, h + 0.031, z, w, 0.106, d)
      } else if (kind === 'dock' || kind === 'hangar') {
        for (let i of s) {
          B(n === 4 ? cream : 0x9c5e28, x + w * 0.39 * i, h / 2, z, 0.144, h + 0.07, d + 0.077)
          B(night, x, h * 0.486, z + (i * d) / 2, w * 0.38, h * 0.35, 0.068)
        }
      } else if (kind === 'screen') {
        for (let j = -2; j <= 2; j++) B(0x9c302a, x + 0.98 * j, h / 2, z, 0.084, h, d + 0.06)
        B(night, x, h, z, w + 0.4, 0.326, d + 0.36)
      } else if (kind === 'pillar') {
        B(night, x, 0.475, z, w + 0.12, 0.943, d + 0.12)
      } else if (kind === 'candy')
        for (let j = -2; j <= 2; j++) B(cream, x + j * 0.9, h / 2, z, 0.468, h + 0.065, d + 0.075)
    }
    B([0xd7a864, 0xdf729d, 0x739547, 0x221b32, 0x30567e][n], x, 0.029, z, w + 0.32, 0.056, d + 0.32)
  }
  bake(g)
  const [x, z] = hiddenEggs[n]
  const egg = group(scene, x, 0.81, z)
  ball(egg, yellow, 0, 0, 0, 0.394, 0.56, 0.399)
  cyl(egg, 0xff8829, 0, -0.07, 0, 0.416, 0.414, 0.138)
  ball(egg, cream, -0.115, 0.21, 0.311, 0.074, 0.143, 0.05)
  for (let i of s) ball(egg, cream, 0.452 * i, 0.051, 0, 0.287, 0.096, 0.137).rotation.z = i * 0.423
  bake(egg)
  scene.userData.egg = egg
  return scene
}
