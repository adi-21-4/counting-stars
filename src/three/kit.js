import {
  BoxGeometry,
  BufferAttribute,
  Color,
  ConeGeometry,
  CylinderGeometry,
  Euler,
  ExtrudeGeometry,
  IcosahedronGeometry,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  Shape,
  SphereGeometry,
  Vector3
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const palette = {
  grass: '#7cb83c',
  grassAlt: '#8cc747',
  grassEdge: '#5b962c',
  dirt: '#9a6238',
  dirtDark: '#74462a',
  rock: '#8d8fa6',
  rockDark: '#6a6c86',
  stone: '#c4c3cf',
  stoneDark: '#94939f',
  wood: '#a8683a',
  woodDark: '#74431f',
  plaster: '#f0d9ab',
  roof: '#e2702b',
  roofDark: '#b84e1b',
  gold: '#ffc42e',
  goldDark: '#e8950f',
  elixir: '#e24fc4',
  iron: '#484a5e',
  ironDark: '#30313f',
  red: '#d8402f',
  blue: '#3b7fd9',
  leaf: '#4f9a35',
  leafDark: '#3b7d2c'
}

/** Five-pointed star outline with slightly rounded tips. */
export const starShape = (outer = 1, inner = 0.52) => {
  const points = []
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 ? inner : outer
    const angle = Math.PI / 2 + (i * Math.PI) / 5
    points.push([Math.cos(angle) * radius, Math.sin(angle) * radius])
  }

  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const shape = new Shape()

  points.forEach((point, i) => {
    const before = points[(i + 9) % 10]
    const after = points[(i + 1) % 10]
    const rounding = i % 2 ? 0.12 : 0.24
    const from = lerp(point, before, rounding)
    const to = lerp(point, after, rounding)

    if (i === 0) shape.moveTo(...from)
    else shape.lineTo(...from)
    shape.quadraticCurveTo(...point, ...to)
  })

  shape.closePath()
  return shape
}

export const starGeometry = (size = 1, depth = 0.34) => {
  const geometry = new ExtrudeGeometry(starShape(size, size * 0.52), {
    depth: depth * size,
    bevelEnabled: true,
    bevelThickness: 0.16 * size,
    bevelSize: 0.12 * size,
    bevelSegments: 3,
    curveSegments: 4
  })
  geometry.center()
  return geometry
}

/**
 * Collects simple coloured parts and bakes them into a single mesh, so a whole
 * building (or the whole village) costs one draw call.
 */
export class Kit {
  constructor() {
    this.parts = []
    this.origin = new Matrix4()
  }

  /** Run `build` with everything it adds moved to x/y/z, turned by ry. */
  at(x, y, z, ry, build, scale = 1) {
    const previous = this.origin
    this.origin = previous.clone().multiply(
      new Matrix4().compose(
        new Vector3(x, y, z),
        new Quaternion().setFromEuler(new Euler(0, ry, 0)),
        new Vector3(scale, scale, scale)
      )
    )
    build(this)
    this.origin = previous
    return this
  }

  /** Build once, then copy to many positions. */
  stamp(build, positions) {
    const piece = new Kit()
    build(piece)
    const geometry = mergeGeometries(piece.parts)
    piece.parts.forEach(part => part.dispose())
    positions.forEach(([x, y, z]) => this.parts.push(geometry.clone().translate(x, y, z)))
    geometry.dispose()
    return this
  }

  add(geometry, color, position = [0, 0, 0], rotation = [0, 0, 0]) {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry
    const matrix = new Matrix4().compose(
      new Vector3(...position),
      new Quaternion().setFromEuler(new Euler(...rotation)),
      new Vector3(1, 1, 1)
    )
    flat.applyMatrix4(this.origin.clone().multiply(matrix))

    for (const name of Object.keys(flat.attributes)) {
      if (name !== 'position' && name !== 'normal') flat.deleteAttribute(name)
    }

    const { r, g, b } = new Color(color)
    const count = flat.attributes.position.count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) colors.set([r, g, b], i * 3)
    flat.setAttribute('color', new BufferAttribute(colors, 3))

    this.parts.push(flat)
    return this
  }

  box(w, h, d, color, position, rotation, bevel = 0.05) {
    const radius = Math.min(bevel, w / 3, h / 3, d / 3)
    const geometry = radius > 0.01
      ? new RoundedBoxGeometry(w, h, d, 1, radius)
      : new BoxGeometry(w, h, d)
    return this.add(geometry, color, position, rotation)
  }

  cylinder(top, bottom, h, color, position, rotation, sides = 12) {
    return this.add(new CylinderGeometry(top, bottom, h, sides), color, position, rotation)
  }

  cone(radius, h, color, position, rotation, sides = 4) {
    return this.add(new ConeGeometry(radius, h, sides), color, position, rotation)
  }

  sphere(radius, color, position, detail = 16) {
    return this.add(new SphereGeometry(radius, detail, Math.round(detail * 0.7)), color, position)
  }

  rock(radius, color, position, rotation, detail = 0) {
    return this.add(new IcosahedronGeometry(radius, detail), color, position, rotation)
  }

  star(size, color, position, rotation) {
    return this.add(starGeometry(size), color, position, rotation)
  }

  bake({ roughness = 0.78, metalness = 0 } = {}) {
    const mesh = new Mesh(
      mergeGeometries(this.parts),
      new MeshStandardMaterial({ vertexColors: true, roughness, metalness })
    )
    mesh.castShadow = true
    mesh.receiveShadow = true
    this.parts.forEach(part => part.dispose())
    this.parts = []
    return mesh
  }
}
