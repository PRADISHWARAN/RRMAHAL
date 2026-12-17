/**
 * Kolam generator — "mirror curves" (the maths behind sikku / kambi kolams).
 *
 * A grid of m × n dots (pulli). The kolam line travels diagonally between the
 * dots, passing through "gates" — the midpoints between neighbouring dots and
 * the frame. At the frame it bounces back; at an internal gate it either
 * crosses straight through, or bounces off a tiny two-sided mirror that we
 * place there. Different mirror layouts give different kolams; with the
 * right layout the whole design becomes one unbroken line, like a real
 * sikku kolam drawn without lifting the hand.
 *
 * Coordinates: dots sit at (2i+1, 2j+1); the frame is [0, 2m] × [0, 2n].
 * Gates are integer points with x + y odd.
 */

const key = (x, y) => `${x},${y}`

/**
 * @param {number} m columns of dots
 * @param {number} n rows of dots
 * @param {Record<string,'H'|'V'>} mirrors  gate "x,y" → 'H' (flip vertical motion) | 'V' (flip horizontal motion)
 * @returns {{ curves: Array<Array<[number,number]>>, dots: Array<[number,number]>, width:number, height:number }}
 */
export function traceKolam(m, n, mirrors = {}) {
  const W = 2 * m
  const H = 2 * n
  const visited = new Set()
  const curves = []

  const stateKey = (x, y, dx, dy) => `${x},${y},${dx},${dy}`

  // every gate on the frame or between dots
  const gates = []
  for (let x = 0; x <= W; x++) {
    for (let y = 0; y <= H; y++) {
      if ((x + y) % 2 === 1) gates.push([x, y])
    }
  }

  const step = (x, y, dx, dy) => {
    // decide bounce at the gate we are standing on
    const onLeft = x === 0
    const onRight = x === W
    const onBottom = y === 0
    const onTop = y === H
    if ((onLeft && dx < 0) || (onRight && dx > 0)) dx = -dx
    if ((onBottom && dy < 0) || (onTop && dy > 0)) dy = -dy
    const mir = mirrors[key(x, y)]
    if (mir === 'H') dy = -dy
    else if (mir === 'V') dx = -dx
    return [x + dx, y + dy, dx, dy]
  }

  for (const [gx, gy] of gates) {
    for (const [sdx, sdy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      // A state is "arrived at this gate moving (dx, dy)". It is only real
      // if the previous gate (x - dx, y - dy) lies inside the frame.
      const px = gx - sdx
      const py = gy - sdy
      if (px < 0 || px > W || py < 0 || py > H) continue
      const sk = stateKey(gx, gy, sdx, sdy)
      if (visited.has(sk)) continue

      // trace forward: we arrive at (gx,gy) moving (sdx,sdy) *before* bounce
      let x = gx
      let y = gy
      let dx = sdx
      let dy = sdy
      const pts = []
      let guard = 0
      while (guard++ < 100000) {
        const k = stateKey(x, y, dx, dy)
        if (visited.has(k)) break
        visited.add(k)
        // reverse traversal of the same curve arrives here moving the other way
        pts.push([x, y])
        ;[x, y, dx, dy] = step(x, y, dx, dy)
      }
      if (pts.length > 2) {
        // mark reverse states so the same curve isn't found backwards
        markReverse(pts, visited, W, H, mirrors, stateKey)
        curves.push(pts)
      }
    }
  }

  const dots = []
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) dots.push([2 * i + 1, 2 * j + 1])
  return { curves, dots, width: W, height: H }
}

// Walk the curve backwards and mark those arrival-states visited.
function markReverse(pts, visited, W, H, mirrors, stateKey) {
  const L = pts.length
  for (let i = 0; i < L; i++) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[(i - 1 + L) % L]
    // arriving at x1,y1 coming from x0,y0 (reverse direction)
    const dx = Math.sign(x1 - x0)
    const dy = Math.sign(y1 - y0)
    visited.add(stateKey(x1, y1, dx, dy))
  }
}

/** Count how many separate lines a layout produces. */
export const countCurves = (m, n, mirrors) => traceKolam(m, n, mirrors).curves.length

/**
 * Turn the gate sequence into a smooth SVG path: the line runs through the
 * midpoints of consecutive gates and uses each gate as a quadratic control
 * point — straight through crossings, softly rounded at every bounce, which
 * gives the characteristic loops around each pulli.
 */
export function curveToPath(pts, scale = 1, ox = 0, oy = 0) {
  const L = pts.length
  const P = (p) => [ox + p[0] * scale, oy + p[1] * scale]
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const f = (v) => +v.toFixed(2)
  const m0 = P(mid(pts[0], pts[1 % L]))
  let d = `M${f(m0[0])} ${f(m0[1])}`
  for (let i = 1; i <= L; i++) {
    const c = P(pts[i % L])
    const m = P(mid(pts[i % L], pts[(i + 1) % L]))
    d += `Q${f(c[0])} ${f(c[1])} ${f(m[0])} ${f(m[1])}`
  }
  return d + 'Z'
}

