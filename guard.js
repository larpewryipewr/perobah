const flags = new Set(['fire', 'fast', 'aim', 'jump', 'egg', 'smoke', 'refill', 'power', 'use'])
const ranges = { turn: 3, role: 5, say: 7, stop: 8, tv: 2147483647 }
export function legalControl(d, p, s, count) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return false
  for (const [k, v] of Object.entries(d)) {
    if (flags.has(k)) {
      if (typeof v !== 'boolean') return false
    } else if (['x', 'z', 'pitch', 'a'].includes(k)) {
      if (!Number.isFinite(v) || Math.abs(v) > (k === 'a' ? 100000 : k === 'pitch' ? 1.1 : 2)) return false
    } else if (k === 'gun') {
      if (!Number.isInteger(v) || !p.gear.includes(v)) return false
    } else if (k === 'place') {
      if (!s.sandbox || !Number.isInteger(v) || v < 0 || v >= count) return false
    } else if (!Object.hasOwn(ranges, k) || !Number.isInteger(v) || v < 0 || v > ranges[k]) return false
  }
  if (('role' in d || 'say' in d) && !s.rp) return false
  if (('use' in d || 'stop' in d || 'tv' in d || 'power' in d || 'turn' in d) && !s.sandbox) return false
  return 'turn' in d === 'place' in d && 'power' in d === 'tv' in d
}
