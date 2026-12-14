/**
 * Geometry for the `TrainLoading` track.
 *
 * The track is a Catmull-Rom spline through a handful of hand-placed points,
 * converted to cubic Bezier segments so it can be drawn as one SVG path. The
 * same spline is flattened once into an arc-length table, so the animation can
 * place the train (and the sleepers) exactly on the drawn line by distance,
 * without measuring the DOM on every frame.
 *
 * All coordinates use the component's SVG user space (a 1200-wide viewBox).
 * The first and last points sit far outside that viewBox, which is what lets
 * the train enter and leave the screen unseen.
 */

export type TrackPoint = { x: number; y: number }

export type TrackSample = TrackPoint & {
  /** Tangent direction in degrees, ready for `rotate(...)`. */
  angle: number
  /** Distance from the start of the track, in user units. */
  distance: number
}

/**
 * Control points of the centre line. X must increase; Y is the elevation and
 * moves by small amounts, so the track reads as a real line with gentle
 * gradients rather than a sine wave.
 */
const CONTROL_POINTS: TrackPoint[] = [
  { x: -320, y: 200 },
  { x: -100, y: 186 },
  { x: 160, y: 166 },
  { x: 420, y: 184 },
  { x: 680, y: 208 },
  { x: 940, y: 190 },
  { x: 1180, y: 162 },
  { x: 1400, y: 178 },
  { x: 1520, y: 190 },
]

/** Samples per Bezier segment when flattening. 32 is smooth at this scale. */
const SAMPLES_PER_SEGMENT = 32

type Cubic = {
  start: TrackPoint
  control1: TrackPoint
  control2: TrackPoint
  end: TrackPoint
}

/** Two decimals is sub-pixel precision here and keeps the path string small. */
function round(value: number): number {
  return Math.round(value * 100) / 100
}

/**
 * Catmull-Rom to cubic Bezier. Each segment uses its two neighbours as
 * tangents, so consecutive curves share a tangent and the joins are smooth.
 */
function toCubics(points: TrackPoint[]): Cubic[] {
  const cubics: Cubic[] = []

  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[index - 1] ?? points[index]
    const start = points[index]
    const end = points[index + 1]
    const next = points[index + 2] ?? points[index + 1]

    cubics.push({
      start,
      control1: {
        x: start.x + (end.x - previous.x) / 6,
        y: start.y + (end.y - previous.y) / 6,
      },
      control2: {
        x: end.x - (next.x - start.x) / 6,
        y: end.y - (next.y - start.y) / 6,
      },
      end,
    })
  }

  return cubics
}

function pointOnCubic(cubic: Cubic, t: number): TrackPoint {
  const mt = 1 - t
  const a = mt * mt * mt
  const b = 3 * mt * mt * t
  const c = 3 * mt * t * t
  const d = t * t * t

  return {
    x:
      a * cubic.start.x +
      b * cubic.control1.x +
      c * cubic.control2.x +
      d * cubic.end.x,
    y:
      a * cubic.start.y +
      b * cubic.control1.y +
      c * cubic.control2.y +
      d * cubic.end.y,
  }
}

/** First derivative: the direction the train is pointing. */
function tangentOnCubic(cubic: Cubic, t: number): TrackPoint {
  const mt = 1 - t
  const a = 3 * mt * mt
  const b = 6 * mt * t
  const c = 3 * t * t

  return {
    x:
      a * (cubic.control1.x - cubic.start.x) +
      b * (cubic.control2.x - cubic.control1.x) +
      c * (cubic.end.x - cubic.control2.x),
    y:
      a * (cubic.control1.y - cubic.start.y) +
      b * (cubic.control2.y - cubic.control1.y) +
      c * (cubic.end.y - cubic.control2.y),
  }
}

const cubics = toCubics(CONTROL_POINTS)

/** The centre line as one SVG path. */
export const TRACK_PATH = cubics
  .map((cubic, index) => {
    const move =
      index === 0 ? `M ${round(cubic.start.x)} ${round(cubic.start.y)}` : ""
    return `${move} C ${round(cubic.control1.x)} ${round(cubic.control1.y)} ${round(cubic.control2.x)} ${round(cubic.control2.y)} ${round(cubic.end.x)} ${round(cubic.end.y)}`
  })
  .join("")

/** Flattens the spline and records the running distance at every sample. */
function buildSamples(): TrackSample[] {
  const samples: TrackSample[] = []
  let distance = 0
  let previous: TrackPoint | null = null
  let previousAngle = 0

  for (const cubic of cubics) {
    for (let step = 0; step <= SAMPLES_PER_SEGMENT; step += 1) {
      // The first sample of a segment is the last sample of the previous one.
      if (step === 0 && samples.length > 0) continue

      const t = step / SAMPLES_PER_SEGMENT
      const point = pointOnCubic(cubic, t)
      const tangent = tangentOnCubic(cubic, t)
      const magnitude = Math.hypot(tangent.x, tangent.y)

      if (previous) {
        distance += Math.hypot(point.x - previous.x, point.y - previous.y)
      }

      // A zero-length tangent would mean a cusp; keep the last angle instead.
      const angle =
        magnitude > 1e-9
          ? Math.atan2(tangent.y, tangent.x) * (180 / Math.PI)
          : previousAngle

      samples.push({ ...point, angle, distance })
      previous = point
      previousAngle = angle
    }
  }

  return samples
}

const samples = buildSamples()

/** Total length of the centre line. */
export const TRACK_LENGTH = samples[samples.length - 1].distance

/**
 * The point, tangent, and distance at `distance` along the track.
 *
 * Values outside the track are clamped to its ends, so a caller cannot get
 * `NaN` coordinates by asking for a negative distance (which happens to the
 * coach at the very start of a loop).
 */
export function pointAtDistance(distance: number): TrackSample {
  const clamped = Math.min(Math.max(distance, 0), TRACK_LENGTH)

  let low = 0
  let high = samples.length - 1

  while (low < high) {
    const middle = (low + high) >> 1
    if (samples[middle].distance < clamped) low = middle + 1
    else high = middle
  }

  const next = samples[low]
  const previous = samples[low - 1] ?? next
  const span = next.distance - previous.distance
  const ratio = span > 0 ? (clamped - previous.distance) / span : 0

  return {
    x: previous.x + (next.x - previous.x) * ratio,
    y: previous.y + (next.y - previous.y) * ratio,
    angle: previous.angle + (next.angle - previous.angle) * ratio,
    distance: clamped,
  }
}

/** Evenly spaced points along the track, used to draw the sleepers. */
export function sleeperPositions(spacing: number): TrackSample[] {
  const positions: TrackSample[] = []

  for (
    let distance = spacing / 2;
    distance < TRACK_LENGTH;
    distance += spacing
  ) {
    positions.push(pointAtDistance(distance))
  }

  return positions
}
