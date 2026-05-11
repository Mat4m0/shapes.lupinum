/**
 * SVG path builders for parametric shapes.
 *
 * All builders return a `d=` string. Numbers are rounded to 3 decimals to keep
 * the output stable across re-renders and small to serialize.
 */

import type { LShape, NotchCorner, RectShape, StadiumShape } from '@/shapes/types'

const f = (n: number) => Math.round(n * 1000) / 1000

/**
 * Rounded rectangle with per-corner radii (tl, tr, br, bl).
 * SVG's rx/ry attrs only support uniform radii — we build the path manually.
 *
 * Path direction: clockwise starting at the top edge just after the TL corner.
 */
export function rectPath(s: RectShape): string {
  return roundedRectPath(s.x, s.y, s.w, s.h, s.radii.tl, s.radii.tr, s.radii.br, s.radii.bl)
}

export function roundedRectPath(
  x: number, y: number, w: number, h: number,
  rtl: number, rtr: number, rbr: number, rbl: number
): string {
  // Clamp radii so adjacent radii don't exceed the edge length.
  const top = w, bottom = w, left = h, right = h
  const sx = Math.min(1, top / Math.max(rtl + rtr, 0.0001))
  const sy = Math.min(1, right / Math.max(rtr + rbr, 0.0001))
  const sz = Math.min(1, bottom / Math.max(rbr + rbl, 0.0001))
  const sw = Math.min(1, left / Math.max(rbl + rtl, 0.0001))
  const tl = Math.max(0, rtl * Math.min(sx, sw))
  const tr = Math.max(0, rtr * Math.min(sx, sy))
  const br = Math.max(0, rbr * Math.min(sy, sz))
  const bl = Math.max(0, rbl * Math.min(sz, sw))

  return [
    `M ${f(x + tl)} ${f(y)}`,
    `L ${f(x + w - tr)} ${f(y)}`,
    tr > 0 ? `A ${f(tr)} ${f(tr)} 0 0 1 ${f(x + w)} ${f(y + tr)}` : '',
    `L ${f(x + w)} ${f(y + h - br)}`,
    br > 0 ? `A ${f(br)} ${f(br)} 0 0 1 ${f(x + w - br)} ${f(y + h)}` : '',
    `L ${f(x + bl)} ${f(y + h)}`,
    bl > 0 ? `A ${f(bl)} ${f(bl)} 0 0 1 ${f(x)} ${f(y + h - bl)}` : '',
    `L ${f(x)} ${f(y + tl)}`,
    tl > 0 ? `A ${f(tl)} ${f(tl)} 0 0 1 ${f(x + tl)} ${f(y)}` : '',
    'Z',
  ].filter(Boolean).join(' ')
}

/**
 * Circle / ellipse — uses two half-arcs so the path string format is uniform
 * with the others (and we can apply transforms later if needed).
 */
export function ellipsePath(cx: number, cy: number, rx: number, ry: number): string {
  return [
    `M ${f(cx - rx)} ${f(cy)}`,
    `A ${f(rx)} ${f(ry)} 0 1 0 ${f(cx + rx)} ${f(cy)}`,
    `A ${f(rx)} ${f(ry)} 0 1 0 ${f(cx - rx)} ${f(cy)}`,
    'Z',
  ].join(' ')
}

/**
 * Stadium / pill — rounded rect where the short-axis caps are full half-circles.
 */
export function stadiumPath(s: StadiumShape): string {
  // The orientation toggle is only meaningful when w === h; otherwise the
  // shorter axis is always capped. Treat it as a hint to force which axis caps
  // when both dims could.
  const r = s.orientation === 'horizontal'
    ? s.h / 2
    : s.orientation === 'vertical'
      ? s.w / 2
      : Math.min(s.w, s.h) / 2
  return roundedRectPath(s.x, s.y, s.w, s.h, r, r, r, r)
}

