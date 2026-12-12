// Applied to both local and remote messages, including direct Photon events.
export function acceptChat(times, id, d, now) {
  if (typeof d !== 'string' || !d || d.length > 29500) return
  const old = times.get(id)
  if (old && now - old.time < 450) return
  const audio = d.startsWith('data:audio/')
  if (audio) {
    if (
      !/^data:audio\/(webm(;codecs=opus)?|mp4(;codecs=mp4a\.40\.2)?);base64,[a-zA-Z0-9+/]+={0,2}$/.test(d)
    )
      return
  } else {
    if (d.length > 140) return
    d = d.replace(/[\x00-\x1f\x7f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').trim()
    if (!d || (old?.text === d.toLowerCase() && now - old.time < 3000)) return
  }
  times.set(id, { time: now, text: audio ? null : d.toLowerCase() })
  return { audio, d }
}
