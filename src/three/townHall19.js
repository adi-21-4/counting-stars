import { CatmullRomCurve3, ExtrudeGeometry, Shape, TorusGeometry, TubeGeometry, Vector3 } from 'three'

/*
 * Town Hall 19, modelled after the in-game building. Stands on y = 0 with the
 * door facing +z.
 */

const c = {
  stone: '#8b92ac',
  stoneLight: '#adb5cd',
  stoneDark: '#555a72',
  slate: '#403f47',
  slateAlt: '#4c4b54',
  slateDark: '#2d2f3d',
  gold: '#dcb04c',
  goldDark: '#b97a1c',
  bone: '#f0e6d2',
  marble: '#dfe2ee',
  carpet: '#c22a3e',
  wood: '#c08a5a',
  ember: '#ff6a2b'
}

const ROOF_TILT = 0.6
const pyramid = (kit, size, height, color, position, rotation = [0, 0, 0]) =>
  kit.cone(size, height, color, position, [rotation[0], Math.PI / 4 + rotation[1], rotation[2]])

/* ---------- Roof: a plank wing on each side ---------- */

const roofWing = (kit, side) => {
  const middle = [side * 1.5, 2.68]
  const tilt = -side * ROOF_TILT

  for (let i = 0; i < 7; i++) {
    const lift = i % 2 ? 0.03 : 0
    kit.box(1.5, 0.17, 0.5, i % 2 ? c.slateAlt : c.slate,
      [middle[0], middle[1] + lift, (i - 3) * 0.48], [0, 0, tilt + (i % 3 - 1) * 0.02], 0.04)
  }

  // Gold edging, hooked over at the eaves
  for (const z of [-1.76, 1.76]) {
    kit.box(1.62, 0.3, 0.22, c.gold, [middle[0], middle[1] + 0.05, z], [0, 0, tilt], 0.05)
    kit.box(0.3, 0.5, 0.26, c.gold, [side * 2.14, 2.12, z], [0, 0, tilt * 0.3], 0.05)
  }
  kit.box(0.5, 0.3, 0.36, c.gold, [side * 1.02, 3.06, 0], [0, 0, tilt], 0.06)
}

/* ---------- Corner buttress ---------- */

const buttress = kit => {
  kit.cylinder(0.56, 0.62, 0.42, c.slate, [0, 0.21, 0], [0, Math.PI / 8, 0], 8)
  kit.box(0.46, 2.0, 0.46, c.stone, [0, 1.25, 0], undefined, 0.07)
  kit.box(0.58, 0.24, 0.58, c.gold, [0, 1.22, 0], undefined, 0.05)
  kit.box(0.56, 0.2, 0.56, c.stoneLight, [0, 2.14, 0], undefined, 0.05)
  // Feet along both outer faces
  for (const [x, z, rx, rz] of [[0.42, 0, 0, 0.5], [0, 0.42, -0.5, 0]]) {
    kit.box(0.32, 0.75, 0.32, c.stoneLight, [x, 0.62, z], [rx, 0, rz], 0.06)
    kit.box(0.38, 0.32, 0.38, c.gold, [x * 1.55, 0.18, z * 1.55], undefined, 0.05)
    pyramid(kit, 0.17, 0.18, c.gold, [x * 1.55, 0.42, z * 1.55])
  }
}

/* ---------- Bay window ---------- */

const bay = kit => {
  kit.cylinder(0.86, 1.0, 0.42, c.slate, [0, 0.21, 0], [0, Math.PI / 8, 0], 8)
  kit.cylinder(0.8, 0.88, 0.5, c.stoneDark, [0, 0.64, 0], [0, Math.PI / 8, 0], 8)
  kit.cylinder(0.92, 0.84, 0.13, c.gold, [0, 0.94, 0], [0, Math.PI / 8, 0], 8)
  kit.cylinder(0.72, 0.72, 0.03, c.slateDark, [0, 1.01, 0], [0, Math.PI / 8, 0], 8)
}

/* ---------- Shield over the door ---------- */

