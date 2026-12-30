// Apply the same world-space displacement to the eye and its target.
// Use a fresh pose each frame. Works with Three.js Vector3 or plain xyz objects.
export function follow(pose, displacement, weight = 1) {
  if (!Number.isFinite(weight)) throw new Error('Invalid tracking weight')
  const w = Math.min(1, Math.max(0, weight))
  for (const axis of ['x', 'y', 'z']) {
    const delta = displacement[axis] * w
    pose.p[axis] += delta
    pose.l[axis] += delta
  }
  return pose
}

export function impulse(t, event, frequency = 49, decay = 8) {
  const dt = t - event
  return dt <= 0 ? 0 : Math.sin(dt * frequency) * Math.exp(-decay * dt)
}
