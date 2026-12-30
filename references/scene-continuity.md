# Time, space and continuity

Keep the story in a consistent coordinate system. For large scenes, move the environment relative to the subject, recycle background modules outside the lens and drive wheel rotation and surface travel from the same distance. Use a seed for irregular detail. Each evaluation must work at arbitrary time, including backwards during review. Never accumulate translation or pose history in shot().

Use T0 + local for shared action. The clock comes from rounded frame boundaries. For loops wrap at END. Derive action times from when(line, word, occurrence) and check chronological order after each voice edit. Rebuild the same world on each page. SHOT-specific geometry is fine when it is outside adjacent sightlines.

Use `retimeKeys(referenceFrames,timeline.segments)` from /engine/animation-timing.js for camera poses originally authored in seconds. Import timeline from /engine/ctx.js. Keep the approved boundary list, one start per line and the final exclusive endpoint. It must match the new scene count and ordering. The function maps each old time proportionally within its corresponding new line. For a non-looping project include the opening cover offset in both timelines. Subtract the current cover offset when sampling a path in T0 coordinates.

Keep live spoken cues out of that transformation. An absolute key tied to when() is already on the new clock. Check near-collisions between those keys and proportional keys. Reauthor anchors after adding, reordering or splitting lines. Inspect scene boundaries, repeated background patterns, prop states, actor exits and the opening pose with the new audio.
