import { souvenir, costume, footwear, gizmo, object13 } from './expansion.js'
import { palette } from './data.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
export { T }
export const pi = Math.PI,
  sin = Math.sin,
  cos = Math.cos
export const group = (p, x = 0, y = 0, z = 0) => {
  let g = new T.Group()
  p.add(g)
  g.position.set(x, y, z)
  return g
}
const materials = new Map(),
  geo = new Map()
function shape(p, c, x, y, z, g) {
  if (!materials.has(c)) materials.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.8 }))
  let m = new T.Mesh(g, materials.get(c))
  p.add(m)
  m.position.set(x, y, z)
  m.castShadow = m.receiveShadow = true
  return m
}
function cached(k, fn) {
  if (!geo.has(k)) geo.set(k, fn())
  return geo.get(k)
}
export function box(p, c, x, y, z, w, h, d, r = 0) {
  let m = shape(
    p,
    c,
    x,
    y,
    z,
    r
      ? cached([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r))
      : cached('box', () => new T.BoxGeometry()),
  )
  if (!r) m.scale.set(w, h, d)
  return m
}
export function ball(p, c, x, y, z, a, b = a, d = a, n = 16) {
  let m = shape(
    p,
    c,
    x,
    y,
    z,
    cached('s' + n, () => new T.SphereGeometry(1, n, Math.max(6, (n * 0.65) | 0))),
  )
  m.scale.set(a, b, d)
  return m
}
export function cyl(p, c, x, y, z, top, bottom, h, n = 12) {
  let m = shape(
    p,
    c,
    x,
    y,
    z,
    cached('c' + [n, top / bottom], () => new T.CylinderGeometry(top / bottom, 1, 1, n)),
  )
  m.scale.set(bottom, h, bottom)
  return m
}
export function bake(root) {
  root.updateWorldMatrix(true, true)
  const inverse = root.matrixWorld.clone().invert(),
    arr = []
  root.traverse((m) => {
    if (!m.isMesh) return
    let g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()
    g.applyMatrix4(inverse.clone().multiply(m.matrixWorld))
    const colors = new Float32Array(g.attributes.position.count * 3)
    for (let i = 0; i < colors.length; i += 3) m.material.color.toArray(colors, i)
    g.setAttribute('color', new T.BufferAttribute(colors, 3))
    g.deleteAttribute('uv')
    arr.push(g)
  })
  root.clear()
  const m = new T.Mesh(mergeGeometries(arr), new T.MeshLambertMaterial({ vertexColors: true }))
  m.castShadow = m.receiveShadow = true
  root.add(m)
  return m
}
const ink = 0x17213b,
  cream = 0xfff8df,
  red = 0xfa2839,
  sun = 0xffb019,
  teal = 0x05bfcc
