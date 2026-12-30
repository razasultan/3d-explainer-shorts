// Map between two lists of corresponding boundaries (frames or seconds).
export function timeMap(from, to) {
  if (
    from.length < 2 ||
    from.length !== to.length ||
    [from, to].some((list) => list.some((v, i) => !Number.isFinite(v) || (i > 0 && v <= list[i - 1])))
  )
    throw new Error('Timing anchors must correspond and strictly increase')
  return (t) => {
    if (!Number.isFinite(t)) throw new Error('Invalid time')
    if (t <= from[0]) return to[0]
    const end = from.findIndex((x) => x >= t)
    if (end < 0) return to.at(-1)
    const i = end - 1
    return to[i] + ((to[end] - to[i]) * (t - from[i])) / (from[end] - from[i])
  }
}

export function boundaries(segments) {
  if (!segments.length || segments.some((s, i) => s.f1 <= s.f0 || (i && s.f0 !== segments[i - 1].f1)))
    throw new Error('Expected consecutive nonempty scenes')
  return [...segments.map((s) => s.f0), segments.at(-1).f1]
}

export function retimeKeys(referenceFrames, segments, fps = 30) {
  const map = timeMap(referenceFrames, boundaries(segments))
  return (seconds) => map(seconds * fps) / fps
}
