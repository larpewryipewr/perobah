// Fixed collision footprints. The renderer and simulation use these same dimensions.
export function plan(map) {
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
