// Qitin data packs are inert JSON. Never evaluate code or load URLs from a pack.
const limits = { gravity: [0.35, 2], speed: [0.6, 1.8], jump: [0.6, 1.6], strength: [0.5, 4] }
export function readPack(d) {
  if (
    !d ||
    d.format !== 'qitin-1' ||
    typeof d.name !== 'string' ||
    !d.name.trim() ||
    d.name.length > 42 ||
    Object.keys(d).some((k) => !['format', 'name', 'sky', ...Object.keys(limits)].includes(k))
  )
    throw Error('format')
  const out = { format: 'qitin-1', name: d.name.trim() }
  for (let [k, [min, max]] of Object.entries(limits)) {
    if (k in d && (!Number.isFinite(d[k]) || d[k] < min || d[k] > max)) throw Error(k)
    out[k] = d[k] ?? 1
  }
  if ('sky' in d) {
    if (typeof d.sky !== 'string' || !/^#[a-f0-9]{6}$/i.test(d.sky)) throw Error('sky')
    out.sky = d.sky
  }
  return out
}
export const packs = [
  { format: 'qitin-1', name: 'Luna', gravity: 0.44, jump: 1.15, sky: '#7778ce' },
  { format: 'qitin-1', name: 'Fort', strength: 3, sky: '#ffc39b' },
  { format: 'qitin-1', name: 'Turbo', speed: 1.6, jump: 1.25, sky: '#8cead8' },
  { format: 'qitin-1', name: 'Ice', gravity: 1.3, speed: 1.15, strength: 0.5, sky: '#acd9ff' },
].map(readPack)
