import { box, ball, cyl, group, T } from './art.js'
const ink = 0x172842,
  milk = 0xfff9df,
  yellow = 0xffc42c,
  red = 0xf73844,
  blue = 0x1b72da,
  aqua = 0x21e6ea,
  green = 0x50c559,
  pink = 0xff71a7,
  plum = 0x7738cc,
  wood = 0xb36132,
  brown = 0x643a36,
  ember = 0xff651a,
  metal = 0x6a83a4
const P = Math.PI,
  tau = P * 2,
  sides = [-1, 1]
function kit(g) {
  const B = (...a) => box(g, ...a),
    O = (...a) => ball(g, ...a),
    C = (...a) => cyl(g, ...a)
  function ring(c, x, y, z, r, w, flat = false) {
    const m = new T.Mesh(new T.TorusGeometry(r, w, 7, 24), new T.MeshLambertMaterial({ color: c }))
    m.position.set(x, y, z)
    if (flat) m.rotation.x = P / 2
    g.add(m)
    return m
  }
  function spokes(count, f) {
    for (let j = 0; j < count; j++) {
      let a = (tau * j) / count
      f(Math.cos(a), Math.sin(a), a, j)
    }
  }
  return { B, C, O, ring, spokes }
}
export function souvenir(body, k) {
  const { B, C, O, ring, spokes } = kit(body)
  const cap = (c) => O(c, 0, 2.77, 0, 0.83, 0.49, 0.79)
  const jewel = (c) => O(c, 0, 2.84, 0.77, 0.15, 0.15, 0.07)
  switch (k) {
    case 12:
      C(milk, 0, 2.98, 0, 0.87, 0.7, 0.54, 24)
      C(ink, 0, 2.72, 0, 0.752, 0.756, 0.18, 22)
      O(ink, 0, 2.63, 0.65, 0.7, 0.066, 0.49)
      ring(yellow, 0, 2.96, 0.81, 0.103, 0.038)
      B(yellow, 0, 2.87, 0.811, 0.045, 0.24, 0.055)
      B(yellow, 0, 2.78, 0.811, 0.27, 0.055, 0.05)
      break
    case 13:
      ring(wood, 0, 2.85, 0, 0.59, 0.274, true)
      ring(pink, 0, 2.97, 0, 0.59, 0.25, true)
      spokes(
        16,
        (x, z, a, j) =>
          (B([yellow, blue, milk, aqua][j % 4], x * 0.64, 3.2, z * 0.64, 0.075, 0.05, 0.151).rotation.y =
            a * 3),
      )
      break
    case 14:
    case 19: {
      let fox = k === 14
      cap(fox ? ember : milk)
      for (const i of sides) {
        if (fox) {
          C(ember, 0.544 * i, 3.21, 0, 0.018, 0.34, 0.82, 4).rotation.z = -i * 0.29
          C(pink, 0.55 * i, 3.17, 0.145, 0.013, 0.21, 0.56, 4).rotation.z = -i * 0.29
        } else {
          O(ink, i * 0.603, 3.16, 0, 0.31, 0.32, 0.19)
          O(ink, i * 0.36, 2.92, 0.672, 0.163, 0.182, 0.056)
        }
      }
      jewel(ink)
      break
    }
    case 15:
      C(ink, 0, 2.99, 0, 0.36, 0.91, 0.81, 9)
      C(ember, 0, 3.39, 0, 0.4, 0.48, 0.21, 9)
      for (let i of [-1, 0, 1])
        O(i === 0 ? yellow : red, i * 0.171, 3.57, 0, 0.14, i === 0 ? 0.37 : 0.22, 0.15).rotation.z =
          -i * 0.4
      break
    case 16:
      cap(brown)
      for (let i of sides) {
        O(brown, 0.786 * i, 2.48, 0, 0.15, 0.35, 0.27)
        ring(yellow, i * 0.34, 2.88, 0.75, 0.245, 0.073)
        O(blue, i * 0.34, 2.88, 0.76, 0.237, 0.235, 0.109)
        O(milk, 0.35 * i, 2.98, 0.86, 0.08, 0.04, 0.021)
      }
      break
    case 17:
      cap(red)
      for (let i of sides) {
        C(red, 0.32 * i, 3.23, 0.25, 0.056, 0.075, 0.54)
        O(milk, i * 0.32, 3.46, 0.25, 0.179)
        O(ink, i * 0.32, 3.45, 0.407, 0.07)
        for (let n of [-1, 1]) O(red, 1 * i + n * 0.086, 3.03, 0, 0.12, 0.29, 0.2).rotation.z = -n * 0.53
      }
      break
    case 18:
      C(plum, 0, 2.71, 0, 1.04, 1.04, 0.13, 22)
      C(plum, 0, 3.29, 0, 0.05, 0.74, 1.24, 18)
      C(yellow, 0, 2.89, 0, 0.63, 0.74, 0.19)
      O(yellow, 0, 3.94, 0, 0.155)
      jewel(aqua)
      break
    case 20:
      cap(green)
      for (let j = -2; j < 3; j++) C(yellow, 0, 3.27 - 0.057 * j * j, j * 0.31, 0.018, 0.213, 0.43, 5)
      for (let i of sides) O(milk, 0.39 * i, 2.76, 0.73, 0.11, 0.21, 0.1)
      break
    case 21:
      cap(0x9be62c)
      for (let i of sides) {
        B(ink, 0.443 * i, 3.29, 0, 0.068, 0.62, 0.077).rotation.z = -i * 0.45
        O(aqua, i * 0.57, 3.56, 0, 0.14)
        O(ink, 0.32 * i, 2.91, 0.713, 0.162, 0.117, 0.047)
      }
      break
    case 22:
      ring(ink, 0, 2.43, 0, 0.875, 0.111)
      for (let i of sides) {
        O(plum, i * 0.854, 2.39, 0, 0.224, 0.36, 0.365)
        C(aqua, 0.996 * i, 2.39, 0, 0.246, 0.246, 0.14, 18).rotation.z = P / 2
      }
      for (let i = -2; i <= 2; i++)
        B(i % 2 ? aqua : pink, 0.137 * i, 2.89, 0.776, 0.074, 0.39 - 0.129 * Math.abs(i), 0.07)
      break
    case 23:
      cap(green)
      spokes(
        12,
        (x, y, a) => (O(yellow, x * 0.417, 3.13 + y * 0.412, 0.345, 0.33, 0.15, 0.123).rotation.z = a),
      )
      O(brown, 0, 3.13, 0.53, 0.355, 0.355, 0.153)
      break
    case 24:
      O(milk, 0, 2.77, 0, 1.01, 0.22, 1)
      O(red, 0, 3.02, 0, 1.029, 0.54, 1.021)
      spokes(8, (x, z, a) => O(milk, x * 0.81, 3.28, z * 0.81, 0.162, 0.16, 0.154))
      O(milk, 0, 3.55, 0, 0.23, 0.054, 0.23)
      break
    case 25:
      for (let j = -3; j <= 3; j++)
        O(
          j % 2 ? 0x9d88ff : 0x50e4df,
          j * 0.2,
          3.055 - Math.abs(j) * 0.076,
          0,
          0.228,
          0.67,
          0.273,
        ).rotation.z = -j * 0.288
      ring(yellow, 0, 2.71, 0, 0.726, 0.098, true)
      O(milk, 0, 2.857, 0.767, 0.23)
      break
    case 26:
      C(yellow, 0, 2.85, 0, 0.86, 0.748, 0.336, 14)
      C(ink, 0, 2.734, 0, 0.762, 0.74, 0.15)
      O(yellow, 0, 3.328, 0, 0.477, 0.645, 0.477)
      O(milk, -0.154, 3.51, 0.428, 0.079, 0.152, 0.036)
      for (let i of sides)
        for (let j = 0; j < 3; j++)
          O(milk, 0.56 * i + 0.15 * i * j, 3.192 - 0.14 * j, 0, 0.47, 0.12, 0.186).rotation.z = i * 0.55
      break
  }
}
export function costume(body, k) {
  const { B, O, C, ring, spokes } = kit(body)
  const c = [
    0x2354b8, 0xffaed5, 0xf73759, 0x432847, 0x6a4132, 0x14798d, 0x593184, 0x222334, 0x389640, 0x272354,
    0x864be0, 0x12675b, 0xd95634, 0x0cafab, 0xffaa09,
  ][k - 6]
  const accent = [
    milk,
    aqua,
    0xffde74,
    ember,
    milk,
    yellow,
    0xffac20,
    green,
    yellow,
    aqua,
    0xff59b1,
    0x79ca2d,
    milk,
    0xd38dfd,
    ink,
  ][k - 6]
  O(c, 0, 0.95, -0.03, 0.916, 0.742, 0.948)
  for (let i of sides) {
    O(c, 0.79 * i, 1.053, -0.16, 0.27, 0.38, 0.483)
    O(accent, 0.84 * i, 1.179, -0.21, 0.25, 0.128, 0.449)
  }
  const belt = (color, h = 0.92) => C(color, 0, h, -0.024, 0.94, 0.941, 0.13, 28)
  const stripe = (color, angle) => {
    for (let i of sides) B(color, 0, 0.978, i * 0.912, 0.114, 0.83, 0.087).rotation.z = angle
  }
  switch (k) {
    case 6:
      for (let y of [0.735, 1.01, 1.211]) belt(milk, y)
      B(blue, 0, 1.148, -0.968, 0.746, 0.49, 0.096)
      break
    case 7:
      for (let i of sides) {
        O(pink, 0.294 * i, 1, -0.971, 0.348, 0.227, 0.162).rotation.z = i * 0.38
        B(aqua, 0.24 * i, 0.772, -0.977, 0.2, 0.39, 0.083).rotation.z = i * 0.43
      }
      O(milk, 0, 1, -1.136, 0.16)
      break
    case 8:
      stripe(milk, 0.58)
      stripe(0x431d54, -0.58)
      belt(yellow, 0.865)
      for (let i of sides)
        B(pink, 0.216 * i, 0.899, -1.056, 0.413, 0.303, 0.165, 0.052).rotation.z = i * 0.27
      break
    case 9:
      for (let i of [-1, 0, 1]) {
        B(ember, 0.328 * i, 1, -0.958, 0.157, 0.742, 0.15).rotation.z = i * 0.468
        O(yellow, 0.339 * i, 1.18, -1.021, 0.096)
      }
      belt(ember, 0.78)
      break
    case 10:
      stripe(wood, 0.48)
      B(brown, 0, 1, -0.966, 0.88, 0.79, 0.457, 0.087)
      for (let i of sides) B(yellow, 0.235 * i, 1, -1.193, 0.114, 0.76, 0.047)
      break
    case 11:
      for (let i of sides) {
        C(yellow, 0.281 * i, 1, -1.04, 0.205, 0.211, 0.92)
        C(ink, 0.281 * i, 1.49, -1.04, 0.094, 0.15, 0.16)
        C(ink, 0.281 * i, 0.873, -1.04, 0.223, 0.223, 0.187)
      }
      stripe(ink, 0)
      break
    case 12:
      C(plum, 0, 0.82, -0.18, 0.85, 1.09, 0.92, 18)
      belt(yellow)
      ring(yellow, 0, 0.89, -1.181, 0.218, 0.048)
      O(aqua, 0, 0.89, -1.19, 0.114)
      break
    case 13:
      O(milk, 0, 1, 0.697, 0.546, 0.54, 0.265)
      for (let i of sides) {
        C(green, 0.19 * i, 1, -0.954, 0.116, 0.116, 1.37).rotation.z = i * 0.29
        O(0xa6ed30, 0.516 * i, 1.54, -1, 0.27, 0.105, 0.1).rotation.z = i * 0.54
      }
      break
    case 14:
      for (let i of sides) {
        O(green, 0.7 * i, 1.208, -0.802, 0.63, 0.196, 0.23).rotation.z = i * 0.44
        for (let j = 0; j < 3; j++)
          C(yellow, i * (0.56 + 0.21 * j), 1.27 + 0.107 * j, -0.9, 0.024, 0.135, 0.44, 5)
      }
      for (let j = 0; j < 3; j++)
        C(green, 0, 0.98 - j * 0.24, -1.16 + j * 0.07, 0.04, 0.19, 0.54).rotation.x = -1.52
      break
    case 15:
      B(ink, 0, 1, -0.949, 0.97, 0.78, 0.26, 0.06)
      for (let i of [-1, 0, 1]) B(i ? aqua : pink, i * 0.234, 0.99, -1.09, 0.108, i ? 0.411 : 0.585, 0.053)
      belt(aqua)
      break
    case 16:
      for (let j = -2; j <= 2; j++)
        for (let n = 0; n < 3; n++)
          B([yellow, pink, aqua][(j + 3 + n) % 3], 0.175 * j, 0.73 + n * 0.18, -0.984, 0.151, 0.152, 0.076)
      stripe(pink, 0.45)
      break
    case 17:
      for (let i of sides) {
        B(wood, 0.286 * i, 1, -0.952, 0.135, 0.757, 0.105).rotation.z = i * 0.13
        B(yellow, i * 0.273, 0.901, -1.036, 0.15, 0.15, 0.134)
      }
      B(0x7b4028, 0, 0.752, -1.031, 0.798, 0.345, 0.083)
      for (let i of [-1, 0, 1])
        O(green, i * 0.126, 1.06, -1.089, 0.091, 0.215, 0.072).rotation.z = -i * 0.47
      break
    case 18:
      spokes(9, (x, z, a, j) => O(milk, 0.876 * x, j % 2 ? 0.83 : 1.04, 0.965 * z, 0.129))
      belt(milk, 0.667)
      break
    case 19:
      for (let j = -2; j <= 2; j++)
        for (let n = 0; n < 3; n++)
          O([plum, pink, aqua][n], j * 0.164, 1.2 - 0.17 * n, -1.016 + 0.12 * n, 0.125, 0.165, 0.08)
      for (let i of sides) O(aqua, i * 0.245, 0.58, -1.05, 0.31, 0.105, 0.21).rotation.z = i * 0.44
      break
    case 20:
      belt(ink)
      for (let i of sides) {
        B(ink, 0.177 * i, 1.119, -1.039, 0.106, 0.5, 0.062).rotation.z = -i * 0.526
        O(yellow, 0, 0.84, i * 1.014, 0.226, 0.226, 0.094)
        O(milk, 0, 0.84, i * 1.088, 0.124, 0.121, 0.046)
      }
      break
  }
}
export function footwear(g, k, i) {
  const { O, B, C } = kit(g)
  let c = [aqua, plum, wood, ink, metal, pink, yellow][k - 6]
  B(c, 0, -0.294, 0.129, 0.538, 0.342, 0.763, 0.103)
  B(k === 9 ? ember : milk, 0, -0.448, 0.12, 0.562, 0.1, 0.76, 0.05)
  if (k === 6) O(aqua, 0, -0.411, 0.572, 0.29, 0.096, 0.438)
  if (k === 7) for (let z of [-0.115, 0.34]) C(yellow, 0, -0.437, z, 0.137, 0.137, 0.581).rotation.z = P / 2
  if (k === 8) for (let z of [0.154, 0.392]) B(brown, 0, -0.176, z, 0.556, 0.152, 0.122, 0.04)
  if (k === 9)
    for (let n = 0; n < 3; n++)
      B(ember, 0.27 * i, -0.237, 0.22 * n - 0.12, 0.045, 0.193, 0.088).rotation.x = 0.34
  if (k === 10) {
    C(ink, 0.22 * i, -0.222, -0.275, 0.152, 0.181, 0.476).rotation.x = P / 2
    O(aqua, 0.22 * i, -0.21, -0.51, 0.148, 0.125, 0.136)
  }
  if (k === 11) {
    for (let n of sides) {
      O(pink, n * 0.131, -0.034, 0.36, 0.065, 0.187, 0.066)
      O(ink, n * 0.092, -0.251, 0.507, 0.035)
    }
    O(milk, 0, -0.223, -0.267, 0.128)
  }
  if (k === 12)
    for (let j = 0; j < 3; j++)
      B(milk, i * 0.272, -0.264, j * 0.126, 0.048, 0.207, 0.061).rotation.x = 0.426
}
export function gizmo(g, k, c) {
  const { O, B, C, ring, spokes } = kit(g)
  const tube = (col, x, y, z, r, h) => {
    let o = C(col, x, y, z, r, r, h)
    o.rotation.x = P / 2
    return o
  }
  B(ink, 0, -0.14, 0.127, 0.308, 0.494, 0.32, 0.056)
  tube(ink, 0, 0, 0.234, 0.311, 0.536)
  tube(c, 0, 0, 0.459, 0.339, 0.368)
  if (k === 24) {
    O(aqua, 0, 0.29, 0.31, 0.252, 0.291, 0.394)
    tube(blue, 0, 0, 0.869, 0.228, 0.491)
    tube(yellow, 0, 0, 1.11, 0.26, 0.13)
  }
  if (k === 25) {
    tube(milk, 0, 0, 0.928, 0.15, 0.685)
    O(pink, 0, 0.17, 1.013, 0.366)
    ring(milk, 0, 0.17, 1.016, 0.366, 0.053, true)
  }
  if (k === 26) {
    tube(wood, 0, 0, 0.79, 0.139, 0.56)
    spokes(5, (x, y, a) => (O(pink, x * 0.29, y * 0.29, 1.052, 0.239, 0.132, 0.17).rotation.z = a))
    O(yellow, 0, 0, 1.106, 0.196)
  }
  if (k === 27) {
    tube(red, 0, 0, 0.856, 0.31, 0.565)
    for (let i of sides)
      for (let j = 0; j < 3; j++)
        O(
          j === 0 ? yellow : ember,
          i * (0.29 + j * 0.133),
          0.134 + j * 0.091,
          0.64 - j * 0.134,
          0.105,
          0.252,
          0.41,
        ).rotation.x = 0.68
    ring(yellow, 0, 0, 1.14, 0.279, 0.079)
  }
  if (k === 28) {
    C(aqua, 0, 0, 0.962, 0.506, 0.19, 0.73, 16).rotation.x = P / 2
    ring(milk, 0, 0, 1.331, 0.501, 0.064)
    spokes(3, (x, y, a) => (O(blue, x * 0.213, y * 0.213, 1.29, 0.21, 0.083, 0.061).rotation.z = a))
  }
  if (k === 29)
    for (let i of sides) {
      B(ink, i * 0.189, 0, 0.86, 0.28, 0.31, 0.833)
      B(i > 0 ? pink : aqua, i * 0.189, 0, 1.24, 0.301, 0.348, 0.21)
      B(milk, i * 0.187, 0, 1.357, 0.146, 0.15, 0.052)
    }
  if (k === 30) {
    tube(milk, 0, 0, 0.895, 0.071, 0.693)
    for (let i of sides) C(red, i * 0.12, 0, 1.055, 0.365, 0.365, 0.149).rotation.z = 1.57
    O(yellow, 0, 0, 0.625, 0.223)
  }
  if (k === 31)
    for (let j = 0; j < 4; j++) ring(j % 2 ? ink : aqua, 0, 0, 0.672 + j * 0.181, 0.25 + j * 0.084, 0.05)
  if (k === 32) {
    tube(plum, 0, 0, 0.907, 0.204, 0.701)
    spokes(
      5,
      (x, y, a) => (C(yellow, x * 0.253, y * 0.253, 1.035, 0.005, 0.255, 0.544, 5).rotation.z = a - 1.57),
    )
    O(milk, 0, 0, 1.121, 0.173)
  }
  if (k === 33) {
    for (let j = 0; j < 5; j++) ring(j % 2 ? milk : pink, 0, 0, 0.62 + j * 0.141, 0.243, 0.054)
    tube(ink, 0, 0, 1.265, 0.385, 0.157)
    tube(pink, 0, 0, 1.364, 0.363, 0.066)
  }
  if (k === 34) {
    for (let j = 0; j < 3; j++) O(green, 0, 0.329, 0.33 + j * 0.233, 0.166)
    tube(green, 0, 0, 0.938, 0.181, 0.812)
    tube(0x2d8537, 0, 0, 1.299, 0.213, 0.176)
  }
  if (k === 35) {
    ;[red, ember, yellow, green, aqua, plum].forEach((col, j) =>
      tube(col, 0, 0, 0.624 + j * 0.136, 0.27 + 0.018 * j, 0.142),
    )
    O(milk, 0, 0, 1.361, 0.237)
  }
}
export function object13(g, k) {
  const { O, B, C, ring, spokes } = kit(g)
  switch (k) {
    case 28:
      C(wood, 0, 1.37, 0, 0.172, 0.31, 2.74)
      for (let y of [0.5, 1.2, 1.9, 2.6]) C(brown, 0, y, 0, 0.316 - y * 0.046, 0.316 - y * 0.046, 0.073)
      spokes(9, (x, z, a, j) => {
        let l = O(
          j % 2 ? 0x209657 : green,
          x * 0.65,
          2.96 + (j % 3) * 0.131,
          z * 0.65,
          0.834,
          0.137,
          0.322,
          8,
        )
        l.rotation.order = 'YXZ'
        l.rotation.y = -a
        l.rotation.z = -(j % 3) * 0.246
      })
      for (let i of sides) O(brown, 0.265 * i, 2.62, 0.175, 0.239)
      break
    case 29:
      B(wood, 0, 0.55, 0, 1.8, 1.1, 1.154, 0.1)
      B(ink, 0, 0.77, 0, 1.85, 0.136, 1.192)
      B(yellow, 0, 0.732, 0.621, 0.33, 0.406, 0.099)
      for (let i of sides) B(yellow, i * 0.62, 0.619, 0, 0.14, 1.23, 1.19, 0.04)
      O(brown, 0, 0.78, 0.689, 0.063)
      break
    case 30:
      C(wood, 0, 1.1, 0, 0.068, 0.084, 2.24)
      C(ink, 0, 0.09, 0, 0.21, 0.328, 0.18)
      C(red, 0, 2.26, 0, 0.098, 0.966, 0.52)
      spokes(6, (x, z, a) =>
        O(milk, x * 0.499, 2.272, z * 0.499, 0.51, 0.069, 0.152).rotation.set(0, -a, -0.524, 'YXZ'),
      )
      break
    case 31:
      for (let i of sides) for (let z of sides) B(wood, 0.422 * i, 0.282, z * 0.66, 0.12, 0.554, 0.14)
      B(milk, 0, 0.56, 0.091, 1.033, 0.123, 1.7)
      for (let i of [-1, 0, 1]) {
        B(i ? blue : milk, i * 0.314, 0.69, 0.316, 0.311, 0.101, 1.32)
        B(i ? blue : milk, i * 0.314, 0.922, -0.599, 0.311, 0.126, 0.861).rotation.x = 0.739
      }
      break
    case 32:
      B(ink, 0, 0.093, 0, 1.18, 0.18, 0.51)
      ring(red, 0, 0.817, 0, 0.527, 0.184)
      spokes(
        4,
        (x, y, a) => (B(milk, x * 0.52, 0.817 + y * 0.52, 0, 0.41, 0.268, 0.391, 0.052).rotation.z = a),
      )
      break
    case 33:
      C(milk, 0, 1, 0, 0.092, 0.09, 1.94)
      C(pink, 0, 2.132, 0, 0.698, 0.698, 0.32, 20).rotation.x = P / 2
      for (let j = 0; j < 28; j++) {
        let t = j * 0.421
        O(milk, Math.sin(t) * t * 0.051, 2.13 + Math.cos(t) * t * 0.051, 0, 0.092, 0.09, 0.221, 8)
      }
      break
    case 34:
      for (let j of [0, 1, 2]) {
        let r = 0.891 - j * 0.207
        C(j === 1 ? pink : 0xffe6cc, 0, 0.25 + 0.47 * j, 0, r, r, 0.49, 20)
        C(0xff4783, 0, 0.446 + 0.47 * j, 0, r + 0.01, r + 0.01, 0.103, 20)
      }
      O(red, 0, 1.59, 0, 0.187)
      break
    case 35:
      C(0xe69449, 0, 0.749, 0, 0.534, 0.048, 1.498, 9)
      O(pink, 0, 1.686, 0, 0.622)
      O(milk, 0, 2.116, 0, 0.372)
      break
    case 36:
      B(brown, 0, 1.04, 0, 1.552, 2.081, 0.241)
      for (let x of [-1, 0, 1])
        for (let n = 0; n < 4; n++) B(0x9b593d, 0.51 * x, 0.267 + n * 0.52, 0, 0.468, 0.48, 0.42, 0.074)
      break
    case 37:
      C(milk, 0, 0.793, 0, 0.079, 0.062, 1.586)
      for (let j = 0; j < 3; j++)
        O(j === 1 ? 0xff94d4 : 0xffbedf, 0, 1.26 + j * 0.394, 0, 0.74 - j * 0.062, 0.562, 0.714 - j * 0.052)
      break
    case 38:
      C(brown, 0, 0.954, 0, 0.158, 0.288, 1.911)
      spokes(6, (x, z, a, j) =>
        O(
          j % 2 ? 0xff7caa : 0xffb5c3,
          x * 0.588,
          2.297 + 0.217 * (j % 3),
          z * 0.539,
          0.746,
          0.628,
          0.689,
          9,
        ),
      )
      O(0xffc2dd, 0, 2.885, 0, 0.739, 0.58, 0.716, 9)
      break
    case 39:
      B(metal, 0, 0.197, 0, 0.93, 0.394, 0.91)
      C(ink, 0, 0.9, 0, 0.208, 0.306, 1.19, 7)
      B(0xffdd84, 0, 1.789, 0, 0.71, 0.793, 0.696)
      for (let i of sides) for (let j of sides) B(ink, 0.329 * i, 1.801, 0.329 * j, 0.097, 0.832, 0.098)
      for (let y of [1.37, 2.21]) B(ink, 0, y, 0, 1.117, 0.181, 1.125)
      C(metal, 0, 2.408, 0, 0.057, 0.69, 0.271, 4).rotation.y = 0.785
      break
    case 40:
      for (let i of sides) {
        B(ink, 0.712 * i, 0.21, 0, 0.414, 0.421, 0.434)
        B(red, 0.712 * i, 1.4, 0, 0.238, 2.713, 0.232)
      }
      for (let y of [2.171, 2.685]) B(red, 0, y, 0, 1.907, 0.202, 0.361)
      B(ink, 0, 2.865, 0, 1.986, 0.156, 0.512)
      B(yellow, 0, 2.399, 0, 0.298, 0.507, 0.439)
      break
    case 41:
      for (let i of [-1, 0, 1]) {
        let h = i === 0 ? 3.29 : 2.464
        C(0x338844, i * 0.386, h / 2, 0.21 * i, 0.142, 0.144, h, 9)
        for (let n = 1; n < 5; n++) C(0x98d34c, i * 0.386, (n * h) / 4, 0.21 * i, 0.162, 0.162, 0.096, 9)
        O(green, 0.492 * i, h * 0.791, 0.215 * i, 0.143, 0.4, 0.113).rotation.z = i * 0.55
      }
      break
    case 42:
      C(metal, 0, 0.143, 0, 0.969, 0.932, 0.29, 14)
      C(0x33bfef, 0, 0.272, 0, 0.818, 0.808, 0.138)
      O(green, 0.361, 0.362, 0.199, 0.23, 0.041, 0.201)
      O(pink, 0.399, 0.416, 0.172, 0.096)
      break
    case 43:
      for (let j of [-1, 0, 1]) {
        let x = j * 0.51,
          h = j ? 1.287 : 2.219
        C(j ? plum : aqua, x, h / 2, 0, 0.366, 0.284, h, 6)
        C(j ? pink : 0x9dffff, x, h + 0.298, 0, 0.005, 0.365, 0.603, 6)
      }
      break
    case 44:
      B(ink, 0, 0.864, 0, 1.76, 1.722, 1.24)
      B(ember, 0, 0.909, 0.656, 1.08, 0.729, 0.102)
      for (let i = -2; i < 3; i++) B(metal, i * 0.242, 0.905, 0.712, 0.078, 0.782, 0.083)
      B(metal, 0, 1.788, 0, 1.86, 0.284, 1.346)
      break
    case 45:
      spokes(9, (x, z, a) => O(metal, x * 0.57, 0.21, z * 0.57, 0.233, 0.22, 0.239, 8))
      for (let i of [-1, 0, 1])
        C(i ? ember : yellow, i * 0.212, 0.745, 0, 0.021, 0.291, i ? 0.847 : 1.393, 7).rotation.z = -i * 0.4
      break
    case 46:
      for (let i = 0; i < 3; i++) {
        B([wood, red, 0x297488][i], 0, 0.56 + 1.141 * i, 0, 1.099, 1.12, 1.122)
        for (let j of sides) B(ink, j * 0.24, 0.705 + 1.141 * i, 0.572, 0.207, 0.197, 0.08)
        B(yellow, 0, 0.42 + 1.141 * i, 0.57, 0.316, 0.157, 0.128)
      }
      break
    case 47:
      C(0xffdea6, 0, 1.12, 0, 0.403, 0.715, 2.24)
      C(red, 0, 2.585, 0, 0.035, 0.614, 0.728)
      B(brown, 0, 0.464, 0.57, 0.398, 0.92, 0.19)
    case 48:
      if (k === 48) C(metal, 0, 0.712, 0, 0.12, 0.199, 1.445)
      for (let i = 0; i < 4; i++) {
        let a = (i * P) / 2 + 0.63
        B(
          k === 47 ? milk : blue,
          0.45 * Math.cos(a),
          (k === 47 ? 2.283 : 1.544) + 0.45 * Math.sin(a),
          k === 47 ? 0.698 : 0.14,
          0.983,
          0.205,
          0.157,
        ).rotation.z = a
      }
      O(yellow, 0, k === 47 ? 2.283 : 1.544, k === 47 ? 0.822 : 0.23, 0.173)
      break
    case 49:
      B(metal, 0, 0.952, 0, 1.168, 0.836, 0.894)
      B(ink, 0, 1.915, 0, 1.319, 0.83, 1, 0.11)
      for (let i of sides) {
        B(aqua, i * 0.32, 1.971, 0.52, 0.245, 0.21, 0.089)
        B(ink, 0.322 * i, 0.25, 0, 0.317, 0.56, 0.408)
        B(red, 0.719 * i, 1, 0, 0.194, 0.716, 0.438)
      }
      B(yellow, 0, 1, 0.463, 0.437, 0.29, 0.084)
      break
    case 50:
      for (let i of [-1, 0, 1]) O(milk, i * 0.527, 0.421, 0, 0.451, i ? 0.335 : 0.524, 0.663)
      break
    case 51:
      C(milk, 0, 1.516, 0, 0.444, 0.443, 1.822)
      C(red, 0, 2.809, 0, 0.012, 0.462, 0.814)
      for (let i of sides) B(red, i * 0.461, 0.609, 0, 0.236, 1.171, 0.37).rotation.z = i * 0.218
      O(blue, 0, 1.851, 0.389, 0.205, 0.205, 0.126)
      C(ink, 0, 0.48, 0, 0.268, 0.404, 0.365)
      break
  }
}
