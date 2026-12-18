import { tick, start, addPlayer, bots, construct } from './game.js'
import assert from 'node:assert/strict'
const profile = { name: 'Игрок', hat: 1, owned: Array.from({ length: 35 }, (_, i) => 301 + i) }
let s = start('me', profile, true),
  p = s.players[0]
function advance(t, c = {}) {
  for (let i = 0; i < 75 * t; i++) tick(s, { me: c }, 1 / 75)
}
let n = s.boxes.length
construct(s, p)
assert.equal(s.boxes.length, n + 1)
construct(s, p)
assert.equal(s.boxes.length, n)
advance(0.22, { jump: true })
assert(p.y > 1)
advance(1)
assert.equal(p.y, 0)
advance(1, { z: 1 })
assert(p.z > 12.3 && p.z < 12.5)
s.boxes = []
let q = addPlayer(s, 'q', 'Тест', 2)
Object.assign(q, { x: 0, z: 0 })
advance(2.1)
advance(1, { fire: true, a: 0, pitch: 0.14 })
assert.equal(q.hp, 0)
assert.equal(p.score, 1)
advance(3)
assert.equal(q.hp, 100)
advance(2, { smoke: true })
assert(s.fog.length > 0)
advance(2, { egg: true })
assert(p.egg > 0)
bots(s)
addPlayer(s, 'peer', 'Гость', 2)
assert(s.players.some((x) => x.id === 'peer'))
assert.equal(s.players.length, 6)
console.log('PASS sandbox, movement, hit, score, respawn, smoke, egg, network slot')
for (let j = 0; j < 4; j++) {
  s = start('me', profile, false, j, j === 2)
  advance(181)
  assert(s.over)
  assert(s.players.every((x) => Number.isFinite(x.x) && Number.isFinite(x.y) && Number.isFinite(x.z)))
  console.log(
    'Round complete',
    s.players.map((q) => q.score),
    Math.round(180 - s.time),
    'sec',
  )
}
import { giftSpots, block, layout, trace } from './game.js'
for (let map = 0; map < 18; map++) {
  let m = start('me', profile, false, map)
  for (let q of m.players) assert(!block(q.x, 0, q.z, m.boxes, 0.394))
}
function reset(d = 5) {
  s = start('me', profile, true)
  s.boxes = []
  p = s.players[0]
  q = addPlayer(s, 'guest', 'q', 0)
  Object.assign(p, { x: 0, z: 0, a: 0, shield: 0, cd: 0 })
  Object.assign(q, { x: 0, z: -d, a: Math.PI, shield: 0 })
}
function shoot(g, t = 0.02, pitch = 0.23) {
  advance(t, { gun: g, fire: true, a: 0, pitch })
}
for (let i = 0; i < 52; i++) {
  reset()
  construct(s, p, i, 1)
  assert.equal(s.boxes[0].item, i)
  construct(s, p, i, 1)
  assert.equal(s.boxes.length, 0)
}
for (let i = 0; i < 36; i++) {
  reset()
  shoot(i, 2.4)
  for (let q of [...s.players, ...s.shots]) for (let n of ['x', 'y', 'z']) assert(Number.isFinite(q[n]))
}
reset()
shoot(4, 0.25)
assert(q.hp < 100 && s.fx.some((x) => x.k === 4))
reset()
shoot(2, 0.02)
advance(2)
assert(s.marks.length === 1)
reset()
shoot(5, 2.5)
assert(p.hot)
reset()
shoot(6, 0.02, 0.155)
assert(p.mag === 5 && q.hp === 0 && q.vy > 0)
reset()
shoot(7)
assert(q.hp === 100 && q.vy > 0)
reset()
shoot(8)
assert(q.hp === 76)
reset()
shoot(9)
assert.equal(s.fx.length, 9)
reset()
shoot(10, 0.02, 0.28)
assert.equal(q.hp, 18)
reset()
shoot(11, 0.94)
assert.equal(q.hp, 100)
shoot(11, 0.16)
assert(q.hp < 100)
reset(3)
shoot(12)
assert(q.chill > 2.9)
reset()
shoot(13, 0.46)
assert(s.shots.some((x) => x.k === 83))
reset()
shoot(14)
assert(p.hook)
reset()
let q2 = addPlayer(s, '2', 'q2', 0)
Object.assign(q2, { x: 1, z: -6, shield: 0 })
shoot(15)
assert(q.hp < 100 && q2.hp < 100)
reset(1)
shoot(16)
assert(q.vy > 0 && s.fx.some((x) => x.k === 91))
reset()
tick(s, { me: { fire: true, gun: 8, pitch: 0.23 }, guest: { gun: 17 } }, 0.01)
reset()
q.gun = 17
shoot(8, 0.01)
assert.equal(q.hp, 88)
reset()
shoot(18, 0.4)
assert(p.y > 1)
reset()
shoot(3)
advance(2.2)
assert(s.fog[0].ttl > 8)
reset()
shoot(19, 0.01)
assert.equal(s.shots.length, 4)
reset()
s.boxes = [{ x: 0, z: -2, h: 4 }]
shoot(20, 1.9)
assert.equal(q.hp, 100)
shoot(20, 0.2)
assert(q.hp < 10)
reset()
s.teams = true
p.team = q.team = 1
shoot(8)
assert.equal(q.hp, 100)
reset()
s.map = 1
s.sandbox = false
s.boxes = layout(1)
for (let [x, z] of giftSpots) {
  assert(!block(x, 0, z, s.boxes))
  p.x = x
  p.z = z
  advance(0.02)
}
assert.equal(p.gifts, 31)
console.log('PASS arenas, 52 props, 36 gear items, teams, gifts')
for (const [map, edge] of [
  [4, 512],
  [5, 1024],
  [6, 2048],
]) {
  s = start('me', profile, true, map)
  p = s.players[0]
  assert.equal(s.edge, edge)
  assert(!block(16, 0, 16, s.boxes))
  assert(!block(0, 0, 16, s.boxes))
  advance(0.04, { stop: 8 })
  assert.equal(p.x, edge - 64)
  advance(4, { x: 1, fast: true, a: 0 })
  assert.equal(p.x, edge - 0.55)
}
s = start('me', { name: 'Guest' }, false, 4, false, 3)
assert.equal(s.players.length, 1)
advance(1, { fire: true })
assert.equal(s.time, 180)
q = addPlayer(s, 'q', 'Rival')
assert(!addPlayer(s, 'r', 'Extra'))
advance(0.5, { gun: 6, smoke: true, egg: true })
p = s.players[0]
assert.equal(p.gun, 0)
assert.equal(p.smoke + p.egg, 0)
p.score = 5
advance(0.04)
assert(s.over)
s = start('me', profile, false, 6, false, 4)
p = s.players[0]
assert(s.sandbox && s.rp)
construct(s, p, 2)
const tv = s.boxes[0]
assert.equal(tv.on, false)
advance(0.1, { fire: true, tv: tv.tv, power: true, role: 2, say: 1 })
assert(tv.on && p.role === 2 && p.speech > 0)
advance(1, { fire: true, tv: tv.tv, power: false })
assert(!tv.on && !s.shots.length)
for (let i = 1; i < 15; i++) assert(addPlayer(s, String(i), 'Player'))
assert(!addPlayer(s, 'overflow', '16'))
assert.equal(new Set(s.players.map((q) => q.x + ',' + q.z)).size, 15)
s = start('me', { ...profile, drone: 1, owned: [401] }, true)
advance(12.1)
assert(s.players[0].shield > 0.5)
console.log('PASS city sizes and travel, duel, RP, TV power, locked gear, 15 players, drone')
import { capacity, language, arenas, names, stuff, modes } from './data.js'
import cards from './cards.json' with { type: 'json' }
import { acceptChat } from './chat.js'
assert.equal(cards.length, 18)
for (const lng of ['ru', 'en', 'es', 'de']) {
  language(lng)
  assert.equal(arenas().length, cards.length)
  assert.equal(names().length, 36)
  assert.equal(stuff().length, 52)
  assert.equal(modes().length, 5)
}
for (const teams of [false, true]) {
  s = start('me', profile, false, 7, teams)
  p = s.players[0]
  p.score = 45
  s.points[1] = 65
  advance(0.15)
  assert(!s.over)
  s.time = 0.2
  advance(0.25)
  assert(s.over)
}
for (const m of [4, 5, 6]) {
  s = start('me', profile, true, m)
  p = s.players[0]
  assert(block(11, 0, 8, s.boxes, 0.4))
  Object.assign(p, { x: 16, z: 5, a: Math.PI })
  advance(1.65, { z: 1, a: Math.PI })
  assert(p.z > 15 && p.z < 17)
  advance(1.65, { z: 1, a: Math.PI })
  assert(p.z > 25)
}
reset()
shoot(21)
assert.equal(s.shots.length, 3)
assert.equal(p.mag, capacity[21] - 1)
advance(0.02, { gun: 0 })
advance(0.02, { gun: 21 })
assert.equal(p.mag, capacity[21] - 1)
advance(0.02, { refill: true })
assert(p.reload > 0)
advance(1.4)
assert.equal(p.mag, capacity[21])
p.stock[21] = 1
shoot(21)
assert.equal(p.mag, 0)
assert(p.reload > 0)
advance(1.4)
assert.equal(p.mag, capacity[21])
reset(17)
shoot(22)
const ball = s.shots[0]
advance(1)
assert(ball.variant >= 1)
reset()
p.hp = 62
p.regen = 1
shoot(23)
assert.equal(q.hp, 69)
assert.equal(p.hp, 74)
const times = new Map()
assert(acceptChat(times, 'a', 'hi', 0))
assert(!acceptChat(times, 'a', 'spam', 250))
assert(!acceptChat(times, 'a', 'HI', 500))
assert(!acceptChat(times, 'a', 'x'.repeat(141), 750))
assert(acceptChat(times, 'a', 'hi', 3500))
assert(!acceptChat(times, 'a', 'data:audio/x;base64,YQ==', 4000))
assert(acceptChat(times, 'a', 'data:audio/mp4;base64,YQ==', 4100)?.audio)
console.log('PASS 1.3 gallery, translations, timer, interiors, reload, new gear, chat')
import { hatsList, suits, boots, prices, size, palette } from './data.js'
import { hiddenEggs } from './places.js'
import thumbs from './icons.json' with { type: 'json' }
for (const lng of ['ru', 'en', 'es', 'de']) {
  language(lng)
  assert.equal(hatsList().length, 27)
  assert.equal(suits().length, 21)
  assert.equal(boots().length, 13)
}
assert.equal(size.length, 52)
assert.equal(thumbs.length, 88)
assert.equal(palette.length, 36)
assert.equal(prices.length, 36)
for (let map = 10; map < 15; map++) {
  s = start('me', { ...profile, suit: 20, shoe: 12, hat: 26 }, true, map)
  assert(!block(hiddenEggs[map - 10][0], 0, hiddenEggs[map - 10][1], s.boxes, 0.41))
  p = s.players[0]
  assert.equal(p.shoe, 12)
  assert.equal(p.hat, 26)
  assert.equal(p.suit, 20)
  for (let n = 1; n < 15; n++) addPlayer(s, String(n), 'Guest')
  assert.equal(new Set(s.players.map((p) => p.x + ',' + p.z)).size, 15)
  assert(s.players.every((q) => !block(q.x, 0, q.z, s.boxes, 0.4)))
}
for (let k = 24; k < 36; k++) {
  reset(k === 33 ? 2 : 5)
  shoot(k, 0.015, k === 33 ? 0.5 : 0.23)
  assert.equal(p.gun, k)
  assert(p.cd > 0 && (s.shots.length || s.fx.length))
  if (k === 26 || k === 32) assert.equal(s.shots.length, 5)
  if (k === 30) assert(q.vz > 0)
  if (k === 28) assert(q.vz < 0)
  if (k === 33) assert(p.vy > 0)
  advance(1.33)
  assert(Number.isFinite(q.hp) && q.hp < 100, 'missing effect ' + k)
}
console.log('PASS 1.3 shop, 15 spawns per new map, five secrets, 12 blasters')