const shieldShape = (size, half = 0) => {
  const shape = new Shape()
  const left = half > 0 ? 0 : -size
  const right = half < 0 ? 0 : size
  shape.moveTo(left, left ? size * 0.82 : size)
  if (!half) shape.lineTo(0, size)
  shape.lineTo(right, right ? size * 0.82 : size)
  if (right) shape.quadraticCurveTo(size, -size * 0.45, 0, -size * 1.1)
  else shape.lineTo(0, -size * 1.1)
  if (left) shape.quadraticCurveTo(-size, -size * 0.45, -size, size * 0.82)
  shape.closePath()
  return shape
}

const shield = kit => {
  const plate = (size, half, depth) =>
    new ExtrudeGeometry(shieldShape(size, half), { depth, bevelEnabled: false, curveSegments: 6 })
  kit.add(plate(0.5, 0, 0.12), c.gold)
  kit.add(plate(0.4, -1, 0.05), c.wood, [0, 0, 0.12])
  kit.add(plate(0.4, 1, 0.05), c.carpet, [0, 0, 0.12])
}

/* ---------- Horn ---------- */

const horn = kit => {
  const curve = new CatmullRomCurve3([
    [-1.6, 0.92], [-1.05, 0.42], [-0.3, 0.16], [0.45, 0.2], [1.05, 0.46]
  ].map(([x, y]) => new Vector3(x, y, 0)))
  const radiusAt = t => 0.13 + 0.4 * t ** 0.85

  // A tube whose radius grows towards the mouth
  const steps = 18
  const sides = 12
  const tube = new TubeGeometry(curve, steps, 1, sides)
  const { position, normal } = tube.attributes
  for (let i = 0; i < position.count; i++) {
    const t = Math.floor(i / (sides + 1)) / steps
    const shrink = radiusAt(t) - 1
    position.setXYZ(i,
      position.getX(i) + normal.getX(i) * shrink,
      position.getY(i) + normal.getY(i) * shrink,
      position.getZ(i) + normal.getZ(i) * shrink)
  }
  kit.add(tube, c.bone)

  const ring = (t, thickness, extra, segments = 12) => {
    const point = curve.getPointAt(t)
    const tangent = curve.getTangentAt(t)
    const geometry = new TorusGeometry(radiusAt(t) + extra, thickness, 4, segments)
    geometry.rotateY(Math.PI / 2)
    kit.add(geometry, c.gold, point.toArray(), [0, 0, Math.atan2(tangent.y, tangent.x)])
    return { point, angle: Math.atan2(tangent.y, tangent.x) }
  }

  ring(0.02, 0.08, 0.05)
  ring(0.4, 0.1, 0.04)
  ring(0.62, 0.1, 0.04)
  const { point, angle } = ring(1, 0.17, 0.08, 8)

  // Mouth: dark inside, four points around the rim
  kit.cylinder(0.5, 0.5, 0.05, c.goldDark, point.toArray(), [0, 0, angle - Math.PI / 2], 8)
  kit.cylinder(0.42, 0.42, 0.07, '#33241c', point.toArray(), [0, 0, angle - Math.PI / 2], 8)
  const up = new Vector3(-Math.sin(angle), Math.cos(angle), 0)
  for (const s of [-1, 1]) {
    pyramid(kit, 0.16, 0.26, c.gold, [point.x, point.y, s * 0.82], [s * Math.PI / 2, 0, 0])
  }
  pyramid(kit, 0.16, 0.26, c.gold, point.clone().addScaledVector(up, 0.82).toArray(), [0, 0, angle])
}

/* ---------- Whole building ---------- */

