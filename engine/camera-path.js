// Rows: [seconds, ...numeric channels]. Return a new row at each sample.
// Harmonic tangents stop at reversals, so focus and lens values do not overshoot.
export function cameraPath(rows, period = null) {
  const keys = rows.map((row) => [...row]).sort((a, b) => a[0] - b[0])
  if (
    keys.length < 2 ||
    keys.some(
      (k, i) =>
        k.length !== keys[0].length ||
        k.length < 2 ||
        !k.every(Number.isFinite) ||
        (i && k[0] <= keys[i - 1][0]),
    )
  )
    throw new Error('Use distinct times and equal, finite camera channels')
  const first = keys[0],
    last = keys.at(-1)
  const loop = period != null
  if (loop && (!Number.isFinite(period) || first[0] !== 0 || last[0] >= period))
    throw new Error('A loop starts at 0 and omits the duplicate endpoint')
  const shifted = (k, t) => [t, ...k.slice(1)]
  keys.unshift(loop ? shifted(last, last[0] - period) : shifted(first, first[0] - 1))
  if (loop) keys.push(shifted(first, period), shifted(keys[2], keys[2][0] + period))
  else keys.push(shifted(last, last[0] + 1))
  function slope(a, b, c, j) {
    const m = (b[j] - a[j]) / (b[0] - a[0]),
      n = (c[j] - b[j]) / (c[0] - b[0])
    return m * n > 0 ? (2 * m * n) / (m + n) : 0
  }
  return (time) => {
    if (!Number.isFinite(time)) throw new Error('Invalid sample time')
    const t = loop ? ((time % period) + period) % period : Math.max(first[0], Math.min(last[0], time))
    let i = 1
    while (keys[i + 1][0] < t) i++
    const [a, b, c, d] = keys.slice(i - 1, i + 3)
    const dt = c[0] - b[0],
      u = (t - b[0]) / dt
    return b.map((x, j) =>
      j === 0
        ? t
        : x +
          (c[j] - x) * u * u * (3 - 2 * u) +
          dt * u * (1 - u) * ((1 - u) * slope(a, b, c, j) - u * slope(b, c, d, j)),
    )
  }
}
