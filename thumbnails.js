import { T, prop, gear, group } from './art.js'
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-1.5, 1.5, 1, -1, 0.01, 50)
const sun = new T.DirectionalLight(0xfffada, 2.1)
sun.position.set(-5, 9, 3)
scene.add(sun, new T.HemisphereLight(0xfffeff, 0xd3cafa, 2))
renderer.setSize(144, 96)
camera.position.z = 10
const thumbs = []
for (let j = 0; j < 88; j++) {
  let parent = group(scene),
    f = group(parent)
  if (j < 36) gear({ gun: f }, j)
  else prop(f, { x: 0, z: 0, item: j - 36 }, 1)
  f.rotation.y = j < 36 ? 1.12 : -0.61
  f.rotation.x = 0.32
  if (j < 36) f.rotation.z = 0.24
  f.updateMatrixWorld(true)
  const bounds = new T.Box3().setFromObject(f, true)
  let center = bounds.getCenter(new T.Vector3()),
    size = bounds.getSize(new T.Vector3())
  f.position.copy(center.negate())
  parent.scale.setScalar(Math.min(2.84 / size.x, 1.88 / size.y))
  renderer.render(scene, camera)
  thumbs.push(renderer.domElement.toDataURL('image/webp', 0.94))
  parent.removeFromParent()
}
window.thumbs = thumbs
import { districtScene } from './newArt.js'
import { setupScene } from './art.js'
import { layout } from './game.js'
import { city, isCity } from './district.js'
const lens = new T.PerspectiveCamera(54, 1.85, 0.1, 142)
renderer.setSize(592, 320)
const cards = []
for (let i = 0; i < 18; i++) {
  const stage =
    i >= 7 && !isCity(i) ? districtScene(i) : isCity(i) ? city(T, i, false) : setupScene(false, true, i)
  for (let b of layout(i)) prop(stage, b, i)
  stage.userData.follow?.({ x: 0, z: 0 })
  const shot = [
    [15, 7, 17, 0, 2, 0],
    [12, 7, 17, -1, 2, -1],
    [-13, 6, 16, 0, 2, 1],
    [10, 6, 19, 0, 2, -1],
    [8, 5.6, -2, 16, 2, 9],
    [22, 19, 20, 0, 2, -2],
    [-29, 36, -21, 0, 0, 1],
    [15, 11, 22, 0, 3, 0],
    [-13, 9, 16, 1, 3, 0],
    [12, 8, 16, 0, 4, 0],
    [15, 8, 18, 0, 3, 0],
    [-13, 7, 17, 1, 3, 0],
    [6, 5.8, 17, 0, 3, 0],
    [-14, 8, 17, 1, 3, 0],
    [10, 7, 17, -1, 4, 0],
    [0, 14, 24, 14, 2, 4],
    [3, 20, 6, 16, 14, -15],
    [-3, 18, -6, -16, 5, 12],
  ][i]
  lens.position.set(...shot.slice(0, 3))
  lens.lookAt(...shot.slice(3))
  renderer.render(stage, lens)
  cards.push(renderer.domElement.toDataURL('image/webp', 0.9))
}
window.cards = cards
