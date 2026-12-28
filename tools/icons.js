/*
 * Renders the small 3D icons in public/3d.
 * Run `npm run dev`, open /tools/icons.html, then use "Download all".
 */
import {
  DirectionalLight, ExtrudeGeometry, HemisphereLight, NeutralToneMapping,
  OrthographicCamera, Box3, Scene, Shape, SphereGeometry, TorusGeometry, Vector3, WebGLRenderer,
  LatheGeometry, Vector2, Color
} from 'three'
import { Kit, palette as c } from '../src/three/kit'
import { townHall19, townHall19Lights } from '../src/three/townHall19'

const extrude = (shape, depth, bevel = 0.08) => {
  const g = new ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 16
  })
  g.center()
  return g
}

const shieldShape = (s = 1) => {
  const p = new Shape()
  p.moveTo(-0.9 * s, 0.85 * s)
  p.quadraticCurveTo(0, 1.15 * s, 0.9 * s, 0.85 * s)
  p.quadraticCurveTo(1.0 * s, -0.5 * s, 0, -1.2 * s)
  p.quadraticCurveTo(-1.0 * s, -0.5 * s, -0.9 * s, 0.85 * s)
  return p
}

const flameShape = (s = 1) => {
  const p = new Shape()
  p.moveTo(0, -1 * s)
  p.bezierCurveTo(-1.05 * s, -1 * s, -0.95 * s, 0.1 * s, -0.5 * s, 0.45 * s)
  p.bezierCurveTo(-0.45 * s, 0.15 * s, -0.3 * s, 0.1 * s, -0.2 * s, 0.1 * s)
  p.bezierCurveTo(-0.35 * s, 0.7 * s, 0, 1.1 * s, 0.25 * s, 1.35 * s)
  p.bezierCurveTo(0.2 * s, 0.8 * s, 0.95 * s, 0.3 * s, 0.8 * s, -0.4 * s)
  p.bezierCurveTo(0.7 * s, -0.85 * s, 0.35 * s, -1 * s, 0, -1 * s)
  return p
}

const lathe = (points, sides = 28) => new LatheGeometry(points.map(p => new Vector2(...p)), sides)

const sword = (k, side) => {
  const tilt = side * 0.72
  const put = (g, color, x, y, z = 0) => {
    const cos = Math.cos(tilt), sin = Math.sin(tilt)
    k.add(g, color, [x * cos - y * sin, x * sin + y * cos, z], [0, 0, tilt])
  }
  const blade = new Shape()
  blade.moveTo(-0.2, 0); blade.lineTo(-0.2, 1.75); blade.lineTo(0, 2.1); blade.lineTo(0.2, 1.75); blade.lineTo(0.2, 0)
  const z = side * 0.16
  put(extrude(blade, 0.06, 0.05), '#dfe6f2', 0, 0.75, z)
  put(new SphereGeometry(0.16, 12, 8), c.goldDark, 0, -1.12, z)
  const guard = new Shape()
  guard.moveTo(-0.5, -0.1); guard.lineTo(0.5, -0.1); guard.lineTo(0.5, 0.1); guard.lineTo(-0.5, 0.1)
  put(extrude(guard, 0.18, 0.06), c.gold, 0, -0.42, z)
  const grip = new Shape()
  grip.moveTo(-0.09, -0.28); grip.lineTo(0.09, -0.28); grip.lineTo(0.09, 0.28); grip.lineTo(-0.09, 0.28)
  put(extrude(grip, 0.12, 0.04), c.woodDark, 0, -0.76, z)
}

