import { T, box, cyl, group, bake } from './art.js'
export function drone(parent, combat) {
  let g = group(parent),
    ink = 0x172b4b,
    a = combat ? 0xff594b : 0x21dbea,
    b = combat ? 0x273753 : 0xfdf6dc
  box(g, b, 0, 0, 0, 0.62, 0.34, 0.48, 0.12)
  box(g, ink, 0, 0, 0.206, 0.5, 0.21, 0.1, 0.047)
  for (let s of [-1, 1]) {
    box(g, a, 0.119 * s, 0, 0.266, 0.074, 0.115, 0.039)
    box(g, ink, 0.33 * s, 0, 0, 0.32, 0.073, 0.12)
    if (combat) box(g, a, s * 0.29, 0.12, 0, 0.12, 0.17, 0.4, 0.04)
    for (let side of [-1, 1]) {
      let x = 0.48 * s,
        z = 0.293 * side
      box(g, ink, x, 0, 0, 0.075, 0.08, 0.56)
      cyl(g, a, x, 0.025, z, 0.115, 0.09, 0.16)
      cyl(g, ink, x, 0.117, z, 0.249, 0.249, 0.027, 16)
      cyl(g, b, x, 0.14, z, 0.06, 0.06, 0.05)
    }
  }
  cyl(g, a, 0, -0.165, 0, 0.135, 0.093, 0.092)
  bake(g)
  return g
}
export function television(warn) {
  const clips = new Map(),
    screens = new Map()
  const panel = new T.PlaneGeometry(1.48, 0.834)
  let channel
  function testCard() {
    if (!channel) {
      const c = document.createElement('canvas')
      c.width = 512
      c.height = 288
      const ctx = c.getContext('2d')
      const g = ctx.createLinearGradient(0, 0, 512, 288)
      g.addColorStop(0, '#1b59c8')
      g.addColorStop(1, '#16d9ed')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, 512, 288)
      ctx.fillStyle = '#ffdc3d'
      ctx.font = 'italic 73px Head'
      ctx.textAlign = 'center'
      ctx.fillText('PB • TV', 256, 164)
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = ['#fff', '#ffbf22', '#ed354a', '#aa45ce', '#112a63', '#39f491'][i]
        ctx.fillRect(i * 86, 244, 86, 44)
      }
      channel = new T.CanvasTexture(c)
      channel.colorSpace = T.SRGBColorSpace
    }
    return channel
  }
  function forget(id) {
    const v = clips.get(id)
    if (!v) return
    v.el.onerror = null
    v.el.pause()
    v.el.removeAttribute('src')
    v.el.load()
    URL.revokeObjectURL(v.url)
    v.texture.dispose()
    clips.delete(id)
  }
  function update(id, on) {
    let s = screens.get(id),
      v = clips.get(id)
    if (!s) return
    s.mat.map = on ? v?.texture || testCard() : null
    s.mat.color.set(on ? 0xffffff : 0x091326)
    s.mat.needsUpdate = true
    if (v && on && v.el.paused)
      v.el.play().catch((e) => {
        if (e.name !== 'AbortError' && clips.get(id) === v) warn()
      })
    if (v && !on) v.el.pause()
  }
  function clear() {
    for (let { root, mat } of screens.values()) {
      root.removeFromParent()
      mat.dispose()
    }
    screens.clear()
  }
  return {
    load(id, file, on) {
      forget(id)
      const url = URL.createObjectURL(file),
        el = document.createElement('video')
      el.muted = true
      el.playsInline = true
      el.loop = true
      el.src = url
      const texture = new T.VideoTexture(el)
      texture.colorSpace = T.SRGBColorSpace
      clips.set(id, { url, el, texture })
      el.onerror = () => {
        forget(id)
        update(id, true)
        warn()
      }
      update(id, on)
    },
    has: (id) => clips.has(id),
    element: (id) => clips.get(id)?.el,
    remove(id, on) {
      forget(id)
      update(id, on)
    },
    refresh(scene, boxes) {
      clear()
      for (let b of boxes)
        if (b.tv) {
          const root = group(scene, b.x, 0.828, b.z),
            mat = new T.MeshBasicMaterial()
          root.rotation.y = (-b.turn * Math.PI) / 2
          for (let side of [-1, 1]) {
            let m = new T.Mesh(panel, mat)
            m.position.z = side * 0.139
            if (side < 0) m.rotation.y = Math.PI
            root.add(m)
          }
          screens.set(b.tv, { root, mat })
          update(b.tv, b.on)
        }
      for (let id of clips.keys()) if (!screens.has(id)) forget(id)
    },
    clear() {
      clear()
      for (let id of clips.keys()) forget(id)
    },
  }
}
