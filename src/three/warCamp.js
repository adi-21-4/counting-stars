import {
  CircleGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PerspectiveCamera,
  Scene,
  Shape,
  SphereGeometry,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer
} from 'three'
import { Kit, palette as c, starGeometry } from './kit'
import * as build from './buildings'

const HOME = -0.42
const CANNON = [2.25, 0.42, 1.05]
const CANNON_TURN = 0.75
const SHOT_EVERY = 4.2

const slab = (points, depth, thickness, size) => {
  const shape = new Shape()
  points.forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
  shape.closePath()
  const geometry = new ExtrudeGeometry(shape, {
    depth, bevelEnabled: true, bevelThickness: thickness, bevelSize: size, bevelSegments: 1
  })
  return geometry.translate(0, 0, -depth / 2)
}

/** Greatsword, point down, with the tip at the origin. */
const greatsword = kit => {
  // One wide bevel gives the blade its ground edges.
  kit.add(slab([[0, 0.3], [0.2, 0.85], [0.25, 3.3], [-0.25, 3.3], [-0.2, 0.85]], 0.05, 0.1, 0.17), '#c3daff')
  kit.box(0.14, 2.1, 0.3, '#8ea6d0', [0, 2.2, 0], undefined, 0.04)
  // Guard sweeping up at both ends
  kit.box(1.3, 0.3, 0.46, c.gold, [0, 3.52, 0], undefined, 0.1)
  for (const s of [-1, 1]) {
    kit.box(0.62, 0.27, 0.4, c.gold, [s * 0.83, 3.42, 0], [0, 0, s * -0.42], 0.09)
    kit.sphere(0.2, c.goldDark, [s * 1.13, 3.27, 0], 12)
  }
  kit.add(new SphereGeometry(0.17, 14, 10), c.red, [0, 3.52, 0.2])
  kit.cylinder(0.14, 0.16, 1.05, c.woodDark, [0, 4.16, 0], undefined, 10)
  for (let i = 0; i < 4; i++) kit.add(new TorusGeometry(0.16, 0.035, 6, 14), c.wood, [0, 3.84 + i * 0.22, 0], [Math.PI / 2, 0, 0])
  kit.sphere(0.27, c.gold, [0, 4.82, 0], 16)
}

const roundShield = kit => {
  const flat = [Math.PI / 2, 0, 0]
  kit.cylinder(1.12, 1.12, 0.2, c.wood, [0, 0, 0], flat, 28)
  for (let i = -2; i <= 2; i++) kit.box(0.035, 2 * Math.sqrt(1 - (i * 0.38) ** 2), 0.03, c.woodDark, [i * 0.38, 0, 0.1], undefined, 0)
  kit.cylinder(0.78, 0.78, 0.06, c.blue, [0, 0, 0.12], flat, 28)
  kit.add(new TorusGeometry(1.1, 0.13, 10, 32), c.gold)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    kit.sphere(0.07, c.goldDark, [Math.cos(a) * 1.1, Math.sin(a) * 1.1, 0.13], 8)
  }
  kit.star(0.48, c.gold, [0, 0, 0.24])
}

