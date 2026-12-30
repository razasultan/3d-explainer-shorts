# Camera choreography

## Which one to use
**New film: `path()` in `engine/path.js`.** The points sit on spoken words, leave out what follows from the distance, lean into turns by themselves and may each belong to a different moving thing. See [engine](engine.md) and `examples/close-camera/`. Distances, tilt and pace: [look and camera](look-and-camera.md).
**`cameraPath()` in `engine/camera-path.js`** is the plain curve through rows of numbers. The train example and the ambience tool use it. Take it for other values that have to run smoothly, or to retime a film whose camera was written in seconds.

## Direction
Choose the question each move answers. Approach a mechanism before it changes, keep the moving faces of both parts in view during contact and leave after the result is readable on a phone. An empty seat needs space around it. A moving control needs its pivot in view.

```js
import {cameraPath} from '/engine/camera-path.js'
import {follow,impulse} from '/engine/subject-tracking.js'
import {V} from '/engine/engine.js'
import {T0,END} from '/engine/ctx.js'

// Time, eye xyz, aim xyz, vertical FOV, roll, aperture, shadow extent, AO, follow weight.
const sample=cameraPath([
  [0,        1,2,4, 0,1,0, 50,0,.01,6,.12,0],
  [END*.35,  2,1,3, 0,1,0, 42,.02,.006,4,.1,1],
  [END*.68, -1,2,5, 0,1,0, 54,0,.009,7,.13,.5]
],END)
export function shot(local){
  const t=(T0+local)%END, k=sample(t)
  const pose={p:V(...k.slice(1,4)),l:V(...k.slice(4,7)),fov:k[7],roll:k[8],ap:k[9],sh:k[10],ao:k[11]}
  follow(pose,V(0,0,Math.sin(t*2*Math.PI/END)),k[12])
  pose.roll+=.005*impulse(t,.35*END)
  return pose
}
```

Rows must use the same channel order and distinct times. The sampler uses bounded cubic Hermite interpolation and harmonic tangents that flatten at a reversal. Supply a period for a cyclic path, begin at zero and omit the duplicated end pose. Without a period the endpoints hold. Unwrap angle values before interpolation. Inspect rapid aim changes, shallow focus, vertical views and obstacles. Smooth numeric interpolation alone cannot prevent a collision.

For a moving subject, compute its displacement from a chosen reference pose. Add it once to both eye and aim using follow. Blend the weight from zero to one during the approach. For rotations, transform local eye and target through the subject's world matrix. Keep roll, camera shake and blur subordinate to the action.
