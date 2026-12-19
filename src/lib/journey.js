/** Camera keyframes. Each section's data-j names the one reached at its top. */
export const KEYS = [
  { p: [0, 1.65, 17.5], t: [0, 3.75, 0], fov: 44 }, // 0  arrival: path, kolam, arch
  { p: [0, 1.75, 6.4], t: [0, 3.55, -1], fov: 46 }, // 1  under the thoranam, bells
  { p: [0, 1.75, -0.6], t: [0, 2.2, -14], fov: 52 }, // 2  through the arch
  { p: [0, 1.8, -10.5], t: [0, 2.4, -33], fov: 40 }, // 3  inside: the mandapam far away
  { p: [1.3, 2.0, -20.5], t: [-0.4, 2.7, -33], fov: 44 }, // 4  facts float past
  { p: [-1.4, 2.25, -26.6], t: [0, 2.6, -33.5], fov: 46 }, // 5  at the stage
  { p: [-7.6, 1.95, -17.0], t: [-12.7, 2.2, -21], fov: 46 }, // 6  the portal across the aisle
  { p: [-10.2, 1.9, -19.0], t: [-12.7, 2.15, -21], fov: 48 }, // 7  at the portal
  { p: [-2.2, 3.4, -12.6], t: [0.5, 2.8, -31], fov: 42 }, // 8  calendar: a quiet long view
  { p: [0, 2.0, -17], t: [0, 2.5, -33], fov: 44 }, // 9  farewell starts inside
  { p: [0, 2.2, -4.8], t: [0, 2.7, -30], fov: 50 }, // 10 backing out of the door
  { p: [0, 3.4, 7.5], t: [0, 3.8, -14], fov: 46 }, // 11 back under the arch
  { p: [11, 9.2, 33], t: [0, 4.6, -11], fov: 38 }, // 12 the whole hall, glowing
]
export const J_END = KEYS.length - 1