const buildCamp = () => {
  const kit = new Kit()

  // Floating ground
  kit.cylinder(3.75, 3.6, 0.5, c.grassEdge, [0, -0.25, 0], undefined, 11)
  kit.cylinder(3.62, 3.62, 0.08, c.grass, [0, 0.02, 0], undefined, 11)
  kit.cylinder(3.5, 2.7, 0.7, c.dirt, [0, -0.83, 0], undefined, 11)
  kit.cylinder(2.7, 1.0, 1.3, c.rockDark, [0, -1.8, 0], [0, 0.4, 0], 8)
  kit.cylinder(1.9, 2.05, 0.06, '#cba76b', [0.35, 0.06, 0.9], undefined, 12)

  // Rock holding the sword
  kit.rock(1.15, c.rock, [-0.45, 0.4, -0.55], [0.4, 0.3, 0])
  kit.rock(0.8, c.stoneDark, [0.45, 0.25, -0.75], [1, 0.8, 0.3])
  kit.rock(0.65, c.rockDark, [-1.35, 0.2, -0.25], [0.2, 1.4, 0.6])
  kit.rock(0.34, c.rock, [-2.7, 0.18, 1.1], [0.5, 0, 1])
  kit.rock(0.26, c.stoneDark, [1.0, 0.14, 2.75], [0, 1, 1])

  kit.at(-3.0, 0, -0.75, 0.2, k => build.flag(k, c.red), 1.55)
  kit.at(2.2, 0, -1.8, -0.1, k => build.flag(k, c.blue), 1.55)
  kit.at(CANNON[0], 0, CANNON[2], 0, build.cannonBase, 1.15)

  // Spare cannonballs
  const balls = [[0, 0.24, 0], [0.46, 0.24, 0], [0.23, 0.24, 0.4], [0.23, 0.6, 0.14]]
  balls.forEach(([x, y, z]) => kit.sphere(0.24, c.iron, [x + 0.75, y, z + 1.85], 14))

  return kit.bake({ roughness: 0.7 })
}