export const hats = ['Без шапки', 'Кепка', 'Ковбой', 'Пилот', 'Корона', 'Самурай']
export const scarves = [0xf9253c, 0x2172ff, 0xa737fa, 0x07c99c, 0xff8219, 0x334372]
export function chicken(parent, hat = 0, scarf = 0, hd = false, skin = {}) {
  let root = group(parent),
    body = group(root),
    feet = [],
    gun = group(body, -0.81, 1.08, 0.43)
  const n = hd ? 24 : 12,
    fur = 0xfffdf2
  function oval(c, x, y, z, a, b, d, r = 0) {
    let m = ball(body, c, x, y, z, a, b, d, n)
    m.rotation.z = r
    return m
  }
  for (let i of [-1, 1]) {
    let f = group(root, i * 0.32, 0.5, 0)
    feet.push(f)
    cyl(f, 0xff8f0b, 0, -0.2, 0, 0.088, 0.085, 0.38)
    ball(f, 0xff9d0b, 0, -0.36, 0.055, 0.185, 0.135, 0.23)
    for (let j of [-1, 0, 1])
      ball(f, 0xffa210, j * 0.119, -0.4, 0.225 - Math.abs(j) * 0.04, 0.094, 0.1, 0.22).rotation.y = j * 0.35
    if (skin.shoe >= 6) footwear(f, skin.shoe, i)
    else if (skin.shoe) {
      let c = [0, 0x2368ee, 0xac5440, 0xfb323e, 0x29c3e9, 0x5ca525][skin.shoe]
      box(f, c, 0, -0.283, 0.122, 0.52, 0.345, 0.706, 0.109)
      box(f, skin.shoe === 3 ? ink : cream, 0, -0.445, 0.13, 0.54, 0.11, 0.73, 0.053)
      cyl(f, skin.shoe === 2 ? cream : c, 0, -0.122, -0.01, 0.26, 0.23, 0.173)
      if (skin.shoe === 4) box(f, ink, 0, -0.497, 0.136, 0.07, 0.092, 0.776)
      if (skin.shoe === 5)
        for (let x of [-0.135, 0, 0.135])
          cyl(f, sun, x, -0.32, 0.497, 0.012, 0.075, 0.246).rotation.x = 1.57
    }
    bake(f)
  }
  for (let i = -1; i <= 1; i++)
    oval(0xfaf2d7, i * 0.22, 1.33, -0.77, 0.17, 0.48, 0.175, -i * 0.45).rotation.x = -0.8
  oval(fur, 0, 1.03, -0.06, 0.806, 0.785, 0.83)
  oval(cream, 0, 1.02, 0.37, 0.605, 0.621, 0.46)
  if (skin.suit >= 6) costume(body, skin.suit)
  else if (skin.suit) {
    let c = [0, 0x198dd9, red, 0x364479, 0xffbf14, 0x9a3ee2][skin.suit]
    oval(c, 0, 0.947, -0.033, 0.868, 0.721, 0.91)
    for (let j of [-1, 1]) oval(c, j * 0.775, 1.12, -0.01, 0.207, 0.324, 0.366)
    if (skin.suit === 4) for (let i of [0.8, 1.114]) cyl(body, ink, 0, i, -0.026, 0.918, 0.912, 0.125, 22)
    if (skin.suit === 3) {
      box(body, 0x182348, 0, 1, -0.925, 0.94, 0.736, 0.392, 0.1)
      for (let i of [-1, 0, 1]) box(body, teal, i * 0.24, 1, -1.13, 0.14, 0.362, 0.024)
    }
    if (skin.suit === 2) cyl(body, ink, 0, 0.907, -0.05, 0.916, 0.902, 0.17, 26)
    for (let y of [0.735, 1.03]) oval(sun, 0, y, 0.865, 0.081, 0.081, 0.063)
  }
  const band = skin.team ? (skin.team === 1 ? 0x1052ff : 0xff1622) : scarves[scarf]
  for (let i = 0; i < 2; i++)
    box(
      body,
      band,
      0.67 + i * 0.13,
      1.46 - i * 0.15,
      -0.55,
      0.33,
      0.15,
      0.98 - i * 0.13,
      0.065,
    ).rotation.set(0.23 - i * 0.23, -0.83, 0)
  oval(band, 0, 1.5, 0, 0.84, 0.253, 0.83)
  oval(band, 0, 1.365, 0.627, 0.39, 0.244, 0.204, -0.33)
  oval(fur, 0, 2.117, 0.04, 0.865, 0.806, 0.794)
  for (let i of [-1, 1]) {
    oval(fur, i * 0.44, 1.965, 0.298, 0.42, 0.394, 0.477)
    oval(0xff9b58, i * 0.531, 1.986, 0.727, 0.133, 0.05, 0.035, i * 0.15).rotation.y = i * 0.55
    oval(ink, i * 0.335, 2.203, 0.775, 0.111, 0.163, 0.072, -i * 0.022).rotation.y = i * 0.37
    oval(0xffffff, i * 0.335 - 0.017, 2.268, 0.84, 0.033, 0.039, 0.023)
    box(body, ink, i * 0.35, 2.41, 0.773, 0.365, 0.096, 0.083, 0.039).rotation.set(0, i * 0.36, i * 0.28)
  }
  oval(0xe82035, 0, 1.782, 0.818, 0.137, 0.193, 0.094, 0.22)
  oval(0xd96202, 0, 1.961, 0.862, 0.22, 0.115, 0.22)
  oval(sun, 0, 2.045, 0.866, 0.268, 0.124, 0.285)
  if (hat < 12)
    for (let i = -1; i <= 1; i++)
      oval(red, 0, 2.92 - (i ? 0.105 : 0), i * 0.302, 0.164, 0.366, 0.237).rotation.x = -0.36
  oval(fur, 0.793, 1.066, 0.2, 0.26, 0.38, 0.43, -0.29).rotation.x = -0.3
  for (let j = 0; j < 3; j++)
    oval(cream, 0.846, 0.895 + j * 0.063, 0.29 - j * 0.18, 0.18, 0.245, 0.125, 0.25)
  oval(fur, -0.94, 1.112, 0.119, 0.321, 0.346, 0.442)
  oval(fur, -1.03, 1.067, 0.551, 0.224, 0.244, 0.294)
  if (hat == 1) {
    oval(0x1363ed, 0, 2.69, 0.035, 0.812, 0.422, 0.78)
    oval(0xff3d3c, 0, 2.742, 0.682, 0.78, 0.073, 0.556)
    oval(cream, 0, 2.905, 0.703, 0.156, 0.132, 0.07)
  } else if (hat == 2) {
    cyl(body, 0xc9792a, 0, 2.737, 0.024, 1.09, 1.08, 0.089, 24)
    cyl(body, 0x99401e, 0, 2.988, 0, 0.527, 0.714, 0.52)
    cyl(body, ink, 0, 2.862, 0, 0.684, 0.728, 0.147)
    oval(sun, 0, 2.856, 0.712, 0.145, 0.145, 0.06)
  } else if (hat == 3) {
    oval(0x7b3821, 0, 2.63, 0, 0.844, 0.513, 0.788)
    box(body, 0x542524, 0, 2.682, 0.72, 1.39, 0.128, 0.09, 0.04)
    for (let i of [-1, 1]) {
      oval(0x804222, i * 0.805, 2.15, 0, 0.19, 0.41, 0.42)
      oval(sun, i * 0.321, 2.75, 0.727, 0.31, 0.234, 0.13)
      oval(0x1d4370, i * 0.321, 2.75, 0.774, 0.267, 0.192, 0.124)
      oval(0x6feedf, i * 0.36, 2.8, 0.883, 0.105, 0.04, 0.02, 0.57)
    }
  } else if (hat == 4) {
    cyl(body, sun, 0, 2.91, 0, 0.68, 0.622, 0.265)
    for (let i = 0; i < 8; i++) {
      let x = sin((i * pi) / 4),
        z = cos((i * pi) / 4)
      cyl(body, 0xffc91b, x * 0.6, 3.151, z * 0.6, 0.024, 0.237, 0.37, 4)
      ball(body, 0xffed51, x * 0.6, 3.33, z * 0.6, 0.066)
      ball(body, i % 2 ? teal : red, x * 0.681, 2.921, z * 0.681, 0.081)
    }
  } else if (hat === 5) {
    oval(ink, 0, 2.623, 0, 0.931, 0.61, 0.867)
    cyl(body, 0x27264a, 0, 2.643, 0, 0.816, 0.99, 0.14)
    for (let i of [-1, 1]) cyl(body, sun, i * 0.35, 2.96, 0.79, 0.023, 0.163, 1.09).rotation.z = -i * 0.75
    oval(red, 0, 2.718, 0.924, 0.155, 0.156, 0.089)
  }
  if (hat === 6 || hat === 11) {
    const c = hat === 6 ? red : 0x0fa661
    cyl(body, c, 0, 2.978, 0, 0.28, 0.796, 0.682, 24)
    oval(cream, 0, 2.688, 0, 0.853, 0.172, 0.832)
    oval(c, 0.23, 3.192, 0, 0.44, 0.199, 0.303, -0.33)
    oval(cream, 0.665, 3.038, 0, 0.181, 0.18, 0.181)
    if (hat === 11) oval(sun, 0, 2.91, 0.598, 0.102, 0.107, 0.099)
  }
  if (hat === 7 || hat === 9) {
    let col = hat === 7 ? 0x3e567b : 0x583988
    oval(col, 0, 2.698, 0, 0.86, 0.514, 0.816)
    if (hat === 7) {
      box(body, cream, 0, 2.735, 0.671, 1.264, 0.314, 0.322, 0.127)
      for (let i of [-1, 1]) box(body, col, i * 0.826, 2.31, 0.025, 0.278, 0.848, 0.683, 0.123)
    } else
      for (let i of [-1, 1]) {
        cyl(body, col, i * 0.551, 3, 0, 0.017, 0.336, 0.718, 4)
        cyl(body, 0xff9dcf, i * 0.551, 2.998, 0.146, 0.014, 0.19, 0.427, 4)
      }
  }
  if (hat === 8 || hat === 10) {
    let c = hat === 8 ? ink : cream
    cyl(body, c, 0, 2.699, 0.015, 0.88, 0.88, 0.104, 24)
    cyl(body, c, 0, 3.007, 0, 0.606, 0.607, 0.645, 24)
    cyl(body, hat === 8 ? red : 0xdef2ff, 0, 2.856, 0, 0.624, 0.624, 0.166, 24)
    if (hat === 10) for (let i of [-1, 0, 1]) oval(cream, i * 0.374, 3.214, 0, 0.434, 0.278, 0.602)
  }
  if (hat >= 12) souvenir(body, hat)
  body.remove(gun)
  bake(body)
  body.add(gun)
  // Cartoon paint popper
  function ring(c, z, r, l) {
    cyl(gun, c, 0, 0, z, r, r, l, 16).rotation.x = pi / 2
  }
  box(gun, ink, 0, -0.12, 0.025, 0.355, 0.49, 0.365, 0.065)
  box(gun, teal, 0, 0.032, 0.265, 0.571, 0.579, 0.899, 0.115)
  box(gun, ink, 0, 0.246, 0.243, 0.36, 0.176, 0.636, 0.055)
  ball(gun, cream, 0, 0.469, 0.245, 0.216, 0.28, 0.218)
  for (let i = 0; i < 3; i++)
    box(gun, ink, -0.284, 0.031, 0.13 + i * 0.107, 0.029, 0.18, 0.047).rotation.x = 0.18
  ring(ink, 0.699, 0.337, 0.186)
  ring(sun, 0.889, 0.295, 0.259)
  ring(ink, 1.024, 0.351, 0.158)
  ring(teal, 1.116, 0.292, 0.071)
  ring(0x102033, 1.158, 0.213, 0.03)
  ring(0x34faff, 1.178, 0.093, 0.017)
  gun.rotation.x = hd ? -0.21 : 0
  bake(gun)
  return { root, body, gun, feet }
}
export function crate(g, x, z, y = 0, w = 2, h = 2) {
  let f = group(g, x, y, z)
  box(f, 0xc47332, 0, h * 0.5, 0, w - 0.08, h - 0.09, w - 0.08)
  for (let d of [-1, 1]) {
    for (let t of [0, 1]) {
      box(f, 0xf5a54f, 0, 0.09 + t * (h - 0.18), d * (w / 2 - 0.055), w, 0.16, 0.122)
      box(f, 0xf5a54f, d * (w / 2 - 0.055), 0.09 + t * (h - 0.18), 0, 0.122, 0.16, w)
    }
    for (let v of [-1, 1])
      box(f, 0xe68c3c, d * (w / 2 - 0.084), h / 2, v * (w / 2 - 0.084), 0.168, h, 0.168)
    box(
      f,
      0xffb75c,
      0,
      h / 2,
      d * (w / 2 - 0.018),
      0.159,
      Math.hypot(w - 0.322, h - 0.32),
      0.077,
    ).rotation.z = 0.785
    box(
      f,
      0xffb75c,
      d * (w / 2 - 0.018),
      h / 2,
      0,
      0.077,
      Math.hypot(w - 0.322, h - 0.32),
      0.159,
    ).rotation.x = 0.785
  }
  return f
}
function tree(p, x, z, s) {
  let g = group(p, x, 0, z)
  g.scale.setScalar(s)
  cyl(g, 0x92502a, 0, 1, 0, 0.246, 0.39, 2.3, 7)
  for (let i = -1; i <= 1; i++)
    shape(
      g,
      [0x57b734, 0x88ce33, 0x67c02e][i + 1],
      i * 0.76,
      3.44 - Math.abs(i) * 0.78,
      i * 0.27,
      cached('tree', () => new T.DodecahedronGeometry(1.24)),
    ).scale.set(1, 1.24, 1)
}
function barn(p, x, z, s) {
  let g = group(p, x, 0, z)
  g.scale.setScalar(s)
  box(g, 0xe34031, 0, 1.565, 0, 5, 3.13, 4)
  for (let i = -6; i <= 6; i++) box(g, i % 2 ? 0xf05737 : 0xee4833, i * 0.38, 1.522, 2, 0.361, 3.03, 0.095)
  box(g, 0xd6312c, 0, 3.056, 0, 3.505, 3.505, 3.996).rotation.z = 0.785
  for (let i of [-1, 1]) {
    box(g, 0x263957, 1.33 * i, 4.217, 0, 3.987, 0.23, 4.69).rotation.z = -i * 0.785
    box(g, cream, 1.33 * i, 4.217, 2.361, 3.99, 0.224, 0.149).rotation.z = -i * 0.785
    box(g, cream, i * 2.445, 1.512, 2, 0.196, 3.08, 0.258)
    box(g, cream, i * 1.1, 1.129, 2.109, 0.135, 2.315, 0.17)
  }
  box(g, cream, 0, 2.273, 2.116, 2.37, 0.158, 0.18)
  box(g, 0xae3026, 0, 1.09, 2.074, 2.1, 2.18, 0.094)
  for (let i of [-1, 1]) box(g, cream, 0, 1.12, 2.15, 0.127, 2.946, 0.1).rotation.z = 0.785 * i
  box(g, cream, 0, 3.649, 2.016, 1.06, 1.054, 0.16)
  box(g, ink, 0, 3.649, 2.109, 0.84, 0.84, 0.087)
  box(g, cream, 0, 3.649, 2.16, 0.093, 0.9, 0.03)
  box(g, cream, 0, 3.649, 2.16, 0.9, 0.093, 0.03)
  return g
}
export function setupScene(menu, low, map = 0) {
  let scene = new T.Scene()
  let hemi = new T.HemisphereLight(0xfffaff, 0xffeddb, 1.74)
  scene.add(hemi)
  let sunLight = new T.DirectionalLight(0xffefd7, 2.14)
  sunLight.position.set(-7, 12, 6)
  scene.add(sunLight)
  sunLight.castShadow = true
  let size = menu ? 7 : 25
  Object.assign(sunLight.shadow.camera, {
    left: -size,
    right: size,
    top: size,
    bottom: -size,
    near: 0.1,
    far: 65,
  })
  if (!menu) sunLight.position.multiplyScalar(2.1)
  sunLight.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048)
  sunLight.shadow.bias = -0.00032
  sunLight.shadow.normalBias = 0.023
  let rim = new T.DirectionalLight(0xfff5df, 1.44)
  rim.position.set(1, 3, -5)
  scene.add(rim)
  scene.fog = new T.FogExp2(0xc8f3ff, menu ? 0.025 : 0.018)
  scene.background = new T.Color(0x6bcafa)
  let sky = new T.Mesh(
    new T.SphereGeometry(130, 24, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      vertexShader:
        'varying float h;void main(){h=position.y/130.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:
        'varying float h;void main(){gl_FragColor=vec4(mix(vec3(.79,.951,1.),vec3(.11,.635,.995),smoothstep(-.126,.31,h)),1.);}',
    }),
  )
  if (map) {
    sky.material.fragmentShader =
      'varying float h;void main(){gl_FragColor=vec4(mix(' +
      [
        null,
        'vec3(.99,.74,.79),vec3(.145,.26,.63)',
        'vec3(.39,.19,.62),vec3(.036,.024,.18)',
        'vec3(1.,.87,.6),vec3(.185,.604,.961)',
      ][map] +
      ',smoothstep(-.095,.27,h)),1.);}'
    scene.fog.color.set([0, 0xc0d5ff, 0x745aa5, 0xffd5a5][map])
  }
  scene.add(sky)
  let g = group(scene),
    randSeed = 311,
    rand = () => (randSeed = (randSeed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 32; i++) {
    let a = i * 2.4,
      r = menu ? 43 : 49
    ball(
      g,
      map ? [0, 0xa6c1ee, 0x534386, 0xce6540][map] : i % 2 ? 0x4abdaf : 0x72d299,
      sin(a) * r,
      -2,
      cos(a) * r,
      5 + rand() * 9,
      3 + rand() * 3,
      8,
      9,
    )
  }
  for (let i = 0; i < (map === 2 ? 0 : 23); i++) {
    let a = i * 2.4,
      x = sin(a) * 38,
      z = cos(a) * 38,
      y = 3 + rand() * 7
    for (let j = -1; j <= 1; j++)
      ball(
        g,
        0xffffff,
        x + cos(a) * j * 2.53,
        y - Math.abs(j),
        z - sin(a) * j * 2.53,
        3.13,
        j ? 1.09 : 2.28,
        2.82,
        10,
      )
  }
  const floor = box(scene, [0x83c938, 0xe2f3ff, 0x41497b, 0xf6be66][map], 0, -0.202, 0, 140, 0.4, 140)
  floor.castShadow = false
  const fence = (x, z, a, n) => {
    let f = group(g, x, 0, z)
    f.rotation.y = a
    for (let i = -n; i <= n; i++) box(f, 0xffe6ae, i * 1.98, 0.61, 0, 0.208, 1.236, 0.21)
    for (let h of [0.37, 0.887]) box(f, 0xfff2c9, 0, h, 0, n * 3.96, 0.181, 0.1)
  }
  if (map) landscape(scene, g, menu, map, rand)
  if (menu) {
    barn(g, -5.31, -12, 0.877).rotation.y = 0.38
    fence(2, -3.96, -0.09, 10)
    if (map === 1) {
      fir(g, -3.97, -3.64, 1.46)
      fir(g, 4.24, -3.35, 1.55)
      for (let j = 0; j < 20; j++) fir(g, rand() * 35 - 10, -13 - rand() * 12, 1 + rand() * 1.28)
      present(g, 2.74, -1.31, 1.24, 0xff3a54)
      present(g, 3.28, -0.38, 0.67, 0x2d98fe)
      snowman(g, -2.61, -1.98, 1.18)
    } else {
      for (let i = 0; i < 21; i++) tree(g, rand() * 35 - 10, -11 - rand() * 12, 0.46 + rand() * 0.45)
      tree(g, 7.43, -3.6, 1.14)
      tree(g, -5.37, -2, 0.7)
      crate(g, 3.515, -1.86, 0, 1.43, 1.43)
      crate(g, 4.94, -1.54, 0, 1.31, 1.31)
      cyl(g, 0xffcb37, -2.61, 0.516, -1.5, 0.67, 0.67, 1.032, 14)
      cyl(g, 0xffa923, -2.61, 0.516, -1.5, 0.69, 0.69, 0.133, 14)
    }
    let pad = group(g)
    let shadow = ball(scene, 0x522934, 0, 0.42, 0, 0.88, 0.015, 0.51)
    shadow.material.transparent = true
    shadow.material.opacity = 0.28
    shadow.castShadow = false
    cyl(pad, 0x763e28, 0, 0.119, 0, 2.11, 2.012, 0.238, 42)
    cyl(pad, 0xf7a247, 0, 0.264, 0, 2.152, 2.152, 0.18, 42)
    cyl(pad, 0x9b4927, 0, 0.358, 0, 2.12, 2.12, 0.013, 42)
    for (let i = -5; i <= 5; i++)
      box(
        pad,
        i % 2 ? 0xffbc65 : 0xffcb79,
        0,
        0.383,
        i * 0.356,
        2 * Math.sqrt(4.44 - (Math.abs(i) * 0.356 + 0.109) ** 2),
        0.061,
        0.344,
        0.024,
      )
    pad.rotation.y = 0.23
    if (!map) {
      // striped balloon
      let b = group(g, 8.51, 5.74, -18)
      for (let i = 0; i < 12; i++)
        ball(
          b,
          i % 2 ? 0xff534b : 0xfff3cf,
          0.835 * sin((i * pi) / 6),
          0,
          0.835 * cos((i * pi) / 6),
          0.54,
          1.53,
          0.54,
        )
      cyl(b, 0xf1632c, 0, -1.312, 0, 0.87, 0.342, 0.942)
      box(b, 0x854429, 0, -2.16, 0, 0.566, 0.4, 0.566)
      for (let i of [-1, 1]) cyl(b, ink, i * 0.253, -1.876, 0, 0.027, 0.027, 0.353)
    }
  } else if (!map) {
    for (let i = 0; i < 4; i++) {
      let a = (i * pi) / 2
      fence(19.2 * sin(a), 19.2 * cos(a), a, 10)
      barn(g, 23 * sin(a), 23 * cos(a), 1.45).rotation.y = a + pi
    }
    for (let i = 0; i < 64; i++) {
      let a = i * 2.4,
        r = 26 + rand() * 6
      tree(g, r * sin(a), r * cos(a), 1 + rand())
    }
    for (let i of [-1, 1]) for (let j of [-1, 1]) tree(g, 19 * i, 19 * j, 1.4)
    for (let i = 0; i < 4; i++) {
      let f = group(g)
      f.rotation.y = (i * pi) / 2
      // Festoon flags over the fence
      for (let j of [-1, 1]) cyl(f, 0x71442d, j * 10, 3.62, 18.86, 0.079, 0.126, 7.24)
      for (let j = -10; j < 10; j++) {
        let h = 5.81 + 0.013 * (j + 0.5) ** 2
        box(f, 0x734234, j + 0.5, h, 18.86, 1.08, 0.044, 0.036).rotation.z = 0.026 * (j + 0.5)
        let flag = cyl(
          f,
          [0xfc3445, 0xffea4b, 0x1297fa, 0xfff9d1][(j + 10) % 4],
          j + 0.5,
          h - 0.35,
          18.86,
          0.484,
          0.005,
          0.73,
          4,
        )
        flag.rotation.y = 0.3
        flag.rotation.z = 0.026 * (j + 0.5)
      }
      let tower = group(f, 12, 0, 26)
      cyl(tower, 0xffe6b2, 0, 3.32, 0, 1.6, 2.42, 6.64)
      cyl(tower, 0xe04436, 0, 7.63, 0, 0.08, 2.07, 2.43)
      for (let j = 0; j < 4; j++) {
        let vane = group(tower, 0, 6.2, -2.14)
        vane.rotation.z = 0.56 + (j * pi) / 2
        box(vane, 0x874325, 0, 2.17, 0, 0.154, 4.34, 0.153)
        box(vane, 0xfffdf1, 0.392, 2.77, 0, 0.68, 3.17, 0.1)
      }
      ball(tower, 0xd54727, 0, 6.2, -2.25, 0.44)
      box(f, 0xf6d787, 0, 0.006, 11, 5.21, 0.012, 16)
      box(f, 0xeac677, 0, 0.001, 11, 5.87, 0.01, 16)
      for (let j = 0; j < 28; j++)
        box(f, 0xf4c675, rand() * 5 - 2.5, 0.021, rand() * 14 + 4.4, 0.16 + rand() * 0.31, 0.004, 0.12)
    }
    cyl(g, 0xffdf8f, 0, 0.015, 0, 4.41, 4.41, 0.01, 24)
    cyl(g, 0xfff1ab, 0, 0.023, 0, 3.66, 3.66, 0.01, 24)
  }
  for (let i = 0; i < (map ? 0 : menu ? 295 : 370); i++) {
    let x = rand() * (menu ? 19 : 38) - (menu ? 7 : 19),
      z = rand() * (menu ? 14 : 38) - (menu ? 10 : 19)
    if (menu ? Math.hypot(x, z) < 2.21 : Math.min(Math.abs(x), Math.abs(z)) < 3) continue
    let s = rand() * 0.17 + 0.13
    for (let j = -1; j <= 1; j++)
      cyl(g, i % 2 ? 0x6fb630 : 0xbadd38, x + j * 0.058, s * 0.39, z, 0.002, 0.062, s, 4).rotation.z =
        -j * 0.477
    if (i % 6 === 0) {
      for (let k = 0; k < 5; k++)
        ball(
          g,
          i % 4 ? cream : 0xffac20,
          x + 0.087 * cos(k * 1.257),
          s + 0.087 * sin(k * 1.257),
          z,
          0.065,
          0.065,
          0.042,
          6,
        )
      ball(g, sun, x, s, z + 0.043, 0.067, 0.067, 0.04, 6)
    }
  }
  bake(g)
  return scene
}
function fir(root, x, z, s) {
  let g = group(root, x, 0, z)
  g.scale.setScalar(s)
  cyl(g, 0x7d442a, 0, 0.4, 0, 0.17, 0.22, 0.85)
  for (let i = 0; i < 3; i++) {
    cyl(g, 0x008074, 0, 1.04 + i * 0.58, 0, 0.01, 1 - i * 0.159, 1.39, 9)
    cyl(g, 0xe9f9ff, 0, 1.25 + i * 0.58, 0, 0.01, 0.867 - i * 0.146, 1.23, 9)
    for (let j = 0; j < 5; j++)
      ball(
        g,
        [red, sun, teal][(i + j) % 3],
        (0.873 - i * 0.14) * sin(j * 1.257),
        0.548 + i * 0.58,
        (0.873 - i * 0.14) * cos(j * 1.257),
        0.087,
        0.105,
        0.087,
        6,
      )
  }
  ball(g, sun, 0, 2.97, 0, 0.145, 0.2, 0.145, 8)
}
export function present(root, x, z, s, c) {
  let g = group(root, x, 0, z)
  g.scale.setScalar(s)
  box(g, c, 0, 0.44, 0, 1, 0.87, 1)
  box(g, c, 0, 0.845, 0, 1.063, 0.16, 1.063)
  for (let i = 0; i < 2; i++) {
    box(g, sun, 0, 0.47, 0, 0.176, 0.94, 1.075).rotation.y = (i * pi) / 2
    ball(g, sun, i ? 0.139 : -0.139, 0.993, 0, 0.184, 0.078, 0.109, 8).rotation.z = i ? 0.5 : -0.5
  }
  return g
}
function snowman(p, x, z, s) {
  let g = group(p, x, 0, z)
  g.scale.setScalar(s)
  ball(g, 0xe4f6ff, 0, 0.588, 0, 0.62, 0.627, 0.62, 14)
  ball(g, 0xffffff, 0, 1.358, 0, 0.476, 0.442, 0.46, 14)
  cyl(g, red, 0, 1.014, 0, 0.475, 0.501, 0.125)
  cyl(g, ink, 0, 1.738, 0, 0.471, 0.471, 0.081)
  cyl(g, ink, 0, 1.884, 0, 0.317, 0.32, 0.282)
  for (let j of [-1, 1]) ball(g, ink, j * 0.146, 1.421, 0.419, 0.055)
  cyl(g, 0xff750d, 0, 1.306, 0.56, 0.01, 0.1, 0.336).rotation.x = pi / 2
}
function landscape(scene, g, menu, map, r) {
  let winter = map === 1,
    moon = map === 2
  if (winter || moon) {
    let coords = []
    for (let i = 0; i < (menu ? 450 : 1250); i++) coords.push((r() - 0.5) * 47, r() * 18, (r() - 0.5) * 47)
    let geom = new T.BufferGeometry()
    geom.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
    let stars = new T.Points(
      geom,
      new T.PointsMaterial({
        color: 0xffffff,
        size: moon ? 0.042 : 0.069,
        opacity: 0.83,
        transparent: true,
      }),
    )
    scene.add(stars)
    scene.userData.snow = stars
    let orb = ball(
      g,
      moon ? 0xff7ac4 : 0xfff1cb,
      menu ? 8.21 : 12,
      menu ? 5.39 : 11,
      -24,
      moon ? 4.7 : 1.55,
      moon ? 4.7 : 1.55,
      moon ? 4.7 : 1.55,
      22,
    )
    if (moon) cyl(g, 0x76fdff, 12, 11, -24, 7, 7, 0.2, 48).rotation.z = 0.28
  }
  if (menu) {
    for (let i = -9; i < 17; i++) {
      let x = i * 0.8,
        y = 3.12 + 0.016 * x * x
      box(g, ink, x, y, -4.51, 0.835, 0.039, 0.037).rotation.z = 0.032 * x
      ball(
        g,
        [sun, 0xff2556, 0x22ffcf, 0xfffcf0][(i + 12) % 4],
        x,
        y - 0.128,
        -4.51,
        0.081,
        0.127,
        0.081,
        8,
      )
    }
    return
  }
  for (let i = 0; i < 4; i++) {
    let f = group(g)
    f.rotation.y = (i * pi) / 2
    box(f, winter ? 0x83afe0 : moon ? 0x222858 : 0xc4663d, 0, 0.369, 19.37, 39, 0.746, 0.62)
    box(f, winter ? 0xf9fcff : moon ? 0x18efff : 0xfbb466, 0, 0.765, 19.37, 39, 0.121, 0.68)
    if (winter) {
      for (let j = -4; j <= 4; j++) fir(f, j * 4, 24 + r() * 5, 1.3 + r() * 1.72)
      barn(f, 0, 23, 1.2).rotation.y = pi
      for (let j of [-1, 1]) snowman(f, j * 5, 20, 1.6)
    } else if (moon) {
      for (let j = -5; j <= 5; j++) {
        let h = 2 + r() * 13
        box(f, 0x2e3761, j * 4, h * 0.5, 25, 3.55, h, 4)
        for (let k = 1; k < h; k += 1.46)
          box(f, j % 2 ? 0x18eaff : 0xff6ac7, j * 4, k, 22.94, 2.74, 0.178, 0.14)
      }
    } else {
      for (let j = -5; j <= 5; j++) {
        let h = 3 + 9 * r()
        cyl(f, 0xc85937, j * 5, h / 2, 27, 2.26, 3.85, h, 7)
        cyl(f, 0xffae5f, j * 5, h * 0.75, 27, 2.7, 2.84, 0.64, 7)
        if (j % 2) {
          cyl(f, 0x389455, j * 3, 1.59, 21, 0.368, 0.4, 3.2, 9)
          box(f, 0x389455, j * 3 + 0.4, 1.54, 21, 1, 0.38, 0.43)
          cyl(f, 0x389455, j * 3 + 0.79, 1.883, 21, 0.23, 0.23, 0.969)
        }
      }
    }
  }
  if (moon)
    for (let j = -9; j <= 9; j++)
      for (let k = 0; k < 2; k++)
        box(g, 0x5586bf, k ? j * 2 : 0, 0.009, k ? 0 : j * 2, k ? 0.03 : 38, 0.012, k ? 38 : 0.03)
  else
    for (let j = 0; j < 160; j++)
      cyl(g, winter ? 0xc7e4ff : 0xe9a954, r() * 37 - 18.5, 0.008, r() * 37 - 18.5, 0.24, 0.25, 0.012, 6)
}
export function prop(root, b, map) {
  if (b.arch) return
  let g = group(root, b.x, 0, b.z),
    i = b.item
  g.rotation.y = (-(b.turn || 0) * pi) / 2
  const B = (...a) => box(g, ...a),
    C = (...a) => cyl(g, ...a),
    wood = 0xb96131,
    warm = 0xffb954
  if (i >= 28) object13(g, i)
  else if (i === undefined) {
    for (let y = 0; y < b.h; y += 2) {
      if (map === 1) {
        B(0x5fc5ef, 0, y + 0.947, 0, 1.97, 1.875, 1.97, 0.087)
        B(0xefffff, 0, y + 1.864, 0, 2, 0.254, 2, 0.078)
        for (let j of [-1, 1]) B(0xadeaff, j * 0.928, y + 0.93, 0, 0.067, 1.39, 1.993)
      } else if (map === 2) {
        B(0x1b2b58, 0, y + 1, 0, 1.98, 2, 1.98, 0.11)
        for (let h of [0.22, 1.76]) B(b.x * b.z < 0 ? 0xfd53dc : 0x34ddfd, 0, y + h, 0, 2, 0.108, 2)
        B(0x535e94, 0, y + 0.99, 0, 2, 0.917, 2)
      } else if (map === 3) {
        B(0xbe5432, 0, y + 1, 0, 2, 2, 2, 0.12)
        B(0xe17e3e, 0, y + 0.911, 0, 2.01, 0.416, 2.01)
        B(0xf8a653, 0, y + 1.87, 0, 2, 0.25, 2, 0.056)
      } else if (b.hay) {
        B(0xf9ac13, 0, 1 + y, 0, 1.98, 1.96, 1.98, 0.14)
        for (let x of [-0.51, 0.51]) B(0xbf6422, x, 1 + y, 0, 0.15, 1.99, 2.01, 0.04)
      } else crate(g, 0, 0, y)
    }
  } else if (i === 0) B(warm, 0, 0.08, 0, 1.95, 0.16, 0.68)
  else if (i === 1) {
    B(cream, 0, 1.35, 0, 1.99, 2.68, 0.22)
    for (let j = 0; j < 6; j++)
      for (let x of [-0.5, 0.5]) B(j % 2 ? 0xb04539 : 0xd66a48, x, 0.225 + j * 0.45, 0, 0.968, 0.42, 0.32)
  } else if (i === 2) {
    B(ink, 0, 0.069, 0, 1, 0.124, 0.49)
    B(ink, 0, 0.206, 0, 0.29, 0.326, 0.195)
    B(0x213257, 0, 0.828, 0, 1.68, 1.063, 0.258, 0.066)
    for (let j = 0; j < 6; j++)
      B([cream, sun, teal, red, 0x7f43e7, 0x2067fc][j], (j - 2.5) * 0.24, 0.829, 0, 0.24, 0.817, 0.266)
  } else if ([3, 4, 16].includes(i)) {
    const w = i === 4 ? 0.98 : 1.86,
      h = i === 3 ? 1 : 0.645,
      d = i === 16 ? 0.65 : 0.975
    B(warm, 0, h - 0.1, 0, w, 0.2, d)
    for (let x of [-1, 1])
      for (let z of [-1, 1]) B(wood, x * w * 0.391, h / 2, z * d * 0.36, 0.128, h, 0.128)
    if (i === 4) B(wood, 0, 1.07, -0.406, 0.96, 1, 0.15)
  } else if (i === 5 || i === 6) {
    B(i === 5 ? 0x623cb2 : wood, 0, 0.316, 0, 1.94, 0.63, 1.146, 0.09)
    B(i === 5 ? 0xa276ee : 0x46c9ff, 0, 0.61, 0, 1.95, 0.286, 1.213, 0.12)
    if (i === 5) B(0x734ddc, 0, 0.788, -0.47, 1.96, 0.97, 0.326, 0.098)
    else B(cream, -0.659, 0.78, 0, 0.55, 0.197, 1.06, 0.08)
  } else if (i === 7) {
    B(wood, 0, 1.18, 0, 1.66, 2.37, 1)
    for (let j of [-1, 1]) {
      B(warm, j * 0.38, 1.19, 0.491, 0.72, 2.12, 0.071)
      ball(g, ink, j * 0.126, 1.27, 0.552, 0.068)
    }
  } else if (i === 8) crate(g, 0, 0)
  else if (i === 9) {
    C(0xf35235, 0, 0.788, 0, 0.65, 0.65, 1.58)
    for (let h of [0.27, 1.29]) C(ink, 0, h, 0, 0.68, 0.68, 0.117)
  } else if (i === 10) {
    for (let j = -2; j <= 2; j++) B(cream, j * 0.42, 0.65, 0, 0.27, 1.3, 0.17)
    for (let j of [0.31, 0.96]) B(wood, 0, j, 0, 2, 0.154, 0.28)
  } else if (i === 11) {
    C(ink, 0, 1.23, 0, 0.07, 0.143, 2.46)
    B(sun, 0, 2.42, 0, 0.489, 0.523, 0.489)
    C(ink, 0, 2.71, 0, 0.081, 0.386, 0.218, 4)
  } else if (i === 12) fir(g, 0, 0, 1)
  else if (i === 13) snowman(g, 0, 0, 1)
  else if (i === 14) present(g, 0, 0, 1.36, red)
  else if (i === 15) {
    C(teal, 0, 0.099, 0, 1, 1, 0.191)
    C(ink, 0, 0.203, 0, 0.822, 0.822, 0.031)
  } else if (i === 18) {
    C(0xca6544, 0, 0.32, 0, 0.39, 0.27, 0.64)
    C(0x20ad69, 0, 1.34, 0, 0.17, 0.22, 1.66)
    for (const s of [-1, 1]) {
      B(0x20ad69, s * 0.26, 1.25 + s * 0.13, 0, 0.49, 0.21, 0.23)
      B(0x20ad69, s * 0.5, 1.43 + s * 0.13, 0, 0.21, 0.5, 0.23)
    }
    ball(g, red, 0, 2.13, 0, 0.14)
  } else if (i === 19) {
    B(ink, 0, 1.12, -0.16, 1.3, 2.24, 0.8)
    B(0x824fd8, 0, 2.19, 0, 1.3, 0.28, 1.08)
    B(teal, 0, 1.53, 0.26, 1.08, 0.81, 0.1)
    B(0xfc4591, 0, 0.94, 0.18, 1.26, 0.24, 0.71)
    for (let s of [-1, 1]) ball(g, s < 0 ? sun : cream, s * 0.3, 1.1, 0.38, 0.103)
    B(cream, 0, 1.54, 0.33, 0.15, 0.57, 0.07)
    B(cream, 0, 1.54, 0.33, 0.56, 0.14, 0.08)
  } else if (i === 20) {
    B(0x22b3df, 0, 0.74, 0, 1.86, 1.39, 0.86)
    for (let y of [0.09, 1.39]) B(ink, 0, y, 0, 1.92, 0.17, 0.93)
    for (let s of [-1, 1])
      for (let n of [-1, 1]) {
        ball(g, s === n ? sun : red, s * 0.37, 0.74 + s * 0.19, n * 0.445, 0.29, 0.15, 0.04)
        B(cream, s * 0.37 + 0.15, 0.77 + s * 0.19, n * 0.47, 0.056, 0.055, 0.04)
        B(teal, s * 0.73, 0.43, n * 0.44, 0.08, 0.56, 0.05)
      }
  } else if (i === 21) {
    B(ink, 0, 0.84, -0.19, 1.96, 1.63, 0.58)
    for (let i = 0; i < 14; i++) {
      B(cream, (i - 6.5) * 0.136, 0.93, 0.24, 0.127, 0.1, 0.48)
      if (i % 7 !== 2 && i % 7 !== 6) B(ink, (i - 6) * 0.136, 1.023, 0.15, 0.076, 0.1, 0.25)
    }
    B(sun, 0, 1.33, 0.115, 0.48, 0.12, 0.02)
  } else if (i === 22) {
    B(red, 0, 0.38, 0, 1.42, 0.74, 1.24, 0.14)
    B(0xff6365, 0, 0.99, -0.42, 1.41, 0.7, 0.41, 0.13)
    for (let s of [-1, 1]) B(0xcd2243, s * 0.56, 0.78, 0.08, 0.29, 0.44, 1, 0.1)
  } else if (i === 23) {
    C(cream, 0, 0.21, 0, 0.95, 0.81, 0.42, 20)
    C(0x22caff, 0, 0.425, 0, 0.82, 0.8, 0.03, 20)
    C(cream, 0, 0.79, 0, 0.16, 0.28, 0.8)
    C(cream, 0, 1.17, 0, 0.58, 0.21, 0.34)
    ball(g, 0x24b6ff, 0, 1.45, 0, 0.21)
    for (let n = 0; n < 8; n++)
      C(0x24b6ff, sin((n * pi) / 4) * 0.54, 0.89, cos((n * pi) / 4) * 0.54, 0.03, 0.056, 0.91)
  } else if (i === 24) {
    B(wood, 0, 1.2, -0.28, 1.9, 2.4, 0.1)
    for (let n = 0; n < 5; n++) {
      B(wood, 0, 0.06 + 0.57 * n, 0, 1.9, 0.12, 0.7)
      if (n !== 4)
        for (let k = 0; k < 8; k++)
          B(
            [sun, red, teal, cream, ink][(k + n) % 5],
            (k - 3.5) * 0.222,
            0.32 + 0.57 * n,
            0,
            0.199,
            0.37 + 0.038 * cos(k + n),
            0.51,
          )
    }
  } else if (i === 25) {
    C(wood, 0, 0.56, 0, 0.079, 0.12, 1.12)
    B(0x3280fa, 0, 1.29, 0, 0.86, 0.66, 1.08, 0.12)
    B(cream, 0, 1.33, 0.55, 0.57, 0.12, 0.04)
    B(red, 0.43, 1.52, 0, 0.08, 0.31, 0.29)
  } else if (i === 26) {
    B(0xff689e, 0, 0.51, 0, 1.95, 1, 1.28)
    B(cream, 0, 1.05, 0, 1.95, 0.15, 1.33)
    for (let s of [-1, 1]) C(ink, 0.84 * s, 1.63, -0.44, 0.05, 0.05, 1.15)
    for (let i = -3; i <= 3; i++) B(i % 2 ? red : cream, i * 0.28, 2.17, 0, 0.28, 0.22, 1.35)
    for (let i = -1; i <= 1; i++) {
      C(wood, i * 0.53, 1.18, 0, 0.23, 0.23, 0.13)
      C(sun, i * 0.53, 1.27, 0, 0.2, 0.2, 0.05)
    }
    ball(g, 0xff74b0, 0, 2.4, 0, 0.44, 0.25, 0.19)
  } else if (i === 27) {
    B(ink, 0, 0.061, 0, 0.86, 0.12, 0.86)
    C(0xfe6016, 0, 0.65, 0, 0.046, 0.36, 1.15)
    C(cream, 0, 0.64, 0, 0.179, 0.251, 0.25)
  } else {
    C(cream, 0, 1.744, 0, 0.506, 0.546, 3.46)
    for (let h of [0.122, 3.43]) B(warm, 0, h, 0, 1.36, 0.244, 1.36)
  }
}
export function gear(m, k) {
  if (m.weapon === k) return
  m.weapon = k
  let g = m.gun,
    c = palette[k]
  for (let mesh of g.children) {
    mesh.geometry.dispose()
    mesh.material.dispose()
  }
  g.clear()
  const B = (...a) => box(g, ...a),
    O = (...a) => ball(g, ...a),
    R = (col, x, y, z, r, h) => {
      let o = cyl(g, col, x, y, z, r, r, h)
      o.rotation.x = pi / 2
      return o
    }
  if (k >= 24) gizmo(g, k, c)
  else if (k >= 21) {
    O(ink, 0, 0, 0.27, 0.36, 0.33, 0.57)
    R(c, 0, 0, 0.79, 0.33, 0.41)
    if (k === 21)
      for (let j of [-1, 0, 1]) {
        R(cream, j * 0.271, 0, 1.03, 0.168, 0.34)
        O(c, j * 0.271, 0, 1.23, 0.14)
      }
    if (k === 22) {
      O(c, 0, 0, 1.14, 0.42)
      R(sun, 0, 0, 1.17, 0.43, 0.09)
    }
    if (k === 23)
      for (let j = 0; j < 7; j++)
        O(
          j % 2 ? sun : c,
          sin((j * 2 * pi) / 7) * 0.29,
          cos((j * 2 * pi) / 7) * 0.29,
          1.12,
          0.18,
          0.18,
          0.21,
        )
  } else if (k === 6) {
    for (let j = 0; j < 6; j++)
      O(j === 5 ? ink : sun, 0, 0.018 * (j - 2) ** 2, 0.232 * j, 0.16, 0.16, 0.214)
  } else if (k === 16) {
    O(sun, 0, 0, 0.358, 0.29, 0.294, 0.55)
    O(sun, 0, 0.168, 0.961, 0.214, 0.221, 0.214)
    O(red, 0, 0.392, 0.921, 0.066)
    O(red, 0, 0.137, 1.16, 0.11, 0.072, 0.126)
  } else if (k === 17) {
    R(ink, 0, 0, 0.355, 0.072, 0.943)
    R(0x374568, 0, 0, 1, 0.534, 0.163)
    R(ink, 0, 0, 1.1, 0.438, 0.046)
  } else if (k === 4) {
    B(cream, 0, 0, 0.487, 0.783, 0.664, 1.122, 0.205)
    for (let i of [-1, 1])
      for (let j of [-1, 1]) O(0xffcded, i * 0.347, j * 0.291, 0.934, 0.099, 0.111, 0.145)
  } else {
    B(ink, 0, -0.089, 0.062, 0.36, 0.48, 0.443, 0.071)
    B(c, 0, 0.019, 0.376, 0.544, 0.549, 0.941, 0.095)
    R(ink, 0, 0, 0.805, 0.309, 0.27)
    if (k === 11 || k === 9 || k === 19) {
      let n = k === 9 ? 2 : k === 19 ? 4 : 6
      for (let j = 0; j < n; j++) {
        let x = 0.19 * cos((j * pi * 2) / n),
          y = 0.19 * sin((j * pi * 2) / n)
        R(k === 19 ? palette[2 + j] : ink, x, y, 1.091, 0.102, 0.776)
        R(sun, x, y, 1.48, 0.091, 0.058)
      }
    } else if (k === 7 || k === 14) cyl(g, c, 0, 0, 1.042, 0.427, 0.186, 0.52).rotation.x = pi / 2
    else {
      R(ink, 0, 0, 1, 0.158, k === 10 ? 1.54 : 0.594)
      R(c, 0, 0, k === 10 ? 1.745 : 1.26, 0.207, 0.131)
      if (k === 10 || k === 8) R(ink, 0, 0.327, 0.527, 0.134, 0.541)
      if (k === 13) O(0x62be25, 0, 0, 1.092, 0.361)
      if (k === 2) O(cream, 0, 0.35, 0.393, 0.24, 0.31, 0.248)
      if (k === 15 || k === 20) for (let z of [0.891, 1.033, 1.173]) R(0x38ffff, 0, 0, z, 0.238, 0.068)
    }
  }
  bake(g).castShadow = false
}
