# Engine

See also [camera choreography](camera-choreography.md), [frame-based retiming](scene-continuity.md) and [character performance](character-animation.md). Use `timeline` from ctx.js, never a project address written into a scene.

A scene file is a normal JavaScript module in the project folder. It exports:
- `shot(t)`: sets the world for second `t` of this line and returns the camera
- `cuts`: times of hard cuts inside the line, so motion blur never mixes two shots
- `fast(t)`: 1, or up to 2 in very fast moves for smoother blur

The tool opens the page once per line. Build only what that line needs: `if(SHOT==='s3'){...}`. Start from `template/scenes.js`; it shows every basic idea in 50 lines.

```js
import {S,V,mix,ss,out,mv,look,M} from '/engine/engine.js';
import * as X from '/engine/sets.js';
import {Kit} from '/engine/kit.js';
import {SHOT,DUR,at} from '/engine/ctx.js';
```

`shot(t)` must give the same picture for the same `t`, in any order. Use `rng(seed)`, never `Math.random()`.

## Default look: `engine/shiny.js`
```js
import {B,P,COL,CLOTH,glow,lamp,mood,rim,streaks,H} from '/engine/shiny.js';
const b=new B();b.box(0,1,0, 2,.1,1, COL.yellow,P.paint);b.cyl(0,2,0,.3,.3,.1,COL.steel,P.steel);group.add(b.mesh());
const e=new B();e.box(0,2.3,0,1.5,.02,1,[9,7.8,6]);const m=glow.clone();group.add(e.mesh(m));   // lamp panel: m.color.setScalar(power)
```
- Units are metres. One `B` for everything that moves together. Kinds `P`: steel, chrome, paint, concrete, wood, iron, rubber, glass, plain.
- In `shot(t)`: `mood(d,power)` first (`d` 1 day, .5 dusk, 0 night), then the scene, then `rim(c.l,c.p,d,power)` with the camera. Never leave `rim` out, also not by day: it turns the light panels with the camera.
- `mood(d,power,{wear:.3})`: 0 new, .7 normal, 1 old.
- `mood(d,power,{shine:2.2})`: how strongly parts mirror the panels. 1 is normal, 2-3 for close-ups of metal and paint. `sun`, `sunc` and `dir` from `look` work here too.
- Own panels for a scene: `mat.envMap=panels([...PANELS.slice(0,2),{at:[x,y,z],w:1,h:3,c:[8,12,20]}])` (import `mat`, `panels`, `PANELS`). Positions are for a camera at +z. Build it once at load, not in `shot(t)`.
- Floors and table tops mirror the panels only a little, on purpose, or they turn pale blue.
- `lamp(pos,colour,strength,reach)`; set `.intensity` in `shot(t)`.
- `streaks(n).set(i=>[x,y,z,radius,vx,vy,vz])` sparks. Take the speed relative to the thing the camera follows, or they smear sideways.
- `H(i,k)` is a repeatable random number for particles.

## People: `engine/people.js`
```js
import {actor,calm,walk,falling,scared,relief,jolt,blend} from '/engine/people.js';
const a=actor({c:CLOTH[1],i:3});a.g.position.set(0,0,0);group.add(a.g);
a.set(blend(calm(3,t),scared(3,t,off),ss(t,off+.04,off+.24)));   // in shot(t); off = second of the fright
```
`i` 0-9 gives another skin, hair and way of moving (3 and 8 are bald, 4 and 9 have a beard). Own poses: hands and feet are targets in metres, see the top of the file. An elbow that goes through a wall is fixed with `el` / `er` (direction in which the elbow points).

## Clothes and hands: `engine/clothes.js`
```js
const a=dress(actor({c:[.02,.10,.14],i:0}),{vest:true,cap:[.02,.04,.06],gloves:true,radio:true});   // or helmet:[r,g,b]
const h=hold(a,'l',lever.grip);            // 'l' or 'r'
a.set({...calm(0,t),hl:h.at(k)});          // k 0 = arm down, 1 = hand closed around the grip. Move the lever first, then set the person
```
The hand stays on the grip wherever the lever goes. If the console says that it cannot reach, move the person closer (0.60 m from shoulder to grip is the most).

## Small parts: `engine/detail.js`
```js
bolt(b,[x,y,z],.02,'z'); bolts(b,from,to,8,.02,'y'); boltCircle(b,[x,y,z],radius,8); ring(b,[x,y,z],R,w);
turnedPart(b,[x,y,z],'x',[[r0,r1,height,offset,colour,kind],...]);      // shafts, hubs, fittings
hose(b,[[..],[..],[..]],.03,{fit:true}); spring(b,from,to); plate(b,[[x,y],...],thickness,colour); arc(b,r,R,angle,halfOpening,z,depth,colour); drops(b,[x,y,z],w,h,240);
const g=gauge(parent,[x,y,z],.09,{unit:'BAR'}); g.set(.7);  const l=lever(parent,[x,y,z],COL.red); l.rotation.x=.4;  label(parent,[x,y,z],w,h,'BRAKE');  halo(parent,[x,y,z],1.5,[1,.6,.3],.5);
```
`b` is a parts builder. Things that turn together go into one builder in one group.