/**
 * Sample the smooth curve as a polyline (for canvas drawing, 3D, arc-length).
 * Returns an array of [x, y] in kolam units.
 */
export function curveToPolyline(pts, samplesPerSeg = 8) {
  const L = pts.length
  const out = []
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  for (let i = 0; i < L; i++) {
    const a = mid(pts[i], pts[(i + 1) % L])
    const c = pts[(i + 1) % L]
    const b = mid(pts[(i + 1) % L], pts[(i + 2) % L])
    for (let s = 0; s < samplesPerSeg; s++) {
      const t = s / samplesPerSeg
      const u = 1 - t
      out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]])
    }
  }
  out.push(out[0])
  return out
}

/* ------------------------------------------------------------------ */
/* Symmetric layouts. Found by searching 4-fold symmetric mirror sets  */
/* (see scripts note in README); hard-coded so every visit is the same */
/* ------------------------------------------------------------------ */

/**
 * Build a mirror map with 4-fold rotational symmetry from a list of
 * "seed" gates in one quadrant: [x, y, 'H'|'V'].
 */
export function symmetricMirrors(m, seeds, dihedral = false) {
  const W = 2 * m
  const out = {}
  const put = (x, y, t) => {
    let px = x
    let py = y
    let pt = t
    for (let r = 0; r < 4; r++) {
      out[key(px, py)] = pt
      // rotate 90° about centre: (x, y) → (W - y, x); H ↔ V
      ;[px, py] = [W - py, px]
      pt = pt === 'H' ? 'V' : 'H'
    }
  }
  for (const [x, y, t] of seeds) {
    put(x, y, t)
    // mirror across the vertical axis keeps the mirror's orientation
    if (dihedral) put(W - x, y, t)
  }
  return out
}

/**
 * The four kolams used across the site (deterministic seeds, chosen by eye):
 *   mark     3×3, one line        — header mark, favicon
 *   loader   5×5, five strokes    — preloader, drawn stroke by stroke
 *   success  5×5, one line        — enquiry sent
 *   ground   7×7, one line        — chalked at the entrance, a diya on every dot
 */
const SPECS = {
  mark: [3, 1, 4, 0.4],
  loader: [5, 5, 3, 0.5],
  success: [5, 1, 2, 0.6],
  ground: [7, 1, 3, 0.6],
}
const cache = {}

export function getKolam(name) {
  if (!cache[name]) {
    const [m, want, seed, density] = SPECS[name]
    cache[name] = findKolam(m, want, seed, density, false)
  }
  return cache[name]
}

/** SVG-ready description: viewBox size, path strings and dot positions. */
export function kolamSvgData(name, unit = 10, pad = 6) {
  const k = getKolam(name)
  const size = k.width * unit + pad * 2
  return {
    size,
    paths: k.curves.map((c) => curveToPath(c, unit, pad, pad)),
    dots: k.dots.map(([x, y]) => [pad + x * unit, pad + y * unit]),
  }
}

/**
 * Deterministic search for a 4-fold symmetric layout producing `want` curves.
 * Cheap (a few ms) — run once at module load for each named kolam.
 */
export function findKolam(m, want, seed = 1, density = 0.35, dihedral = false) {
  let s = seed >>> 0
  const rand = () => {
    // mulberry32
    s |= 0
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const W = 2 * m
  // internal gates in the lower-left quadrant (inclusive of centre lines)
  const quad = []
  for (let x = 1; x < W; x++) {
    for (let y = 1; y < W; y++) {
      if ((x + y) % 2 !== 1) continue
      // fundamental domain: a quarter (rotations) or an eighth (rotations + reflections)
      if (dihedral ? x <= m && y < m && y < x : x <= m && y < m) quad.push([x, y])
    }
  }
  for (let attempt = 0; attempt < 4000; attempt++) {
    const seeds = []
    for (const [x, y] of quad) {
      const r = rand()
      if (r < density / 2) seeds.push([x, y, 'H'])
      else if (r < density) seeds.push([x, y, 'V'])
    }
    const mirrors = symmetricMirrors(m, seeds, dihedral)
    const res = traceKolam(m, m, mirrors)
    if (res.curves.length === want) {
      // prefer long, evenly-filled curves: every gate should be used
      const used = res.curves.reduce((a, c) => a + c.length, 0)
      if (used >= quadGateCount(m) * 0.98) return { m, mirrors, ...res }
    }
  }
  return { m, mirrors: {}, ...traceKolam(m, m, {}) }
}

function quadGateCount(m) {
  // total gate-visits for a full kolam: each internal gate visited twice
  // (crossing) or twice (bounce), frame gates once.
  const W = 2 * m
  let c = 0
  for (let x = 0; x <= W; x++) for (let y = 0; y <= W; y++) {
    if ((x + y) % 2 !== 1) continue
    const frame = x === 0 || y === 0 || x === W || y === W
    c += frame ? 1 : 2
  }
  return c
}

/** Total length of a polyline. */
export function polylineLength(poly) {
  let L = 0
  for (let i = 1; i < poly.length; i++) {
    L += Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1])
  }
  return L
}
