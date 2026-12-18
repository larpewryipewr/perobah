import { furniture, impact, damageItem } from './furniture.js'
import { plan } from './places.js'
import { capacity, hatsList, suits, boots } from './data.js'
import { isCity, dimension, collideCity, nearby } from './district.js'
import { size } from './data.js'
const { hypot, abs, min, max, sin, cos, random, PI } = Math
export const clamp = (v, l, h) => max(l, min(h, v))
export const obstacles = []
for (let i = 0; i < 4; i++) {
  let a = (i * PI) / 2
  for (let [x, z, n] of [
    [4, 4, 2],
    [6, 4, 1],
    [9, 0, 1],
    [11, 0, 1],
    [14, 9, 2],
    [14, 11, 1],
    [8, 12, 1],
    [3, 15, 1],
    [-5, 10, 1],
  ]) {
    let X = Math.round(x * cos(a) + z * sin(a)),
      Z = Math.round(z * cos(a) - x * sin(a))
    obstacles.push({ x: X, z: Z, h: n * 2, hay: x === 9 || x === 11 || x === 8 || x === 14 })
  }
}
export function layout(map) {
  if (map >= 7 && !isCity(map)) return plan(map)
  if (isCity(map)) return Object.assign([], { city: map })
  if (!map) return obstacles.slice()
  let boxes = []
  let coords = [
    [],
    [
      [4, 0, 1],
      [6, 0, 1],
      [8, 0, 2],
      [10, 6, 1],
      [10, 8, 2],
      [10, 10, 1],
      [4, 12, 1],
      [6, 12, 1],
      [14, 4, 2],
    ],
    [
      [2, 2, 1],
      [4, 2, 2],
      [6, 2, 1],
      [12, 4, 2],
      [12, 6, 2],
      [12, 8, 2],
      [8, 10, 1],
      [4, 14, 1],
      [6, 14, 2],
      [8, 14, 1],
    ],
    [
      [2, 6, 2],
      [2, 8, 2],
      [2, 10, 1],
      [6, 4, 1],
      [8, 4, 2],
      [10, 4, 2],
      [12, 4, 1],
      [14, 10, 1],
      [14, 12, 2],
      [8, 14, 2],
      [6, 14, 1],
    ],
  ][map]
  for (let i = 0; i < 4; i++)
    for (let [x, z, n] of coords) {
      let a = (i * PI) / 2
      boxes.push({
        x: Math.round(x * cos(a) + z * sin(a)),
        z: Math.round(z * cos(a) - x * sin(a)),
        h: n * 2,
      })
    }
  return boxes
}
export const giftSpots = [
  [0, 10],
  [0, -10],
  [-10, 0],
  [10, 0],
  [0, 0],
]
const spots = [
  [0, 16],
  [0, -16],
  [16, 0],
  [-16, 0],
  [11, 13],
  [-11, -13],
  [11, -13],
  [-11, 13],
  [6, 16],
  [-6, 16],
  [6, -16],
  [-6, -16],
  [16, -6],
  [-16, 6],
  [16, 6],
  [-16, -6],
  [0, 8],
  [0, -8],
  [8, 0],
  [-8, 0],
]
const dist = (a, b) => hypot(a.x - b.x, a.z - b.z)
export function block(x, y, z, boxes, r = 0.01) {
  return (
    (boxes.city && collideCity(x, y, z, r, boxes.city)) ||
    boxes.find(
      (o) => abs(o.x - x) < (o.w || 2) / 2 + r && abs(o.z - z) < (o.d || 2) / 2 + r && y < o.h - 0.002,
    )
  )
}
function sight(a, b, s) {
  let n = Math.ceil(dist(a, b) * 2)
  for (let i = 0; i <= n; i++) {
    let t = i / n,
      x = a.x + (b.x - a.x) * t,
      z = a.z + (b.z - a.z) * t
    if (block(x, a.y + 1 + (b.y - a.y) * t, z, s.boxes) || s.fog.some((f) => hypot(f.x - x, f.z - z) < 2.8))
      return false
  }
  return true
}
function spawn(s, p) {
  let best = -1,
    spot = spots[0]
  for (let [x, z] of spots) {
    if (block(x, 0, z, s.boxes, 0.5)) continue
    let d =
      min(45, ...s.players.filter((o) => o !== p && o.hp > 0).map((o) => dist(o, { x, z }))) +
      0.7 * random()
    if (d > best) {
      best = d
      spot = [x, z]
    }
  }
  if (s.players.length === 0) spot = spots[0]
  let [x, z] = spot
  Object.assign(p, {
    x,
    z,
    y: 0,
    vy: 0,
    a: Math.atan2(-x, z),
    pitch: 0.13,
    hp: 100,
    rest: 0,
    sleep: false,
    wait: 0,
    shield: 2,
    cd: 0.22,
    egg: 0,
    smoke: 0,
    run: 0,
    hurt: 0,
    hit: 0,
    regen: 0,
    life: p.life + 1,
    heat: 0,
    hot: false,
    spin: 0,
    charge: 0,
    chill: 0,
    mag: capacity[0],
    stock: capacity.slice(),
    loading: -1,
    reload: 0,
    vx: 0,
    vz: 0,
    hook: null,
    aim: false,
    kick: 0,
  })
}
export function addPlayer(s, id, name, hat, bot = false, skin = {}) {
  if (s.players.length >= s.limit || (s.players.length >= 6 && !bot && s.players.some((o) => o.bot))) {
    const k = s.players.map((o) => o.bot).lastIndexOf(true)
    if (k < 0) return
    s.players.splice(k, 1)
  }
  let p = {
    id,
    name:
      String(name || 'Гость')
        .replace(/[^a-zа-я0-9ё_ -]/gi, '')
        .trim()
        .slice(0, 12) || 'Гость',
    hat: Number.isInteger(hat) && hat >= 0 && hat < hatsList().length ? hat : 0,
    suit: Number.isInteger(skin.suit) ? clamp(skin.suit, 0, suits().length - 1) : 0,
    shoe: Number.isInteger(skin.shoe) ? clamp(skin.shoe, 0, boots().length - 1) : 0,
    team: s.teams
      ? s.players.filter((o) => o.team === 1).length <= s.players.filter((o) => o.team === 2).length
        ? 1
        : 2
      : 0,
    gifts: 0,
    score: 0,
    bot,
    life: 0,
    gear: bot
      ? []
      : [
          0,
          ...Array.from({ length: capacity.length - 1 }, (_, i) => i + 1).filter(
            (k) => Array.isArray(skin.owned) && skin.owned.includes(300 + k),
          ),
        ],
    drone: !bot && skin.drone === 1 && Array.isArray(skin.owned) && skin.owned.includes(401) ? 1 : 0,
    level: clamp(Math.floor((Number(skin.xp) || 0) / 100) + 1, 1, 9999),
    role: 0,
    delivered: 0,
    saying: 0,
    speech: 0,
    travel: 0,
    battery: 12,
    gun: 0,
    scarf: [0, 1, 2, 3, 4, 5].find((i) => !s.players.some((o) => o.scarf === i)) ?? s.players.length % 6,
  }
  spawn(s, p)
  s.players.push(p)
  if (s.duel && s.players.length === 2) {
    s.time = 180
    for (let o of s.players) {
      o.score = 0
      spawn(s, o)
    }
  }
  return p
}
export function bots(s) {
  if (s.duel || s.rp) return
  for (let i = 0; s.players.length < 6; i++)
    if (!s.players.some((p) => p.id === '@' + i))
      addPlayer(s, '@' + i, ['Перчик', 'Кекс', 'Флэш', 'Пончик', 'Клюв', 'Сырок'][i], (i % 5) + 1, true)
}
export function start(id, profile, sandbox, map = 0, teams = false, mode = 0) {
  if (mode === 4) sandbox = true
  let s = {
    duel: mode === 3,
    rp: mode === 4,
    limit: mode === 3 ? 2 : 15,
    edge: dimension(map) / 2,
    players: [],
    shots: [],
    fog: [],
    fx: [],
    feed: [],
    time: 180,
    boxes: layout(map),
    map,
    teams,
    points: [0, 0, 0],
    traps: [],
    marks: [],
    revision: 0,
    damageRev: 0,
    sandbox,
    over: false,
    seq: 0,
  }
  addPlayer(s, id, profile.name, profile.hat, false, profile)
  if (!sandbox) bots(s)
  return s
}
export function construct(s, p, item = 8, rotate = 0, preview = false) {
  if (!Number.isInteger(item) || !size[item]) return 'invalid'
  const x = Math.round((p.x + sin(p.a) * 3) / 2) * 2,
    z = Math.round((p.z - cos(p.a) * 3) / 2) * 2
  if (max(abs(x), abs(z)) > s.edge - 2) return 'За границей арены'
  if (isCity(s.map) && collideCity(x, 0, z, 1, s.map)) return 'Место занято'
  let i = s.boxes.findIndex((o) => o.x === x && o.z === z)
  if (i >= 0) {
    if (s.boxes[i].arch) return 'Место занято'
    if (preview) return { ...s.boxes[i], erase: true }
    s.boxes.splice(i, 1)
    s.revision++
    return 'Блок убран'
  }
  if (
    s.players.some((o) => abs(o.x - x) < 1.49 && abs(o.z - z) < 1.49) ||
    spots.some(([u, v]) => x === u && z === v)
  )
    return 'Место занято'
  let [w, h, d] = size[item],
    turn = (Math.round(p.a / (PI / 2)) + (rotate | 0)) & 3
  if (turn % 2) [w, d] = [d, w]
  if (s.boxes.length >= 110) return 'Лимит объектов'
  if (s.boxes.some((b) => abs(b.x - x) < ((b.w || 2) + w) / 2 && abs(b.z - z) < ((b.d || 2) + d) / 2))
    return 'Место занято'
  if (preview) return { x, z, h, w, d, item, turn }
  const hp = Math.round(
    (item === 1 ? 220 : [0, 2, 4, 12, 16].includes(item) ? 60 : 110) * (s.mod?.strength || 1),
  )
  s.boxes.push({
    uid: s.revision + 1,
    hp,
    maxHp: hp,
    x,
    z,
    h,
    w,
    d,
    item,
    turn,
    ...(item === 2 ? { tv: s.revision + 1, on: false } : {}),
  })
  s.revision++
  return 'Блок поставлен'
}
function brain(s, p) {
  let targets = s.players
    .filter((q) => q !== p && q.hp > 0 && (!p.team || q.team !== p.team))
    .sort((a, b) => dist(p, a) - dist(p, b))
  let q = targets.find((q) => dist(p, q) < 24 && sight(p, q, s)),
    see = !!q
  q = q || targets[0]
  if (!q) return {}
  let x = q.x - p.x,
    z = q.z - p.z,
    d = hypot(x, z),
    phase = s.time + p.scarf * 8
  let a = Math.atan2(x, -z),
    diff = Math.atan2(sin(a - p.a), cos(a - p.a))
  let jitter = 0.087 * sin(phase * 3.1) + 0.055 * sin(phase * 5.7)
  return {
    a: p.a + clamp(diff + jitter, -0.086, 0.086),
    pitch: Math.atan2(p.y - q.y + 0.13, d),
    x: (see ? 0.63 : 1) * sin(phase * 1.41),
    z: see ? clamp((d - 6) / 5, -0.7, 1) : 1,
    jump: !!block(p.x + sin(a), p.y, p.z - cos(a), s.boxes, 0.39),
    fire: see && abs(diff) < 0.21 && p.shield < 0.85,
  }
}
function hurt(s, q, b, d) {
  let p = s.players.find((p) => p.id === b.id)
  if (q.hp <= 0 || q.shield > 0 || p === q || (p?.team && p.team === q.team)) return
  if (
    q.gun === 17 &&
    p &&
    [0, 1, 4, 6, 8, 9, 10, 11, 20].includes(b.k) &&
    (p.x - q.x) * sin(q.a) - (p.z - q.z) * cos(q.a) > 0
  )
    d *= 0.5
  q.hp = max(0, q.hp - d)
  q.hurt = 0.23
  q.regen = 5
  if (p) p.hit = 0.16
  if (!q.hp) {
    q.wait = 2.4
    if (p) {
      p.score++
      if (p.team) s.points[p.team]++
    }
    s.feed.unshift({ msg: (p?.name || 'Гость') + '  ›  ' + q.name, ttl: 3.3 })
    s.feed.length = min(4, s.feed.length)
    s.fx.push({ x: q.x, y: q.y + 1, z: q.z, ttl: 0.55, k: 90, n: ++s.seq })
  }
}
const cooldown = [
  0.165, 0.46, 1.36, 10, 0.093, 0.076, 0.52, 0.73, 0.147, 1.58, 1.22, 0.065, 0.09, 1, 0.76, 0.53, 0.2, 0.39,
  2.8, 1.38, 0.54, 0.44, 0.63, 0.85, 0.226, 0.59, 0.63, 0.94, 1.17, 0.306, 1.08, 1.37, 1.61, 1.73, 0.107,
  0.678,
]
const enemy = (p, q) => p !== q && q.hp > 0 && (!p.team || p.team !== q.team)
function fx(s, k, o, t = 0.21, extra = {}) {
  let f = { x: o.x, y: o.y, z: o.z, k, ttl: t, span: t, n: ++s.seq, ...extra }
  s.fx.push(f)
  return f
}
function line(s, p, t, k, d = 0.125) {
  if (k !== 14) damageItem(s, t.target, k === 10 ? 88 : k === 9 ? 12 : k === 5 ? 8 : 24)
  return fx(s, k, { x: p.x, y: p.y + 1.17, z: p.z }, d, { to: [t.x, t.y, t.z], owner: p.id })
}
function push(q, a, speed, h) {
  q.vx = sin(a) * speed
  q.vz = -cos(a) * speed
  q.vy = h
}
export function trace(s, p, k, a, v, len) {
  const X = sin(a),
    Z = -cos(a),
    dy = -Math.tan(v),
    base = p.y + 2.35
  let target,
    end = len,
    hits = []
  if (k !== 20) {
    for (let o of isCity(s.map) ? [...s.boxes, ...nearby(p.x, p.z, len, s.map)] : s.boxes) {
      let l = (o.x - (o.w || 2) / 2 - p.x) / (X || 1e-8),
        r = (o.x + (o.w || 2) / 2 - p.x) / (X || 1e-8)
      let b = (o.z - (o.d || 2) / 2 - p.z) / (Z || 1e-8),
        f = (o.z + (o.d || 2) / 2 - p.z) / (Z || 1e-8)
      let t = max(0.03, min(l, r), min(b, f)),
        t2 = min(max(l, r), max(b, f))
      if (dy < 0) t = max(t, (o.h - base) / dy)
      if (o.base) {
        if (dy > 0) t = max(t, (o.base - base) / dy)
        else if (base + dy * t < o.base) continue
      }
      if (t <= t2 && t < end && base + t * dy <= o.h + 0.001) {
        end = t
        target = o
      }
    }
    if (dy < 0) end = min(end, -base / dy)
  }
  for (let q of s.players) {
    if (!enemy(p, q)) continue
    let x = q.x - p.x,
      z = q.z - p.z,
      t = x * X + z * Z,
      h = base + t * dy - q.y
    let pad = k === 9 ? 0.06 : 0.23
    if (t > 0 && t < end && abs(x * Z - z * X) < 0.53 + pad && h > -0.06 && h < 2.01 + pad)
      hits.push({ q, t, head: h > 1.17 })
  }
  hits.sort((a, b) => a.t - b.t)
  if (k !== 20 && k !== 35 && hits.length) {
    hits.length = 1
    end = hits[0].t
  }
  return {
    target: !hits.length && base + end * dy >= -0.01 ? target : null,
    hits,
    x: p.x + X * end,
    y: base + end * dy,
    z: p.z + Z * end,
  }
}
function shoot(s, p, k, a, v, velocity, gravity, ttl = 2, variant = 0) {
  s.shots.push({
    x: p.x,
    y: p.y + 1.2,
    z: p.z,
    vx: sin(a) * velocity * cos(v),
    vz: -cos(a) * velocity * cos(v),
    vy: -sin(v) * velocity,
    id: p.id,
    k,
    gravity,
    variant,
    ttl,
    n: ++s.seq,
  })
}
function fire(s, p, k) {
  let a = p.a,
    v = p.pitch
  p.shield = 0
  p.cd = p.bot ? 0.42 + random() * 0.23 : cooldown[k]
  p.kick = k === 8 ? 0.106 : 0.05
  if (!p.bot && capacity[k]) {
    p.mag = --p.stock[k]
    if (!p.mag) {
      p.loading = k
      p.reload = k === 6 ? 1.6 : 1.22
    }
  }
  if (k >= 24) {
    const projectile = (angle, tilt, speed, gravity, life = 1.5) =>
      shoot(s, p, k, a + angle, v + tilt, speed, gravity, life)
    if (k === 24) projectile(0, -0.055, 24, 3)
    if (k === 25) projectile(0, -0.11, 18, 4, 2)
    if (k === 26) for (let i = -2; i <= 2; i++) projectile(0.127 * i, -0.041 + 0.01 * Math.abs(i), 21, 1)
    if (k === 27) projectile(0, -0.21, 16, 8, 2.4)
    if (k === 34) projectile(0, -0.025, 29, 1, 1.22)
    if (k === 28 || k === 31 || k === 33) {
      const radius = k === 31 ? 6.6 : k === 28 ? 7.2 : 3.7
      if (k === 33) p.vy = 13
      if (k === 28) push(p, a + PI, 4.7, 2.16)
      for (const q of s.players) {
        if (!enemy(p, q) || q.shield || dist(p, q) > radius || !sight(p, q, s)) continue
        const angle = Math.atan2(q.x - p.x, p.z - q.z)
        if (k === 28 && cos(angle - a) < 0.68) continue
        hurt(s, q, { id: p.id, k }, k === 33 ? 38 : k === 28 ? 16 : 21)
        push(q, angle, k === 28 ? 26 : 9, k === 33 ? 11 : 4.7)
        line(s, p, { ...q, y: q.y + 1 }, k, 0.19)
      }
      fx(s, k, { x: p.x, y: p.y + 0.5, z: p.z }, 0.4, { radius })
    }
    if (k === 29 || k === 30 || k === 35) {
      for (const offset of k === 29 ? [-0.041, 0.041] : [0]) {
        const r = trace(s, p, k, a + offset, v, k === 30 ? 15 : 32)
        line(s, p, r, k, k === 30 ? 0.32 : 0.173)
        for (const { q } of r.hits) {
          hurt(s, q, { id: p.id, k }, k === 30 ? 17 : k === 35 ? 39 : 13)
          if (k === 30 && !q.shield) push(q, a + PI, 16, 3.8)
        }
      }
    }
    if (k === 32) {
      const r = trace(s, p, k, a, v, 14)
      for (let j = 0; j < 5; j++) {
        const angle = j * PI * 0.5,
          d = j === 4 ? 0 : 1.75
        const x = r.x + sin(angle) * d,
          z = r.z + cos(angle) * d
        if (abs(x) >= s.edge || abs(z) >= s.edge) continue
        const y = min(7, max(2.4, r.y + 4)) + j * 0.39
        s.shots.push({
          x,
          y,
          z,
          vx: 0,
          vy: -5,
          vz: 0,
          k,
          id: p.id,
          gravity: 14,
          variant: j,
          ttl: 1.9,
          n: ++s.seq,
        })
      }
    }
    return
  }
  if (k === 21) {
    for (let i of [-1, 0, 1]) shoot(s, p, k, a + 0.125 * i, v - 0.04, 19, 1, 1.5)
    return
  }
  if (k === 22) {
    shoot(s, p, k, a, v - 0.24, 15, 7, 2.7)
    return
  }
  if (k === 23) {
    let r = trace(s, p, k, a, v, 26)
    line(s, p, r, k, 0.26)
    for (let { q } of r.hits) {
      hurt(s, q, { id: p.id, k }, 31)
      if (!q.shield) p.hp = min(100, p.hp + 12)
    }
    return
  }
  if (k === 2) p.egg = 1.36
  if (k === 3) p.smoke = 10
  if (k === 18) {
    s.traps.push({ x: p.x, y: p.y + 0.07, z: p.z, ttl: 32, arm: 0.25, n: ++s.seq })
    return
  }
  if (k === 2 || k === 3 || k === 13 || k === 19) {
    if (k === 19)
      for (let i = 0; i < 4; i++)
        shoot(s, p, k, a + (i - 1.5) * 0.136, v - 0.24 - i * 0.03, 19, 11, 1.59, i)
    else shoot(s, p, k, a, v - (k === 13 ? 0.15 : 0.52), k === 13 ? 10 : 14, k === 13 ? 2 : 16, 2.5)
    return
  }
  if (k === 0 || k === 1 || k === 4) {
    if (!p.bot) {
      let best = 99
      for (let q of s.players) {
        if (!enemy(p, q)) continue
        let x = q.x - p.x,
          z = q.z - p.z,
          t = x * sin(a) - z * cos(a)
        if (
          t > 0 &&
          t < best &&
          abs(x * cos(a) + z * sin(a)) < 0.64 + 0.029 * t &&
          abs(p.y + 2.35 - t * Math.tan(p.pitch) - q.y - 0.94) < 1.55 &&
          sight(p, q, s)
        ) {
          best = t
          a = Math.atan2(x, -z)
          v = Math.atan2(p.y + 0.17 - q.y, t)
        }
      }
      if (best === 99) v -= 0.11
    }
    shoot(s, p, k, a, v, [29, 41, 0, 0, 48][k], 0)
    return
  }
  if ([7, 12, 16, 17].includes(k)) {
    let range = k === 7 ? 7 : k === 12 ? 5 : 2.55
    const inside = (q) =>
      dist(q, p) < range &&
      (q.x - p.x) * sin(a) - (q.z - p.z) * cos(a) > dist(q, p) * 0.55 &&
      abs(q.y - p.y) < 2.7
    fx(s, k, { x: p.x + sin(a) * range * 0.55, y: p.y + 1, z: p.z - cos(a) * range * 0.55 }, 0.24)
    for (let q of s.players)
      if (enemy(p, q) && inside(q) && sight(p, q, s)) {
        if (k === 7) push(q, a, 32, 8)
        else {
          hurt(s, q, { id: p.id, k }, k === 12 ? 4 : k === 16 ? 19 : 45)
          if (k === 12) q.chill = 3
          if (k === 16) {
            push(q, a, 16, 4)
            fx(s, 91, q)
          }
        }
      }
    if (k === 7)
      for (let b of s.shots)
        if (b.id !== p.id && inside(b)) {
          let speed = max(12, hypot(b.vx, b.vz))
          b.id = p.id
          b.vx = sin(a) * speed
          b.vz = -cos(a) * speed
          b.vy = 2
        }
    return
  }
  if (k === 5) {
    p.heat += 0.034
    if (p.heat >= 1) p.hot = true
  }

  if (k === 20) p.charge = 0
  const spread = k === 9 ? 9 : 1
  for (let j = 0; j < spread; j++) {
    const r = trace(
      s,
      p,
      k,
      a + (spread > 1 ? ((j % 3) - 1) * 0.088 : k === 11 ? (random() - 0.5) * 0.075 : 0),
      v + (spread > 1 ? (Math.floor(j / 3) - 1) * 0.079 : 0),
      k === 9 ? 10 : k === 15 ? 14 : k === 14 ? 24 : 50,
    )
    if (k === 14) {
      let ok = r.hits.length || block(r.x, r.y - 0.01, r.z, s.boxes, 0.08)
      if (ok) p.hook = { x: r.x, y: r.y, z: r.z, id: r.hits[0]?.q.id, ttl: 0.8 }
      line(s, p, r, k)
      continue
    }
    line(s, p, r, k, k === 20 ? 0.32 : 0.126)
    for (let { q, head, t } of r.hits) {
      let damage = {
        5: 8,
        6: head ? 115 : 52,
        8: 24,
        9: Math.ceil(18 * (1 - t / 11)),
        10: head ? 125 : 82,
        11: 13,
        15: 33,
        20: 98,
      }[k]
      hurt(s, q, { id: p.id, k }, damage)
      if (k === 6) q.vy = 9
      if (k === 15) {
        let target = s.players.find((o) => o !== q && enemy(p, o) && dist(q, o) < 6 && sight(q, o, s))
        if (target) {
          line(s, q, { ...target, y: target.y + 1 }, 15, 0.22)
          hurt(s, target, { id: p.id, k }, 25)
        }
      }
    }
  }
}
function projectiles(s, dt) {
  let next = []
  for (let b of s.shots) {
    b.ttl -= dt
    b.vy -= b.gravity * dt
    b.x += b.vx * dt
    b.z += b.vz * dt
    b.y += b.vy * dt
    let owner = s.players.find((q) => q.id === b.id)
    let q =
      b.k === 3
        ? null
        : s.players.find(
            (p) =>
              p.id !== b.id &&
              p.hp > 0 &&
              (!owner?.team || owner.team !== p.team) &&
              dist(p, b) < (b.k === 13 ? 0.93 : 0.62) &&
              b.y > p.y &&
              b.y < p.y + 2.06,
          )
    if (
      !q &&
      b.ttl > 0 &&
      abs(b.x) < s.edge &&
      abs(b.z) < s.edge &&
      b.y > 0.08 &&
      !block(b.x, b.y, b.z, s.boxes, 0.08)
    ) {
      next.push(b)
      continue
    }
    impact(s, b, q ? null : block(b.x, b.y, b.z, s.boxes, 0.08))
    if (b.k >= 24 && b.k <= 35) {
      if (!q && b.k === 27 && b.y <= 0.1 && b.variant === 0 && b.ttl > 0) {
        b.y = 0.12
        b.vy = 4.8
        b.variant++
        next.push(b)
        continue
      }
      if (b.k === 27 || b.k === 32) {
        const radius = b.k === 27 ? 3.5 : 2.4
        for (const target of s.players) {
          const d = hypot(target.y + 0.84 - b.y, dist(target, b))
          if (target === q || d < radius)
            hurt(s, target, b, Math.round((b.k === 27 ? 62 : 32) * (target === q ? 1 : 1 - d / radius)))
        }
        fx(s, b.k, b, 0.302, { radius })
      } else {
        if (q && !q.shield) {
          hurt(s, q, b, { 24: 18, 25: 27, 26: 14, 34: 11 }[b.k])
          if (b.k === 25) q.chill = 2.4
          if (b.k === 24) push(q, Math.atan2(b.vx, -b.vz), 7, 3)
        }
        fx(s, b.k, b, 0.24)
      }
      continue
    }
    if (!q && b.k === 22 && b.y <= 0.1 && b.ttl > 0 && b.variant < 2) {
      b.y = 0.13
      b.vy = 4.8
      b.variant++
      next.push(b)
      continue
    }
    if (b.k === 2 || b.k === 19) {
      for (let p of s.players) {
        let d = hypot(p.y + 1 - b.y, dist(p, b))
        if (d < (b.k === 2 ? 4.2 : 3.2))
          hurt(s, p, b, b.k === 2 ? Math.round(115 - 18 * d) : Math.round(53 - 10 * d))
      }
      if (b.k === 2) s.marks.push({ x: b.x, z: b.z, y: 0.052, k: 2, n: ++s.seq, ttl: 6 })
    } else if (b.k === 3) s.fog.push({ x: b.x, z: b.z, y: 1.28, ttl: 10, n: ++s.seq })
    else {
      if (q)
        hurt(s, q, b, b.id[0] === '@' ? 13 : { 0: 28, 1: 53, 4: 17, 13: 48, 21: 15, 22: 38, 83: 15 }[b.k])
      if (b.k === 13)
        for (let j = 0; j < 5; j++)
          next.push({
            ...b,
            y: max(b.y, 0.3),
            k: 83,
            n: ++s.seq,
            vx: sin((j * 2 * PI) / 5) * 12,
            vz: cos((j * 2 * PI) / 5) * 12,
            vy: 3,
            gravity: 10,
            ttl: 0.77,
          })
    }
    fx(s, b.k, b, b.k === 2 || b.k === 19 ? 0.51 : 0.22, { variant: b.variant })
  }
  s.shots = next
}
export function tick(s, inputs, dt) {
  if (s.over) return
  if (s.duel && s.players.length < 2) {
    s.shots = []
    s.fog = []
    s.traps = []
    s.fx = []
    s.marks = []
    s.feed = []
    return
  }
  const bound = s.edge - 0.55
  if (!s.sandbox) s.time -= dt
  for (let p of s.players) {
    for (let k of [
      'travel',
      'speech',
      'battery',
      'shield',
      'cd',
      'egg',
      'smoke',
      'hurt',
      'hit',
      'regen',
      'chill',
      'kick',
      'reload',
    ])
      p[k] = max(0, p[k] - dt)
    if (!p.hp) {
      p.rest = 0
      p.sleep = false
      p.wait -= dt
      if (p.wait <= 0) spawn(s, p)
      continue
    }
    if (!p.regen) p.hp = min(100, p.hp + dt * 6)
    let c = p.bot ? brain(s, p) : inputs[p.id] || {}
    if (furniture(s, p, c, dt)) continue
    if (s.rp) {
      if (p.role === 2 && hypot(p.x, p.z - (p.delivered % 2 ? -8 : 8)) < 1.6) p.delivered++
      if (Number.isInteger(c.role) && c.role >= 0 && c.role < 6) p.role = c.role
      if (Number.isInteger(c.say) && c.say >= 0 && c.say < 8 && p.speech < 3) {
        p.saying = c.say
        p.speech = 4
      }
      delete c.say
    }
    if (s.sandbox && Number.isInteger(c.tv)) {
      let t = s.boxes.find((o) => o.tv === c.tv && dist(p, o) <= 5.5)
      if (t && typeof c.power === 'boolean' && t.on !== c.power) {
        t.on = c.power
        s.revision++
      }
      delete c.tv
    }
    if (s.sandbox && isCity(s.map) && Number.isInteger(c.stop) && c.stop >= 0 && c.stop < 9 && !p.travel) {
      let x = ((c.stop % 3) - 1) * (s.edge - 64),
        z = (Math.floor(c.stop / 3) - 1) * (s.edge - 64)
      Object.assign(p, { x, z, y: 4, vx: 0, vy: 0, vz: 0, hook: null, travel: 1 })
      delete c.stop
    }
    if (p.drone && !p.battery && !s.rp) {
      p.battery = 16
      p.shield = max(1, p.shield)
    }
    if (Number.isFinite(c.a)) p.a = c.a
    if (Number.isFinite(c.pitch)) p.pitch = clamp(c.pitch, -0.65, 1.05)
    if (!p.bot && Number.isInteger(c.gun) && c.gun >= 0 && !s.rp && p.gear.includes(c.gun)) p.gun = c.gun
    p.aim = p.gun === 10 && !!c.aim
    if (!p.reload && p.loading >= 0) {
      p.stock[p.loading] = capacity[p.loading]
      p.loading = -1
    }
    p.mag = p.stock[p.gun]
    if (c.refill && !p.reload && p.mag < capacity[p.gun]) {
      p.loading = p.gun
      p.reload = 1.22
    }
    delete c.refill
    if (p.hot || !c.fire || p.gun !== 5) p.heat = max(0, p.heat - dt * 0.42)
    if (p.heat <= 0.04) p.hot = false
    p.spin = c.fire && p.gun === 11 ? min(1, p.spin + dt) : 0
    p.charge = c.fire && p.gun === 20 ? min(2, p.charge + dt) : 0
    let x = clamp(Number(c.x) || 0, -1, 1),
      z = clamp(Number(c.z) || 0, -1, 1),
      l = hypot(x, z)
    p.run = min(l, 1)
    let d = ((dt * (p.bot ? 3.57 : 6.7)) / max(l, 1)) * (p.chill ? 0.5 : 1) * (p.gun === 11 ? 0.65 : 1)
    d *= s.mod?.speed || 1
    if (isCity(s.map) && s.sandbox && c.fast) d *= 4
    let floor = block(p.x, -1, p.z, s.boxes, 0.394),
      h = floor?.h || 0
    if (p.y <= h + 0.01 && p.vy <= 0) {
      if (floor?.item === 15) p.vy = 16
      else if (c.jump) p.vy = 9.87 * (s.mod?.jump || 1)
    }
    for (let m of s.traps)
      if (m.ttl > 0 && m.arm <= 0 && dist(m, p) < 1.13 && abs(m.y - p.y) < 0.6) {
        p.vy = 18
        m.ttl = 0
        fx(s, 18, m)
      }
    if (p.hook) {
      let target = s.players.find((o) => o.id === p.hook.id) || p.hook,
        r = dist(p, target)
      if ((p.hook.ttl -= dt) < 0 || r < 1) p.hook = null
      else {
        p.vx = ((target.x - p.x) * 25) / r
        p.vz = ((target.z - p.z) * 25) / r
        p.vy = clamp((target.y - p.y + 0.4) * 4, -7, 14)
      }
    }
    p.vy -= 20 * dt * (s.mod?.gravity || 1)
    p.y += p.vy * dt
    if (p.y < h) {
      p.y = h
      p.vy = 0
    }
    let nx = clamp(p.x + d * (x * cos(p.a) + z * sin(p.a)) + p.vx * dt, -bound, bound)
    if (
      s.boxes.city &&
      p.y > 2.42 &&
      !collideCity(p.x, 0, p.z, 0.394, s.map) &&
      collideCity(p.x, 4.2, p.z, 0.394, s.map)?.base
    ) {
      p.y = 2.42
      p.vy = min(0, p.vy)
    }
    if (!block(nx, p.y, p.z, s.boxes, 0.394)) p.x = nx
    let nz = clamp(p.z + d * (x * sin(p.a) - z * cos(p.a)) + p.vz * dt, -bound, bound)
    if (!block(p.x, p.y, nz, s.boxes, 0.394)) p.z = nz
    p.vx *= Math.exp(-dt * 3.4)
    p.vz *= Math.exp(-dt * 3.4)
    if (!p.bot && s.map === 1 && !s.sandbox)
      giftSpots.forEach(([x, z], i) => {
        if (!(p.gifts & (1 << i)) && hypot(x - p.x, z - p.z) < 1.48 && p.y < 2) {
          p.gifts |= 1 << i
          fx(s, 19, p, 0.54)
        }
      })
    if (s.rp || p.reload) continue
    let k = p.gun
    if (c.egg && p.gear.includes(2) && !p.egg) fire(s, p, 2)
    else if (c.smoke && p.gear.includes(3) && !p.smoke) fire(s, p, 3)
    else if (
      c.fire &&
      !p.cd &&
      !(
        (k === 2 && p.egg) ||
        (k === 3 && p.smoke) ||
        (k === 5 && p.hot) ||
        (k === 6 && p.reload) ||
        (k === 11 && p.spin < 1) ||
        (k === 20 && p.charge < 2)
      )
    )
      fire(s, p, k)
  }
  projectiles(s, dt)
  for (let m of s.traps) m.arm -= dt
  for (let k of ['feed', 'fx', 'fog', 'traps', 'marks']) s[k] = s[k].filter((o) => (o.ttl -= dt) > 0)
  s.over = !s.sandbox && (s.time <= 0 || (s.duel && s.players.some((p) => p.score >= 5)))
}
