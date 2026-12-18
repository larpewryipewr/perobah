const seats = [4, 5, 6, 16, 22, 31]
const distance = (p, b) => Math.hypot(p.x - b.x, p.z - b.z)
export function nearItem(s, p, onlySeat = false) {
  let best,
    range = onlySeat ? 3.6 : 5.2
  for (let b of s.boxes) {
    if (!b.uid || (onlySeat && !seats.includes(b.item)) || Math.abs(b.h - p.y) > 4) continue
    let dist = distance(p, b)
    if (dist < range) {
      best = b
      range = dist
    }
  }
  return best
}
export function furniture(s, p, c, dt) {
  if (!s.sandbox || p.bot) return false
  const use = c.use === true
  delete c.use
  if (p.rest) {
    const b = s.boxes.find((o) => o.uid === p.rest)
    if (!b || use || c.fire || c.jump || c.x || c.z || c.stop != null || p.hurt > 0) {
      p.rest = 0
      p.sleep = false
      return false
    }
    if (p.sleep) p.hp = Math.min(100, p.hp + 12 * dt)
    return true
  }
  if (!use || p.hurt > 0 || p.hook) return false
  const b = nearItem(s, p, true)
  if (!b || s.players.some((q) => q.rest === b.uid)) return false
  Object.assign(p, {
    rest: b.uid,
    sleep: b.item === 6,
    x: b.x,
    z: b.z,
    y: b.h,
    run: 0,
    vx: 0,
    vy: 0,
    vz: 0,
  })
  return true
}
export function damageItem(s, b, damage) {
  if (!s.sandbox || !b?.uid || !b.hp || damage <= 0) return
  b.hp = Math.max(0, b.hp - Math.ceil(damage))
  s.damageRev = (s.damageRev || 0) + 1
  if (!b.hp) {
    s.boxes.splice(s.boxes.indexOf(b), 1)
    s.revision++
  }
}
export function impact(s, shot, hit) {
  if (!s.sandbox || shot.k === 3) return
  const radius = { 2: 4.2, 19: 3.2, 27: 3.5, 32: 2.4 }[shot.k]
  if (radius) {
    for (const b of s.boxes) {
      const d = Math.hypot(distance(b, shot), Math.max(0, shot.y - b.h))
      if (d < radius) damageItem(s, b, 105 * (1 - d / radius))
    }
  } else damageItem(s, hit, shot.k === 13 ? 50 : shot.k === 0 ? 28 : 20)
}