/**
 * L-shape — 6 corners (4 outer convex + 2 inner concave).
 *
 * The notch is a rectangle cut from one of the four outer corners.
 * Path is built per-corner in clockwise order, with concave corners flagged
 * sweep-flag=0 instead of 1.
 *
 * We work in local (un-notched) corner names: tl/tr/br/bl are the four
 * outer corners of the bounding rect. The notch removes one of them and
 * introduces two new inner corners which we call innerA (first along the CW
 * traversal) and innerB (second).
 *
 * Example: notchCorner='tr' (top-right is cut out)
 *   start at tl → traverse top → at the cut, dive down (innerA) → run left
 *   along the bottom of the notch → at the bottom-left of the notch, turn down
 *   (innerB) → continue down the right edge to br → bl → close.
 */
export function lShapePath(s: LShape): string {
  const { x, y, w, h, notchW, notchH, notchCorner } = s
  const { tl, tr, br, bl, innerA, innerB } = s.radii

  // Clamp notch and radii so we never produce a degenerate path.
  const nW = Math.max(0, Math.min(notchW, w - 1))
  const nH = Math.max(0, Math.min(notchH, h - 1))
  const RTL = Math.max(0, tl), RTR = Math.max(0, tr), RBR = Math.max(0, br), RBL = Math.max(0, bl)
  const RA = Math.max(0, innerA), RB = Math.max(0, innerB)

  // Build path differently per notch corner.
  // For each notch corner we list the corner points and which radius applies
  // and whether the corner is concave (sweep 0) or convex (sweep 1).
  type Pt = { x: number; y: number; r: number; concave: boolean }
  let pts: Pt[]

  switch (notchCorner) {
    case 'tr': {
      // CW: TL → top edge → outer-top of notch → inner corner → inner-bottom of notch → right edge → BR → BL → close
      pts = [
        { x: x,           y: y,           r: RTL, concave: false }, // TL
        { x: x + w - nW,  y: y,           r: RA,  concave: true  }, // outer cut at top (innerA)
        { x: x + w - nW,  y: y + nH,      r: RA,  concave: false }, // ... we'll handle below
        // The "inner notch" is two corners: at (w-nW, 0) going down then at (w-nW, nH) going right.
        // To keep things clean we list 6 corners total:
        // TL (convex), [outer top end] -> we actually need: notch-top-left (concave),
        // notch-inner (convex), notch-bottom-right (concave), then BR, BL.
        // Restart with a cleaner enumeration below.
      ]
      // Cleaner enumeration:
      pts = [
        { x: x,           y: y,           r: RTL, concave: false }, // TL convex
        { x: x + w - nW,  y: y,           r: RA,  concave: true  }, // top edge meets notch (concave)
        { x: x + w - nW,  y: y + nH,      r: RTR, concave: false }, // inside corner of L (convex from cut)
        { x: x + w,       y: y + nH,      r: RB,  concave: true  }, // right edge meets notch (concave)
        { x: x + w,       y: y + h,       r: RBR, concave: false }, // BR convex
        { x: x,           y: y + h,       r: RBL, concave: false }, // BL convex
      ]
      break
    }
    case 'tl': {
      pts = [
        { x: x + nW,      y: y,           r: RTL, concave: false }, // top-left of remaining L (was outer TL position)
        { x: x + w,       y: y,           r: RTR, concave: false }, // TR convex
        { x: x + w,       y: y + h,       r: RBR, concave: false }, // BR convex
        { x: x,           y: y + h,       r: RBL, concave: false }, // BL convex
        { x: x,           y: y + nH,      r: RA,  concave: true  }, // left edge meets notch (concave)
        { x: x + nW,      y: y + nH,      r: RB,  concave: true  }, // inside corner -> actually this is convex from cut
      ]
      // Correct concavity: at the notch, both edges that meet the cutout are concave from inside.
      pts[5].concave = false // inside corner of L is convex
      break
    }
    case 'br': {
      pts = [
        { x: x,           y: y,           r: RTL, concave: false }, // TL
        { x: x + w,       y: y,           r: RTR, concave: false }, // TR
        { x: x + w,       y: y + h - nH,  r: RA,  concave: true  }, // right edge meets notch (concave)
        { x: x + w - nW,  y: y + h - nH,  r: RBR, concave: false }, // inside corner of L (convex)
        { x: x + w - nW,  y: y + h,       r: RB,  concave: true  }, // bottom edge meets notch (concave)
        { x: x,           y: y + h,       r: RBL, concave: false }, // BL
      ]
      break
    }
    case 'bl': {
      pts = [
        { x: x,           y: y,           r: RTL, concave: false }, // TL
        { x: x + w,       y: y,           r: RTR, concave: false }, // TR
        { x: x + w,       y: y + h,       r: RBR, concave: false }, // BR
        { x: x + nW,      y: y + h,       r: RA,  concave: true  }, // bottom edge meets notch (concave)
        { x: x + nW,      y: y + h - nH,  r: RBL, concave: false }, // inside corner of L (convex)
        { x: x,           y: y + h - nH,  r: RB,  concave: true  }, // left edge meets notch (concave)
      ]
      break
    }
  }

  return polygonRoundedPath(pts)
}