## Camera path: `engine/path.js`
```js
const cam=path([
 {at:0,p:[0,1.4,1.3],l:[-.9,1.1,0]},                      // p camera, l look-at, metres
 {at:when('s1','lever'),p:[.4,1.4,.9],l:[.7,1.2,.2],fov:46},
 {at:when('s2','train'),p:[2,1.5,3],l:[0,1,0],on:T=>[0,0,speed*T]},   // measured from a thing that moves
],{hits:[[when('s2','stops'),.7]]});
export const cuts=[],fast=t=>cam.fast((T0+t)%END);
export function shot(t){const T=(T0+t)%END,c=cam(T); ... rim(c.l,c.p,d,power);return c}
```
Left out, the lens blur, shadow area and lean follow from the distance. It closes into a loop by itself. `window.PATH` in the browser console shows the number of points, the longest gap and the usual distance.

## One endless shot over all lines
`T0`, `END` and `when('s3','motor')` from `/engine/ctx.js` give times in the whole video. Write the state of the machine and the camera as functions of `T=(T0+t)%END`, and build the same world for every line. Each clip then continues the one before it, and the last one runs into the first. Set `"loop": true` in `script.json`.

## Camera object
`{p, l, fov, roll, ft, ap, sh, sp, ao, rain}`: position, look-at, field of view, tilt, focus point, lens size (blur: .05 for real metres, .3 for small models), half size of the shadow area, centre of the shadow area, contact shadow size, rain on the lens (0-1). Keep `sh` as small as the shot allows, or shadows get soft.

## Helpers
- `V(x,y,z)`, `mix(a,b,k)`, `mv(A,B,k)` for vectors, `ss(t,a,b)` smooth step 0-1, `out(x,p)` fast start, `inn(x,p)` slow start, `kf(t,[[t0,v0],[t1,v1,'o'],...])` keyframes, `rng(seed)`.
- `at('word',n)`: second at which the nth "word" is spoken. It throws a clear error if the word isn't there. Numbers are matched as spoken ("twenty-six").

## Light: `look({...})`, call it inside `shot`
`studio`, `dir:[x,z,height]` sun direction, `hz` haze distance in metres, `cl` clouds 0-1, `storm` 0-1, `sun`, `hemi`, `exp` strengths, `sunc` sun colour, `cao` and `wl` for walls and a waterline.

## Parts: `const k=new Kit()`
- `k.box(x,y,z, w,h,d, [r,g,b], kind, roughness)`. Colours are dark linear values, about .02-.6.
- Kinds: 0 painted steel plate, 1 and 2 riveted straps (horizontal, vertical), 3 concrete, 4 timber, 5 plain paint, 6 grass, 7 ship hull, 8 container, 10 clean model paint, 11 cut earth.
- `k.rod(x0,y0,z0, x1,y1,z1, thickness, colour)` for straight rails and pipes along one axis.
- `S.add(X.mesh(k))` puts it in the scene. One Kit for everything that moves together.
- For other shapes use three.js geometry with `X.attrs(geometry,colour,[kind,roughness,0,seed])` and the material `X.mat2`.

## Ready-made sets: `X`
`ship2(seed)` container ship · `trees([[x,y,z,size],...],detail)` · `vol(x0,x1,z0,z1,bottom,{y})` see-through water with `.set(level)` · `points(n,size,colour,alpha)` spray and bubbles · `arrow()` · `dim(a,b,'26 m',{off})` measuring line with `.userData.set(0-1)` · `block({...})` terrain with cut faces · `realLock()`, `flight()`, `hollowLeaf()` canal locks. Water in the real world: `waterMat(true)` with `M.mirY` as its height and the mesh in `M.water`. Set `M.mirY=null` when there is no mirror water, and `X.MW.t.value=t` when you use `vol`.

Read `examples/lift-a-ship/` for real use of each one.

## Speed and safety
- Faces and fine parts: also look at one still at `ss=1&n=20`. Small mistakes hide in small pictures.
- Look at stills first: `...&ss=0.3&t=0,1.5,3&n=4` draws them side by side.
- Keep one scene under about 3 million triangles. Trees: detail 1 when far away.
- Never open a second 3D tab while one is recording. Don't touch the recording tab.
- "3D graphics are switched off" or an endless "loading": the graphics driver was reset. Close the browser fully, open it again, record again. If it returns at the same moment, lower `fast` or the detail there.