const helmet = k => {
  k.add(new SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#b9bed0', [0, -0.1, 0])
  k.cylinder(1.08, 1.08, 0.3, c.goldDark, [0, -0.15, 0], undefined, 28)
  k.box(0.2, 1.0, 0.2, c.gold, [0, 0.42, 0.82], [-0.55, 0, 0], 0.06)
  k.box(0.26, 0.62, 0.16, c.gold, [0, -0.5, 1.02], undefined, 0.06)
  for (const s of [-1, 1]) {
    k.cylinder(0.3, 0.34, 0.24, c.goldDark, [s * 1.0, 0.18, 0], [0, 0, s * 1.2], 16)
    k.cylinder(0.24, 0.29, 0.5, '#f5ead0', [s * 1.27, 0.32, 0], [0, 0, -s * 1.05], 14)
    k.cylinder(0.14, 0.24, 0.5, '#f5ead0', [s * 1.56, 0.62, 0], [0, 0, -s * 0.45], 14)
    k.cone(0.14, 0.5, '#e9d9b0', [s * 1.62, 1.08, 0], [0, 0, s * 0.06], 14)
  }
}

const trophy = k => {
  k.add(lathe([[0, -0.1], [0.3, 0], [0.72, 0.4], [0.9, 1.0], [0.95, 1.45], [0.82, 1.45], [0.74, 1.0], [0, 0.6]]), c.gold)
  k.cylinder(0.13, 0.22, 0.5, c.goldDark, [0, -0.28, 0], undefined, 16)
  k.cylinder(0.5, 0.62, 0.22, c.gold, [0, -0.6, 0], undefined, 24)
  k.box(1.35, 0.36, 1.1, c.woodDark, [0, -0.88, 0], undefined, 0.08)
  for (const s of [-1, 1]) k.add(new TorusGeometry(0.4, 0.1, 10, 22), c.goldDark, [s * 0.95, 0.92, 0])
  k.star(0.36, '#fff0b0', [0, 0.92, 0.84], [-0.16, 0, 0])
}

const shield = k => {
  k.add(extrude(shieldShape(1.12), 0.2, 0.1), c.goldDark)
  k.add(extrude(shieldShape(0.9), 0.24, 0.08), c.blue, [0, 0, 0.12])
  k.star(0.5, c.gold, [0, 0.05, 0.38])
}

const coins = k => {
  const coin = (x, y, z, r = 0) => {
    k.cylinder(0.6, 0.6, 0.18, c.goldDark, [x, y, z], [r, 0, r * 0.6], 26)
    k.cylinder(0.48, 0.48, 0.2, c.gold, [x, y + 0.012, z], [r, 0, r * 0.6], 26)
  }
  for (let i = 0; i < 5; i++) coin((i % 2) * 0.06 - 0.5, i * 0.2, -0.2)
  for (let i = 0; i < 3; i++) coin(0.65 - (i % 2) * 0.06, i * 0.2, 0.1)
  coin(0, 0, 0.85); coin(0.05, 0.2, 0.85)
}

const target = k => {
  const face = [[1.1, c.red], [0.82, '#f6efe0'], [0.55, c.red], [0.26, c.gold]]
  face.forEach(([r, color], i) => k.cylinder(r, r, 0.24 + i * 0.06, color, [0, 0, 0], [Math.PI / 2, 0, 0], 32))
  k.cylinder(0.05, 0.05, 1.5, c.woodDark, [0.42, 0.42, 0.75], [Math.PI / 2 - 0.55, 0, -0.55], 8)
}

const scroll = k => {
  k.box(1.5, 1.7, 0.14, '#f3e3bd', [0, 0, 0], undefined, 0.04)
  for (const y of [-0.95, 0.95]) {
    k.cylinder(0.2, 0.2, 1.75, '#e2c88f', [0, y, 0.04], [0, 0, Math.PI / 2], 16)
    for (const s of [-1, 1]) k.sphere(0.19, c.red, [s * 0.98, y, 0.04], 12)
  }
  for (const y of [0.45, 0.15]) k.box(0.95, 0.1, 0.05, c.wood, [0, y, 0.09], undefined, 0)
  k.star(0.24, c.red, [0, -0.35, 0.1])
}

const lock = k => {
  k.box(1.6, 1.3, 0.6, c.gold, [0, -0.45, 0], undefined, 0.16)
  k.add(new TorusGeometry(0.52, 0.15, 12, 24, Math.PI), '#b9bed0', [0, 0.32, 0])
  for (const s of [-1, 1]) k.cylinder(0.15, 0.15, 0.4, '#b9bed0', [s * 0.52, 0.16, 0], undefined, 12)
  k.cylinder(0.17, 0.17, 0.1, c.ironDark, [0, -0.35, 0.3], [Math.PI / 2, 0, 0], 16)
  k.box(0.14, 0.4, 0.1, c.ironDark, [0, -0.6, 0.3], undefined, 0.02)
}

const flame = k => {
  k.add(extrude(flameShape(1), 0.25, 0.14), '#f0641e')
  k.add(extrude(flameShape(0.62), 0.25, 0.1), '#ffb52a', [0.02, -0.28, 0.2])
  k.add(extrude(flameShape(0.3), 0.2, 0.07), '#fff0a8', [0.03, -0.52, 0.4])
}

const capital = k => {
  k.cylinder(1.5, 1.7, 0.4, c.rock, [0, -0.2, 0], undefined, 9)
  k.cone(1.2, 2.3, c.rock, [-0.35, 1.0, -0.4], undefined, 7)
  k.cone(0.45, 0.86, '#f4f7ff', [-0.35, 1.74, -0.4], undefined, 7)
  k.box(1.0, 0.8, 0.8, '#d96f8f', [0.55, 0.4, 0.45], undefined, 0.08)
  k.cone(0.86, 0.7, '#7c4bc0', [0.55, 1.14, 0.45], [0, Math.PI / 4, 0])
  k.box(0.32, 0.46, 0.1, c.gold, [0.55, 0.26, 0.86], undefined, 0.04)
}

const icons = {
  star: k => k.star(1, c.gold),
  'star-empty': k => k.star(1, '#5a6690'),
  trophy, shield, coins, target, scroll, lock, flame, capital, helmet,
  swords: k => { sword(k, 1); sword(k, -1) },
  castle: k => {
    townHall19(k)
    townHall19Lights.forEach(({ size, color, position }) => k.box(...size, color, position, undefined, 0))
  }
}
const angled = new Set(['castle', 'coins', 'capital', 'trophy', 'helmet'])

const size = 256
const renderer = new WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1)
renderer.setSize(size, size)
renderer.toneMapping = NeutralToneMapping

