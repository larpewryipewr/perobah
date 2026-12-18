// Fixed collision footprints. The renderer and simulation use these same dimensions.
export function plan(map) {
  if (map >= 10) return tourPlan(map)
  const a = []
  function put(x, z, w, d, h, c, kind) {
    a.push({ arch: true, x, z, w, d, h, c, kind })
  }
  if (map === 7) {
    // Four wings, a cross-shaped hall and an open skylight.
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        put(6 * i, 9 * j, 8, 0.52, 5.4, 0xffe6be, 'facade')
        put(10 * i, 5.5 * j, 0.5, 7, 5.4, 0x93d8e4, 'side')
        put(2.6 * i, 5 * j, 0.4, 4, 4.35, 0xecc583, 'wall')
        put(7 * i, 1.7 * j, 3.8, 0.4, 4.35, 0x7fcacc, 'wall')
        put(7 * i, 6 * j, 3, 1.6, 1.26, i === j ? 0xf35263 : 0x26b4c8, 'couch')
        put(i * 15, j * 10, 3.2, 2.1, 1.6, 0x258773, 'hedge')
        put(i * 14, j * 4, 1.2, 1.2, 3.8, 0x9b4835, 'tree')
      }
  } else if (map === 8) {
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        put(i * 6, j * 4, 6, 2.6, 3, i === j ? 0xec584b : 0x14b7b8, 'cargo')
        put(i * 13, j * 7, 2.6, 6, 3, 0x3c73c9, 'cargo')
        put(i * 4, j * 12, 2.6, 2.6, 2.4, 0xf5ab46, 'crate')
        put(i * 10, j * 14, 2, 2, 1.8, 0xf9cb72, 'crate')
      }
    put(0, 0, 3.4, 3.4, 6.2, 0xfaf2d6, 'beacon')
  } else if (map === 9) {
    for (let j = 0; j < 8; j++) {
      const t = ((j + 0.5) * Math.PI) / 4
      put(Math.cos(t) * 11, Math.sin(t) * 11, 2.1, 2.1, 4 + (j % 2) * 2, 0x384480, 'tower')
      put(Math.cos(t) * 5, Math.sin(t) * 5, 1.85, 1.85, 1.55, 0x6546a2, 'pad')
    }
    for (let i of [-1, 1]) for (let j of [-1, 1]) put(13 * i, 13 * j, 4.4, 1.4, 2.3, 0x323365, 'tower')
  }
  return a
}

export const hiddenEggs = [
  [14, -14],
  [-15, 9],
  [0, -13],
  [13, 2],
  [-13, -11],
]
export function tourPlan(m) {
  const a = []
  const put = (kind, x, z, w, d, h, c) => a.push({ arch: true, kind, x, z, w, d, h, c })
  for (const i of [-1, 1])
    for (const j of [-1, 1]) {
      if (m === 10) {
        put(28, i * 9, j * 10, 1.22, 1.22, 5.6)
        put(29, i * 13, j * 7, 2.7, 1.74, 1.78)
        put('rock', i * 6, j * 4, 4.4, 2.8, 2.3, 0xf1a756)
        put('rock', i * 3, j * 12, 2.7, 2.6, 1.24, 0xffd675)
        put('dock', i * 13, j * 3, 1.8, 4, 1.46, 0x964d37)
      }
      if (m === 11) {
        put(33, i * 13, j * 11, 2.4, 0.74, 4.8)
        put(34, i * 5.7, j * 6.4, 4.1, 4.1, 3.98)
        put(35, i * 10, j * 3, 2.38, 2.38, 4.66)
        put('candy', i * 4.5, j * 12, 5, 1.42, 1.52, i * j > 0 ? 0x55d6e5 : 0xff87a8)
        put(36, i * 14, j * 7, 2.62, 0.73, 3.55)
      }
      if (m === 12) {
        put(38, i * 11, j * 8, 1.47, 1.47, 5.63)
        put(39, i * 7, j * 12, 1.4, 1.4, 3.12)
        put('screen', i * 6.4, j * 4, 5.72, 0.59, 2.758, 0xffdfad)
        put('pillar', i * 3, j * 9, 0.74, 0.74, 5.51, 0xed3b31)
        put(41, i * 14, j * 3, 2.26, 1.26, 5.2)
      }
      if (m === 13) {
        put(43, i * 9, j * 8, 2.69, 1.9, 4.55)
        put('basalt', i * 5, j * 11, 4.65, 3, 2.35, 0x43354d)
        put('basalt', i * 5.2, j * 2.7, 2.48, 4.99, 3.32, 0x402c4e)
        put(46, i * 14.1, j * 10, 1.53, 1.53, 4.74)
        put('basalt', i * 14, j * 5, 4.1, 1.94, 1.48, 0x554263)
      }
      if (m === 14) {
        put(51, i * 9, j * 5, 2.06, 2.06, 5.33)
        put('hangar', i * 5, j * 11, 3.3, 4.46, 2.72, 0x369acc)
        put('hangar', i * 13, j * 8, 4.2, 2.2, 1.71, 0xff8a2c)
        put(48, i * 12, j * 2, 2.5, 1.45, 3.46)
        put(50, i * 4.6, j * 5, 3.21, 2.19, 1.64)
      }
    }
  if (m === 10) put(46, 0, 0, 1.9, 1.9, 5.84)
  if (m === 11) put(37, 0, 0, 2.87, 2.73, 5)
  if (m === 12) for (let i of [-1, 1]) put(39, i * 3, 0, 1.5, 1.5, 3.25)
  if (m === 13) put('basalt', 0, 0, 3.4, 3.4, 1.81, 0x634455)
  if (m === 14) for (let i of [-1, 1]) put('hangar', i * 3, 0, 3.3, 2.5, 2.18, 0xed4452)
  return a
}