import { legalControl } from './guard.js'
const client = { gear: [0, 2] },
  arena = { sandbox: false, rp: false },
  box = { sandbox: true, rp: true }
for (const command of [
  { hp: 100 },
  { x: Infinity },
  { x: 999 },
  { score: 1 },
  { xp: 1 },
  { gun: 7 },
  { coins: 15 },
  { fire: 'yes' },
  { jump: [] },
  { stop: 0 },
  { say: 7 },
  { place: 0, turn: 2 },
  { vy: 50 },
  [],
  null,
  JSON.parse('{"__proto__":{}}'),
]) {
  assert.equal(legalControl(command, client, arena, 52), false)
}
for (const command of [{ place: 52, turn: 1 }, { turn: -1, place: 2 }, { tv: 1 }, { role: 6 }, { stop: 9 }])
  assert(!legalControl(command, client, box, 52))
assert(legalControl({ gun: 2, x: -1, z: 0.25, a: -12, pitch: 0.4, fire: true }, client, arena, 52))
assert(legalControl({ place: 51, turn: 3, role: 2, tv: 2, power: false }, client, box, 52))
console.log('PASS command bounds, forged state, restricted actions and inventory')
import { readPack, packs } from './mods.js'
import { nearItem, damageItem } from './furniture.js'
assert.throws(() => readPack({ ...packs[0], url: 'test' }))
assert.throws(() => readPack({ ...packs[0], strength: -1 }))
for (const map of [15, 16, 17]) {
  let world = start('p', profile, true, map),
    a = world.players[0]
  assert.equal(world.edge, 512 * 2 ** (map - 15))
  world.mod = packs[1]
  for (const item of [4, 5, 6, 16, 22, 31]) {
    Object.assign(a, { x: 0, z: 16, y: 0, a: 0 })
    construct(world, a, item)
    const b = nearItem(world, a, true)
    assert.equal(b.item, item)
    assert.equal(b.hp, item === 4 || item === 16 ? 180 : 330)
    tick(world, { p: { use: true } }, 0.01)
    assert.equal(a.rest, b.uid)
    assert.equal(a.sleep, item === 6)
    tick(world, { p: { jump: true } }, 0.01)
    assert.equal(a.rest, 0)
    damageItem(world, b, 1000)
    assert(!world.boxes.length)
    assert.equal(world.boxes.city, map)
  }
  Object.assign(a, { x: 0, z: 16, y: 0, a: 0, cd: 0, pitch: 0.1 })
  construct(world, a, 1)
  for (let i = 0; i < 80; i++) tick(world, { p: { fire: true, a: 0, pitch: 0.1 } }, 0.01)
  assert(world.boxes[0].hp < world.boxes[0].maxHp)
}
console.log('PASS 1.4 cities, Qitin, furniture, prop damage, destruction')