const draw = (name, make) => {
  const scene = new Scene()
  scene.add(new HemisphereLight('#dfe8ff', '#7a6a80', 2.1))
  const key = new DirectionalLight(new Color('#fff0d6'), 2.9)
  key.position.set(-3, 5, 5)
  const rim = new DirectionalLight('#9db8ff', 1.4)
  rim.position.set(4, 2, -3)
  scene.add(key, rim)

  const kit = new Kit()
  make(kit)
  const mesh = kit.bake({ roughness: 0.42 })
  mesh.rotation.y = angled.has(name) ? -0.6 : -0.32
  scene.add(mesh)

  const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 60)
  const direction = new Vector3(0, angled.has(name) ? 0.5 : 0.12, 1).normalize()
  const box = new Box3().setFromObject(mesh)
  const centre = box.getCenter(new Vector3())
  camera.position.copy(centre).addScaledVector(direction, 20)
  camera.lookAt(centre)
  camera.updateMatrixWorld()

  // Fit to what the camera sees
  mesh.updateMatrixWorld()
  const seen = new Box3()
  const p = mesh.geometry.attributes.position
  const v = new Vector3()
  const toView = camera.matrixWorldInverse.clone().multiply(mesh.matrixWorld)
  for (let i = 0; i < p.count; i++) seen.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(toView))
  const half = Math.max(seen.max.x - seen.min.x, seen.max.y - seen.min.y) / 2 * 1.04
  const cx = (seen.max.x + seen.min.x) / 2
  const cy = (seen.max.y + seen.min.y) / 2
  Object.assign(camera, { left: cx - half, right: cx + half, top: cy + half, bottom: cy - half })
  camera.updateProjectionMatrix()
  renderer.render(scene, camera)
  return renderer.domElement.toDataURL('image/webp', 0.9)
}

const files = Object.entries(icons).map(([name, make]) => ({ name: `${name}.webp`, url: draw(name, make) }))
files.forEach(file => {
  const figure = document.createElement('figure')
  figure.innerHTML = `<img src="${file.url}" width="150" height="150"><figcaption>${file.name}</figcaption>`
  document.querySelector('#out').append(figure)
})
document.querySelector('button').onclick = () => files.forEach(file => {
  const link = document.createElement('a')
  link.href = file.url
  link.download = file.name
  link.click()
})
window.iconFiles = files