/** Live war camp for the battle panel. Returns null when WebGL is unavailable. */
export const createWarCamp = (canvas, { reducedMotion = false, onReady } = {}) => {
  let renderer
  try {
    renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true })
  } catch {
    return null
  }
  renderer.toneMapping = NeutralToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  const camera = new PerspectiveCamera(24, 1, 1, 80)
  const world = new Group()
  scene.add(world)

  scene.add(new HemisphereLight('#e6ecff', '#7a5a74', 1.9))
  const sun = new DirectionalLight('#ffe0b0', 3)
  sun.position.set(-5, 9, 7)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -5.5, right: 5.5, top: 6.5, bottom: -5, near: 1, far: 26 })
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.03
  scene.add(sun)
  const rim = new DirectionalLight('#ffb27a', 1.6)
  rim.position.set(6, 4, -7)
  scene.add(rim)

  world.add(buildCamp())

  const swordKit = new Kit()
  greatsword(swordKit)
  const sword = swordKit.bake({ roughness: 0.36 })
  sword.position.set(-0.3, 0.35, -0.5)
  sword.rotation.set(-0.05, 0.12, 0.13)
  world.add(sword)

  const shieldKit = new Kit()
  roundShield(shieldKit)
  const shield = shieldKit.bake({ roughness: 0.5 })
  shield.position.set(-1.3, 1.12, 0.85)
  shield.rotation.set(-0.3, -0.12, 0.1)
  world.add(shield)

  const barrelKit = new Kit()
  build.cannonBarrel(barrelKit)
  const barrel = barrelKit.bake({ roughness: 0.45 })
  barrel.scale.setScalar(1.15)
  barrel.position.set(...CANNON)
  barrel.rotation.y = CANNON_TURN
  world.add(barrel)

  // Three stars, the best result in a war attack
  const starShape = starGeometry(0.58)
  const gold = new MeshStandardMaterial({ color: c.gold, roughness: 0.3, emissive: '#c46a00', emissiveIntensity: 0.42 })
  const starSpots = [[-1.75, 5.3, 0], [0.05, 6.15, 0], [1.85, 5.3, 0]]
  const stars = starSpots.map((spot, i) => {
    const star = new Mesh(starShape, gold)
    star.position.set(...spot)
    star.scale.setScalar(i === 1 ? 1.3 : 1)
    world.add(star)
    return star
  })

  // Muzzle smoke
  const puffShape = new SphereGeometry(0.3, 12, 9)
  const puffs = Array.from({ length: 6 }, (_, i) => {
    const puff = new Mesh(puffShape, new MeshBasicMaterial({ color: i % 2 ? '#fff1e2' : '#ffd9b8', transparent: true, depthWrite: false }))
    puff.visible = false
    world.add(puff)
    return puff
  })
  const flash = new Mesh(new CircleGeometry(0.5, 9), new MeshBasicMaterial({ color: '#ffd24a', transparent: true, depthWrite: false }))
  flash.visible = false
  world.add(flash)

  // Barrel mouth, measured from the model
  barrel.geometry.computeBoundingBox()
  const { max } = barrel.geometry.boundingBox
  const forward = new Vector3(Math.sin(CANNON_TURN), 0, Math.cos(CANNON_TURN))
  const mouth = new Vector3(0, max.y * 0.6, max.z).multiplyScalar(1.15).applyAxisAngle(new Vector3(0, 1, 0), CANNON_TURN).add(barrel.position)

  const view = { yaw: HOME, target: HOME, tilt: 0 }
  const pointer = new Vector2()
  let drag = null
  let frame = 0
  let last = 0
  let time = 0
  let onScreen = true

  const render = () => renderer.render(scene, camera)

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = canvas
    if (!width || !height) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    const reach = Math.tan((camera.fov * Math.PI) / 360)
    const distance = Math.max(10.4 / (2 * reach), 8.6 / (2 * reach * camera.aspect))
    camera.position.set(0, 2.2 + distance * 0.24, distance * 0.97)
    camera.lookAt(0, 2.15, 0)
    camera.updateProjectionMatrix()
    render()
  }

  const fire = t => {
    const kick = t < 0.5 ? Math.sin(Math.min(t / 0.5, 1) * Math.PI) * 0.26 : 0
    barrel.position.set(CANNON[0], CANNON[1], CANNON[2]).addScaledVector(forward, -kick)
    flash.visible = t < 0.12
    flash.position.copy(mouth)
    flash.quaternion.copy(world.quaternion).invert().multiply(camera.quaternion)
    puffs.forEach((puff, i) => {
      const age = (t - i * 0.05) / 1.5
      puff.visible = age > 0 && age < 1
      if (!puff.visible) return
      const out = 1 - (1 - age) ** 3
      puff.position.copy(mouth).addScaledVector(forward, out * (0.4 + i * 0.22))
      puff.position.y += out * (0.25 + (i % 3) * 0.28)
      puff.position.x += Math.sin(i * 2.4) * out * 0.35
      puff.scale.setScalar(0.5 + out * 1.1)
      puff.material.opacity = 0.9 * (1 - age)
    })
  }

  const step = now => {
    frame = requestAnimationFrame(step)
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    time += dt
    const ease = rate => 1 - Math.exp(-rate * dt)

    if (!drag) view.target += (HOME + Math.sin(time * 0.35) * 0.22 + pointer.x * 0.16 - view.target) * ease(1.6)
    view.yaw += (view.target - view.yaw) * ease(7)
    view.tilt += (pointer.y * 0.04 - view.tilt) * ease(4)
    world.rotation.set(view.tilt, view.yaw, 0)
    world.position.y = Math.sin(time * 0.9) * 0.1

    stars.forEach((star, i) => {
      star.position.y = starSpots[i][1] + Math.sin(time * 1.5 + i * 0.9) * 0.13
      star.rotation.y = -view.yaw + Math.sin(time * 1.1 + i) * 0.5
    })
    fire((time + SHOT_EVERY - 1) % SHOT_EVERY)
    render()
  }

  const updateLoop = () => {
    const visible = onScreen && !document.hidden
    if (visible && !reducedMotion && !frame) {
      last = performance.now()
      frame = requestAnimationFrame(step)
    } else if (!visible && frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
    if (reducedMotion && visible) render()
  }

  const onDown = event => {
    drag = { x: event.clientX, yaw: view.target }
    canvas.setPointerCapture?.(event.pointerId)
  }
  const onMove = event => {
    if (!drag) return
    view.target = drag.yaw + (event.clientX - drag.x) * 0.008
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

  world.rotation.y = HOME
  stars.forEach(star => { star.rotation.y = -HOME })
  resize()
  updateLoop()
  onReady?.()

  return {
    destroy() {
      cancelAnimationFrame(frame)
      sizes.disconnect()
      visibility.disconnect()
      window.removeEventListener('pointermove', onPointer)
      document.removeEventListener('visibilitychange', updateLoop)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      scene.traverse(object => {
        object.geometry?.dispose()
        object.material?.dispose()
      })
      renderer.dispose()
    }
  }
}