/**
 * Build a path string from a list of corners (already in CW order).
 * Each corner has a radius and a concave flag. For each corner we compute
 * the two tangent points on the entry and exit edges and draw the connecting
 * arc.
 */
function polygonRoundedPath(pts: { x: number; y: number; r: number; concave: boolean }[]): string {
  const n = pts.length
  const parts: string[] = []

  // Compute clamped radii: each corner's radius can't exceed half of either
  // adjacent edge length.
  const clamped = pts.map((p, i) => {
    const prev = pts[(i - 1 + n) % n]
    const next = pts[(i + 1) % n]
    const lenPrev = Math.hypot(p.x - prev.x, p.y - prev.y)
    const lenNext = Math.hypot(p.x - next.x, p.y - next.y)
    return Math.max(0, Math.min(p.r, lenPrev / 2, lenNext / 2))
  })

  for (let i = 0; i < n; i++) {
    const p = pts[i]
    const prev = pts[(i - 1 + n) % n]
    const next = pts[(i + 1) % n]
    const r = clamped[i]

    const fromPrev = unitVec(prev.x - p.x, prev.y - p.y)
    const toNext = unitVec(next.x - p.x, next.y - p.y)
    const entry = { x: p.x + fromPrev.x * r, y: p.y + fromPrev.y * r }
    const exit = { x: p.x + toNext.x * r, y: p.y + toNext.y * r }

    if (i === 0) {
      parts.push(`M ${f(entry.x)} ${f(entry.y)}`)
    } else {
      parts.push(`L ${f(entry.x)} ${f(entry.y)}`)
    }
    if (r > 0) {
      const sweep = p.concave ? 0 : 1
      parts.push(`A ${f(r)} ${f(r)} 0 0 ${sweep} ${f(exit.x)} ${f(exit.y)}`)
    } else {
      parts.push(`L ${f(exit.x)} ${f(exit.y)}`)
    }
  }
  parts.push('Z')
  return parts.join(' ')
}

function unitVec(dx: number, dy: number): { x: number; y: number } {
  const len = Math.hypot(dx, dy) || 1
  return { x: dx / len, y: dy / len }
}

/** Coordinates of the inner concave corner of an L-shape (the inside corner of the cutout). */
export function lShapeInnerCorner(s: LShape): { x: number; y: number } {
  switch (s.notchCorner) {
    case 'tr': return { x: s.x + s.w - s.notchW, y: s.y + s.notchH }
    case 'tl': return { x: s.x + s.notchW,       y: s.y + s.notchH }
    case 'br': return { x: s.x + s.w - s.notchW, y: s.y + s.h - s.notchH }
    case 'bl': return { x: s.x + s.notchW,       y: s.y + s.h - s.notchH }
  }
}

/** The two anchor points where the notch meets the outer rect edges. */
export function lShapeNotchAnchors(s: LShape): { a: { x: number; y: number }; b: { x: number; y: number } } {
  const c: NotchCorner = s.notchCorner
  switch (c) {
    case 'tr': return { a: { x: s.x + s.w - s.notchW, y: s.y }, b: { x: s.x + s.w, y: s.y + s.notchH } }
    case 'tl': return { a: { x: s.x + s.notchW,       y: s.y }, b: { x: s.x, y: s.y + s.notchH } }
    case 'br': return { a: { x: s.x + s.w, y: s.y + s.h - s.notchH }, b: { x: s.x + s.w - s.notchW, y: s.y + s.h } }
    case 'bl': return { a: { x: s.x,       y: s.y + s.h - s.notchH }, b: { x: s.x + s.notchW, y: s.y + s.h } }
  }
}
