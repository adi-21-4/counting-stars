import { palette as c } from './kit'

/*
 * Original low-poly buildings. Each takes a Kit and draws at its origin,
 * standing on y = 0 and facing +z.
 */

const quarter = Math.PI / 4

export const archerTower = kit => {
  kit.box(1.4, 0.24, 1.4, c.stone, [0, 0.12, 0], undefined, 0.08)
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) {
      kit.box(0.2, 2.1, 0.2, c.wood, [x * 0.45, 1.2, z * 0.45], [z * 0.09, 0, -x * 0.09], 0.05)
    }
  }
  for (const [y, w] of [[0.85, 1.16], [1.55, 1.0]]) {
    for (const s of [-1, 1]) {
      kit.box(w, 0.13, 0.13, c.woodDark, [0, y, s * w * 0.44])
      kit.box(0.13, 0.13, w, c.woodDark, [s * w * 0.44, y, 0])
    }
  }
  kit.box(1.36, 0.18, 1.36, c.wood, [0, 2.28, 0], undefined, 0.05)
  for (let i = 0; i < 4; i++) {
    kit.at(0, 2.36, 0, i * Math.PI / 2, k => {
      for (const x of [-0.5, 0, 0.5]) k.box(0.3, 0.38, 0.14, c.woodDark, [x, 0.19, 0.62], undefined, 0.04)
    })
  }
  // Lookout
  kit.cylinder(0.2, 0.26, 0.5, c.blue, [0, 2.62, 0])
  kit.sphere(0.19, '#f0b98c', [0, 2.98, 0], 12)
  kit.cone(0.25, 0.32, c.red, [0, 3.2, 0], undefined, 12)
}

export const cannonBase = kit => {
  kit.box(1.25, 0.2, 1.25, c.stone, [0, 0.1, 0], undefined, 0.08)
  kit.cylinder(0.42, 0.5, 0.26, c.stoneDark, [0, 0.32, 0])
}

export const cannonBarrel = kit => {
  const tilt = Math.PI / 2 - 0.2
  kit.box(0.68, 0.34, 0.5, c.wood, [0, 0.12, -0.02], undefined, 0.07)
  for (const s of [-1, 1]) {
    kit.cylinder(0.27, 0.27, 0.13, c.woodDark, [s * 0.42, 0.14, 0], [0, 0, Math.PI / 2])
    kit.cylinder(0.09, 0.09, 0.18, c.gold, [s * 0.43, 0.14, 0], [0, 0, Math.PI / 2])
  }
  kit.cylinder(0.24, 0.31, 1.05, c.iron, [0, 0.46, 0.22], [tilt, 0, 0], 16)
  kit.cylinder(0.31, 0.31, 0.16, c.ironDark, [0, 0.56, 0.72], [tilt, 0, 0], 16)
  kit.cylinder(0.17, 0.17, 0.02, '#15151d', [0, 0.578, 0.806], [tilt, 0, 0], 16)
  kit.sphere(0.31, c.iron, [0, 0.36, -0.28], 14)
}

export const goldStorage = kit => {
  kit.box(1.9, 0.24, 1.9, c.stone, [0, 0.12, 0], undefined, 0.08)
  kit.box(1.5, 0.75, 1.5, c.wood, [0, 0.6, 0], undefined, 0.07)
  for (const x of [-0.74, 0.74]) {
    for (const z of [-0.74, 0.74]) kit.box(0.24, 1.0, 0.24, c.goldDark, [x, 0.7, z], undefined, 0.06)
  }
  const coins = [
    [0, 1.12, 0, 0.42], [0.36, 1.06, 0.28, 0.28], [-0.36, 1.06, 0.3, 0.3],
    [0.34, 1.06, -0.34, 0.3], [-0.34, 1.06, -0.32, 0.27], [0.02, 1.06, 0.46, 0.25]
  ]
  coins.forEach(([x, y, z, r], i) => kit.rock(r, i % 2 ? c.goldDark : c.gold, [x, y, z], [i, i * 2, 0], 1))
}

export const elixirFrame = kit => {
  kit.cylinder(0.95, 1.02, 0.26, c.stone, [0, 0.13, 0], undefined, 8)
  for (let i = 0; i < 4; i++) {
    const a = quarter + i * Math.PI / 2
    kit.box(0.16, 1.35, 0.16, c.goldDark, [Math.cos(a) * 0.72, 0.9, Math.sin(a) * 0.72], [0, -a, 0], 0.05)
  }
  kit.cylinder(0.32, 0.46, 0.22, c.goldDark, [0, 1.72, 0], undefined, 12)
  kit.sphere(0.13, c.gold, [0, 1.88, 0], 10)
}

export const hut = kit => {
  kit.cylinder(0.72, 0.78, 0.72, c.plaster, [0, 0.36, 0], undefined, 10)
  kit.cone(1.08, 1.0, '#d2a13f', [0, 1.18, 0], undefined, 10)
  kit.cylinder(1.1, 1.02, 0.1, '#ad7f2b', [0, 0.7, 0], undefined, 10)
  kit.box(0.42, 0.56, 0.12, c.woodDark, [0, 0.32, 0.74], undefined, 0.05)
}

export const camp = kit => {
  kit.cylinder(1.35, 1.42, 0.08, '#c79a5c', [0, 0.04, 0], undefined, 16)
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2
    kit.rock(0.13, c.rock, [Math.cos(a) * 0.4, 0.12, Math.sin(a) * 0.4], [i, i, 0])
  }
  for (let i = 0; i < 3; i++) {
    kit.cylinder(0.07, 0.07, 0.62, c.woodDark, [0, 0.17, 0], [Math.PI / 2 - 0.2, i * 2.1, 0], 6)
  }
  kit.cylinder(0.14, 0.14, 0.9, c.wood, [-0.88, 0.2, 0.3], [Math.PI / 2, 0, 0.3], 8)
  kit.cylinder(0.14, 0.14, 0.9, c.wood, [0.3, 0.2, -0.92], [Math.PI / 2, 0, 1.3], 8)
}

export const wallPiece = kit => {
  kit.box(0.6, 0.66, 0.6, c.stoneDark, [0, 0.33, 0], undefined, 0.09)
  kit.box(0.5, 0.26, 0.5, c.stone, [0, 0.72, 0], undefined, 0.1)
}

export const tree = (kit, tall = 1) => {
  kit.cylinder(0.13, 0.18, 0.5, c.woodDark, [0, 0.25, 0], undefined, 7)
  kit.cone(0.72, 0.95 * tall, c.leafDark, [0, 0.85, 0], [0, 0.3, 0], 7)
  kit.cone(0.56, 0.85 * tall, c.leaf, [0, 1.35 * tall, 0], [0, 0.8, 0], 7)
  kit.cone(0.38, 0.7 * tall, '#64b043', [0, 1.85 * tall, 0], [0, 1.2, 0], 7)
}

export const bush = kit => {
  kit.rock(0.34, c.leaf, [0, 0.2, 0], [0.4, 0, 0], 1)
  kit.rock(0.25, c.leafDark, [0.3, 0.14, 0.12], [0, 1, 0], 1)
}

export const flag = (kit, color = c.red) => {
  kit.cylinder(0.055, 0.07, 2.1, c.woodDark, [0, 1.05, 0], undefined, 8)
  kit.sphere(0.1, c.gold, [0, 2.14, 0], 10)
  kit.box(0.86, 0.52, 0.06, color, [0.46, 1.76, 0], undefined, 0.03)
  kit.star(0.15, c.gold, [0.46, 1.76, 0.04])
}
