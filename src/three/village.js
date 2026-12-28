import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  ConeGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  PointLight,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Vector2,
  WebGLRenderer
} from 'three'
import { Kit, palette as c, starGeometry } from './kit'
import * as build from './buildings'
import { townHall19, townHall19Lights } from './townHall19'

const ISLAND = 7
const HALL_Z = -0.5
const HALL_SCALE = 1.14
const REACH = 9

const random = seed => () => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}

const softDot = () => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const context = canvas.getContext('2d')
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#fff')
  gradient.addColorStop(0.35, 'rgba(255,255,255,.75)')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 64, 64)
  return new CanvasTexture(canvas)
}

const cannonSpots = [[-3.9, 3.7], [4.0, 1.2]]
const elixirSpot = [3.7, -3.3]
const campSpot = [2.6, 4.2]

const buildIsland = () => {
  const kit = new Kit()
  const rand = random(11)

  // Ground, checkered like a building grid
  kit.box(ISLAND * 2, 0.9, ISLAND * 2, c.grassEdge, [0, -0.47, 0], undefined, 0.3)
  const tile = (ISLAND * 2 - 0.5) / 9
  for (let x = 0; x < 9; x++) {
    for (let z = 0; z < 9; z++) {
      kit.box(tile, 0.08, tile, (x + z) % 2 ? c.grass : c.grassAlt,
        [(x - 4) * tile, 0, (z - 4) * tile], undefined, 0)
    }
  }

  // Earth and rock beneath
  kit.box(ISLAND * 2 - 0.5, 1.0, ISLAND * 2 - 0.5, c.dirt, [0, -1.25, 0], undefined, 0.3)
  kit.cylinder(8.4, 5.6, 1.7, c.dirtDark, [0, -2.3, 0], [0, Math.PI / 4, 0], 4)
  kit.cylinder(5.5, 1.3, 3.1, c.rockDark, [0, -4.5, 0], [0, 0.6, 0], 7)
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2
    const radius = 4.2 + rand() * 1.6
    kit.rock(0.7 + rand() * 0.8, i % 3 ? c.rockDark : c.rock,
      [Math.cos(angle) * radius, -2.8 - rand() * 1.3, Math.sin(angle) * radius], [rand() * 3, rand() * 3, 0])
  }

  // Path to the town hall
  for (let i = 0; i < 5; i++) {
    kit.box(1.15, 0.08, 0.72, i % 2 ? '#d9b77d' : '#cba76b', [0, 0.05, 2.5 + i * 0.86], undefined, 0.04)
  }

  kit.at(0, 0, HALL_Z, 0, townHall19, HALL_SCALE)
  kit.at(-4.7, 0, -2.7, 0.2, build.archerTower)
  kit.at(4.7, 0, -0.9, 0, build.archerTower, 0.86)
  kit.at(-4.3, 0, 0.4, 0, build.goldStorage)
  kit.at(elixirSpot[0], 0, elixirSpot[1], 0, build.elixirFrame, 1.15)
  kit.at(-0.4, 0, -4.7, 0.2, build.hut)
  kit.at(campSpot[0], 0, campSpot[1], 0, build.camp)
  kit.at(-1.3, 0, 5.1, 0, k => build.flag(k, c.red))
  kit.at(1.3, 0, 5.2, 0, k => build.flag(k, c.blue), 0.85)
  cannonSpots.forEach(([x, z]) => kit.at(x, 0, z, 0, build.cannonBase))

  // Wall with a gate at the front
  const walls = []
  const edge = 5.9
  for (let i = -9; i <= 9; i++) {
    const p = (i / 9) * edge
    walls.push([p, 0, -edge])
    if (Math.abs(p) > 1.2) walls.push([p, 0, edge])
    if (Math.abs(i) < 9) {
      walls.push([-edge, 0, p])
      walls.push([edge, 0, p])
    }
  }

  kit.stamp(build.wallPiece, walls)

  const trees = [
    [-2.4, -4.6, 1.1], [1.7, -4.8, 0.95], [-4.7, -4.8, 0.85],
    [-2.7, 1.9, 0.7], [4.9, 3.6, 0.95], [2.3, -2.7, 0.75], [-5.0, 5.0, 0.75]
  ]
  trees.forEach(([x, z, s], i) => kit.at(x, 0, z, i, k => build.tree(k), s))
  const bushes = [[-2.0, 5.1], [4.2, 5.2], [1.2, -4.2], [-3.2, -4.9], [2.5, 1.2]]
  bushes.forEach(([x, z], i) => kit.at(x, 0, z, i * 2, build.bush))

  return kit.bake()
}