export const townHall19 = kit => {
  kit.box(3.6, 0.42, 3.6, c.slate, [0, 0.21, 0], undefined, 0.1)
  kit.box(2.9, 2.0, 2.9, c.stoneDark, [0, 1.4, 0], undefined, 0.06)
  kit.box(1.9, 2.6, 3.16, c.stone, [0, 1.7, 0], undefined, 0.06)

  // A few raised blocks so the walls read as masonry
  for (const [x, y] of [[-0.78, 2.3], [0.78, 2.05], [-0.8, 1.25], [0.8, 0.9]]) {
    for (const s of [-1, 1]) kit.box(0.34, 0.24, 0.08, c.stoneLight, [x, y, s * 1.58], undefined, 0.02)
  }

  for (const side of [-1, 1]) {
    roofWing(kit, side)
    kit.at(side * 1.5, 0, 0, 0, bay)
  }
  for (const [x, z, ry] of [[1, 1, 0], [1, -1, Math.PI / 2], [-1, -1, Math.PI], [-1, 1, -Math.PI / 2]]) {
    // The feet point along +x and +z, so turn each corner outwards
    kit.at(x * 1.68, 0, z * 1.62, ry, buttress)
  }

  // Window frames above the bays
  for (const side of [-1, 1]) {
    for (const z of [-0.62, 0, 0.62]) kit.box(0.12, 1.0, 0.14, c.stoneLight, [side * 1.5, 1.5, z], undefined, 0.02)
    kit.box(0.12, 0.1, 1.3, c.stoneLight, [side * 1.5, 1.5, 0], undefined, 0.02)
  }

  // Doorway
  for (const s of [-1, 1]) {
    kit.box(0.32, 0.75, 0.34, c.gold, [s * 0.62, 0.85, 1.64], undefined, 0.05)
    kit.box(0.28, 0.72, 0.3, c.gold, [s * 0.6, 1.52, 1.63], undefined, 0.05)
  }
  kit.box(1.62, 0.32, 0.38, c.gold, [0, 1.98, 1.65], undefined, 0.06)
  for (const x of [-0.3, -0.1, 0.1, 0.3]) kit.box(0.07, 0.55, 0.07, c.slateDark, [x, 1.6, 1.66], undefined, 0)

  // Carpeted steps
  for (let i = 0; i < 4; i++) {
    const height = 0.5 - i * 0.12
    kit.box(1.16, height, 0.24, c.marble, [0, height / 2, 1.78 + i * 0.22], undefined, 0.03)
    kit.box(0.56, height + 0.03, 0.25, c.carpet, [0, height / 2 + 0.01, 1.785 + i * 0.22], undefined, 0)
  }
  for (const s of [-1, 1]) {
    kit.cylinder(0.19, 0.23, 0.4, c.slate, [s * 0.86, 0.2, 2.2], undefined, 8)
    kit.cylinder(0.23, 0.23, 0.07, c.gold, [s * 0.86, 0.41, 2.2], undefined, 8)
    kit.cylinder(0.15, 0.15, 0.03, c.ember, [s * 0.86, 0.46, 2.2], undefined, 8)
  }
  kit.at(0, 2.58, 1.58, 0, shield)

  // Turret that carries the horn
  kit.box(2.1, 0.22, 3.3, c.stoneLight, [0, 3.08, 0], undefined, 0.06)
  kit.cylinder(1.06, 1.16, 0.42, c.slate, [0, 3.38, 0], [0, Math.PI / 8, 0], 8)
  kit.cylinder(0.84, 0.94, 0.4, c.slateAlt, [0, 3.76, 0], [0, Math.PI / 8, 0], 8)
  for (let i = 0; i < 4; i++) {
    kit.at(0, 3.18, 0, i * Math.PI / 2, k => {
      k.box(0.3, 0.6, 0.28, c.stone, [0, 0.3, 1.08], undefined, 0.05)
      pyramid(k, 0.21, 0.24, c.stoneLight, [0, 0.72, 1.08])
    })
  }
  kit.at(0, 3.98, 0, -1.95, horn, 1.12)
}

/** Panes that glow: position, size and colour. */
export const townHall19Lights = [
  ...[-1, 1].flatMap(side => [-0.31, 0.31].map(z => (
    { position: [side * 1.47, 1.48, z], size: [0.06, 0.86, 0.46], color: '#ffd64a' }
  ))),
  { position: [0, 1.2, 1.57], size: [0.94, 1.4, 0.06], color: '#e2471f' }
]