/** Floating village. Returns null when WebGL is unavailable. */
export const createVillage = (canvas, { reducedMotion = false, onReady } = {}) => {
  let renderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  } catch {
    return null
  }

  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  const camera = new PerspectiveCamera(26, 1, 1, 200)
  const world = new Group()
  scene.add(world)

  // Low evening sun, cool sky fill
  scene.add(new HemisphereLight('#a9c4ff', '#6b5a7a', 1.7))
  const sun = new DirectionalLight('#ffd7a1', 3.1)
  sun.position.set(-11, 14, 9)
  sun.castShadow = true
  sun.shadow.mapSize.set(1536, 1536)
  Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 4, far: 42 })
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.04
  scene.add(sun)
  const rim = new DirectionalLight('#7fa2ff', 1.3)
  rim.position.set(9, 6, -10)
  scene.add(rim)

  world.add(buildIsland())

  // Lit windows and doorway
  townHall19Lights.forEach(({ position: [x, y, z], size, color }) => {
    const pane = new Mesh(new BoxGeometry(...size), new MeshBasicMaterial({ color }))
    pane.position.set(x, y, z).multiplyScalar(HALL_SCALE)
    pane.position.z += HALL_Z
    pane.scale.setScalar(HALL_SCALE)
    world.add(pane)
  })

  // Elixir
  const elixir = new Mesh(
    new SphereGeometry(0.74, 24, 16),
    new MeshStandardMaterial({ color: c.elixir, roughness: 0.16, emissive: '#7a1767', emissiveIntensity: 0.55 })
  )
  elixir.position.set(elixirSpot[0], 1.08, elixirSpot[1])
  elixir.castShadow = true
  world.add(elixir)

  // Cannons follow the pointer
  const cannons = cannonSpots.map(([x, z]) => {
    const kit = new Kit()
    build.cannonBarrel(kit)
    const barrel = kit.bake({ roughness: 0.5 })
    barrel.position.set(x, 0.42, z)
    barrel.rotation.y = x < 0 ? -0.5 : 0.7
    world.add(barrel)
    return barrel
  })

  // Campfire
  const flames = [['#ff7a1f', 0.27, 0.8], ['#ffc83a', 0.17, 0.55]].map(([color, r, h]) => {
    const flame = new Mesh(new ConeGeometry(r, h, 7), new MeshBasicMaterial({ color }))
    flame.position.set(campSpot[0], 0.2 + h / 2, campSpot[1] + (h < 0.6 ? 0.12 : 0))
    world.add(flame)
    return flame
  })
  const fire = new PointLight('#ff9440', 14, 6, 2)
  fire.position.set(campSpot[0], 1.0, campSpot[1])
  world.add(fire)

  // Sky
  const dot = softDot()
  const rand = random(29)
  const skyCount = 420
  const sky = new Float32Array(skyCount * 3)
  for (let i = 0; i < skyCount; i++) {
    sky.set([(rand() - 0.5) * 110, (rand() - 0.3) * 66, -36 - rand() * 24], i * 3)
  }
  const skyGeometry = new BufferGeometry().setAttribute('position', new BufferAttribute(sky, 3))
  const skyStars = new Points(skyGeometry, new PointsMaterial({
    size: 0.6, map: dot, transparent: true, depthWrite: false, color: '#dfe8ff', opacity: 0.85
  }))
  const skyGroup = new Group()
  skyGroup.add(skyStars)
  camera.add(skyGroup)
  scene.add(camera)

  // Gold stars
  const goldStar = starGeometry(0.62)
  const starMaterial = new MeshStandardMaterial({
    color: c.gold, roughness: 0.3, metalness: 0.1, emissive: '#c46a00', emissiveIntensity: 0.42
  })
  const starSpots = [
    [-5.2, 5.6, 1.6], [-0.9, 8.3, 0.2], [5.4, 5.2, 0.4]
  ]
  const stars = starSpots.map(spot => {
    const mesh = new Mesh(goldStar, starMaterial)
    mesh.position.set(...spot)
    world.add(mesh)
    return mesh
  })

  /* ---------- Camera and size ---------- */

  const home = -0.62
  const view = { yaw: home, target: home, tiltX: 0, tiltY: 0 }
  const pointer = new Vector2(0, 0)

  const resize = () => {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(width, height, false)
    camera.aspect = width / height

    // Copy sits on the left on wide screens and on top on narrow ones.
    const wide = width >= 900
    const roomWidth = wide ? width * 0.56 : width
    const roomHeight = wide ? height * 0.9 : height * 0.56
    const halfFov = Math.tan((camera.fov * Math.PI) / 360)
    const byWidth = ((REACH * 2.1) / (2 * halfFov * camera.aspect)) * (width / roomWidth)
    const byHeight = ((REACH * 1.62) / (2 * halfFov)) * (height / roomHeight)
    const distance = Math.max(byWidth, byHeight)

    camera.position.set(0, distance * 0.47, distance * 0.883)
    camera.lookAt(0, 1.0, 0)
    camera.setViewOffset(width, height, wide ? -width * 0.21 : 0, wide ? -height * 0.03 : -height * 0.19, width, height)
    camera.updateProjectionMatrix()
    render()
  }

  const render = () => renderer.render(scene, camera)

  /* ---------- Loop ---------- */

  let frame = 0
  let last = 0
  let time = 0
  let onScreen = true

  const step = now => {
    frame = requestAnimationFrame(step)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    time += dt

    const ease = rate => 1 - Math.exp(-rate * dt)
    if (!drag) view.target += (home + Math.sin(time * 0.22) * 0.2 - view.target) * ease(0.6)
    view.yaw += (view.target - view.yaw) * ease(7)
    view.tiltX += (pointer.y * 0.035 - view.tiltX) * ease(4)
    view.tiltY += (pointer.x * 0.06 - view.tiltY) * ease(4)
    world.rotation.set(view.tiltX, view.yaw + view.tiltY, 0)
    world.position.y = Math.sin(time * 0.8) * 0.14
    skyGroup.position.set(-pointer.x * 0.5, pointer.y * 0.35, 0)

    cannons.forEach((barrel, i) => {
      const aim = (i ? 0.7 : -0.5) + pointer.x * 0.9
      barrel.rotation.y += (aim - barrel.rotation.y) * ease(3)
    })

    flames.forEach((flame, i) => {
      flame.scale.set(1 + Math.sin(time * 9 + i) * 0.1, 1 + Math.sin(time * 13 + i * 2) * 0.2, 1)
    })
    fire.intensity = 14 + Math.sin(time * 11) * 2.5 + Math.sin(time * 23) * 1.5

    stars.forEach((star, i) => {
      star.position.y = starSpots[i][1] + Math.sin(time * 1.4 + i * 2.1) * 0.24
      star.rotation.y = -view.yaw + Math.sin(time * 1.1 + i * 2) * 0.75
    })

    render()
  }

  const updateLoop = () => {
    const shouldRun = onScreen && !document.hidden && !reducedMotion
    if (shouldRun && !frame) {
      last = performance.now()
      frame = requestAnimationFrame(step)
    } else if (!shouldRun && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
    // With motion off there is no loop, so draw again whenever we come back.
    if (reducedMotion && onScreen && !document.hidden) render()
  }

  /* ---------- Input ---------- */

  let drag = null

  const onDown = event => {
    drag = { x: event.clientX, yaw: view.target }
    canvas.setPointerCapture?.(event.pointerId)
  }
  const onMove = event => {
    if (!drag) return
    const dx = event.clientX - drag.x
    view.target = drag.yaw + dx * 0.006
    if (reducedMotion) {
      world.rotation.y = view.yaw = view.target
      render()
    }
  }
  const onUp = () => { drag = null }
  const onPointer = event => {
    if (event.pointerType !== 'mouse') return
    pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1)
  }

  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  window.addEventListener('pointermove', onPointer, { passive: true })
  document.addEventListener('visibilitychange', updateLoop)

  const sizes = new ResizeObserver(resize)
  sizes.observe(canvas)
  const visibility = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    updateLoop()
  })
  visibility.observe(canvas)

  world.rotation.y = home
  resize()
  updateLoop()
  onReady?.()

  return {
    destroy() {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      visibility.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', updateLoop)
      scene.traverse(object => {
        object.geometry?.dispose()
        object.material?.dispose()
      })
      dot.dispose()
      renderer.dispose()
    }
  }
}
