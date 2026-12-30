// Continuous rail model. +Z runs from the empty cab to the pursuing locomotive.
import * as T from 'three'
import { S, V, sun, Q, ss, mix, cl, SS } from '/engine/engine.js'
import { B, P, COL, CLOTH, glow, lamp, mood, rim, mat, H, streaks } from '/engine/shiny.js'
import { actor } from '/engine/people.js'
import { SEG, when, END, timeline } from '/engine/ctx.js'
import { cameraPath } from '/engine/camera-path.js'
import { follow, impulse as shake } from '/engine/subject-tracking.js'
import { retimeKeys } from '/engine/animation-timing.js'
const pi = Math.PI,
  half = pi / 2,
  TAU = 2 * pi
const { steel, paint, iron, rubber, cloth } = P
const black = [0.009, 0.013, 0.018],
  dk = [0.032, 0.044, 0.058],
  gun = [0.1, 0.128, 0.145],
  silver = [0.48, 0.53, 0.57],
  bronze = [0.42, 0.22, 0.07],
  rust = [0.213, 0.072, 0.032],
  red = [0.61, 0.024, 0.009],
  gold = [0.95, 0.408, 0.022],
  teal = [0.017, 0.166, 0.183],
  navy = [0.019, 0.063, 0.089],
  white = [0.72, 0.75, 0.73],
  orange = [1, 0.23, 0.012],
  ice = [0.36, 0.71, 1],
  warm = [1, 0.49, 0.18],
  hot = [10, 4, 0.65],
  cool = [3, 6, 9]
const tint = (c, k) => c.map((x) => x * k)
const g = (x = 0, y = 0, z = 0, parent = S) => {
  let o = new T.Group()
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
const batch = (b, p = S, m = mat) => {
  if (!b.p.length) return
  const o = b.mesh(m)
  p.add(o)
  return o
}
const tube = (b, pts, r, c, k = iron, n = 24) =>
  b.geo(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((a) => V(...a))), n, r, 14, false), c, k)
const tor = (b, x, y, z, r, w, c, k = steel, rx = 0, ry = 0) =>
  b.geo(new T.TorusGeometry(r, w, 10, 64).rotateX(rx).rotateY(ry).translate(x, y, z), c, k)
const cz = (b, x, y, z, r, h, c, k = steel, n = 48) => b.cyl(x, y, z, r, r, h, c, k, n, half)
function bolt(b, x, y, z, r = 0.02, c = silver, top = false) {
  let a = top ? 0 : half
  b.cyl(x, y, z, r * 1.35, r * 1.35, r * 0.27, gun, iron, 18, a)
  b.cyl(x, y + (top ? r * 0.4 : 0), z + (top ? 0 : r * 0.4), r, r, r * 0.74, c, steel, 6, a, 0.31)
  b.cyl(x, y + (top ? r * 0.79 : 0), z + (top ? 0 : r * 0.79), r * 0.41, r * 0.41, r * 0.13, dk, iron, 12, a)
}
function outline(b, path, depth, c, k = iron, q = 0.006, up = false) {
  let sh = new T.Shape()
  path.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)))
  sh.closePath()
  const geo = new T.ExtrudeGeometry(sh, {
    depth: depth - 2 * q,
    bevelEnabled: true,
    bevelSize: q,
    bevelThickness: q,
    bevelSegments: 4,
  })
  geo.translate(0, 0, -depth / 2 + q)
  if (up) geo.rotateX(half)
  b.geo(geo, c, k)
}
// Additional surface wear in the kit's brushed metal shader. Retain the kit's environment and lighting.
const baseShader = mat.onBeforeCompile
mat.onBeforeCompile = (s) => {
  baseShader(s)
  s.fragmentShader = s.fragmentShader.replace(
    'diffuseColor.rgb=C;',
    `
 if(kd<5.5 && (kd>4.5||kd<2.5)) {
 float speck=vn(vP*490.);float pit=vn(vP*109.);float stain=fbm(vP*vec3(19.,2.8,19.));
 float rust=smoothstep(.57,.74,.5*stain+.29*pit+.21*speck);
 float fine=1.-smoothstep(.001,.017,fw);
 float chip=smoothstep(.69,.85,.67*pit+.33*speck)*fine;
 C*=.84+.24*stain+.14*speck;
 if(kd>4.5){C=mix(C,vec3(.19,.064,.019),rust*.85);gR+=.12*pit;gH+=.00036*(speck-.5)*fine+.001*(pit-.5);}
 if(kd<2.5){gR+=.055*pit;C=mix(C,vec3(.39,.36,.31),chip*.44);gH+=.00009*(speck-.5)*fine;}
 }
 diffuseColor.rgb=C;`,
  )
}
mat.customProgramCacheKey = () => 'rail-wear-v1'
function halo(p, x, y, z, r, c, a = 0.48) {
  const o = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: new T.Color(...c),
      opacity: a,
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  )
  o.position.set(x, y, z)
  o.scale.set(r, r, 1)
  p.add(o)
  return o
}
const soft = (() => {
  let t = document.createElement('canvas')
  t.width = t.height = 128
  let x = t.getContext('2d'),
    d = x.createRadialGradient(64, 64, 0, 64, 64, 64)
  ;[1, 0.49, 0.15, 0.035, 0].forEach((a, i) =>
    d.addColorStop([0, 0.12, 0.33, 0.68, 1][i], 'rgba(255,255,255,' + a + ')'),
  )
  x.fillStyle = d
  x.fillRect(0, 0, 128, 128)
  return new T.CanvasTexture(t)
})()
function panel(p, x, y, z, w, h, draw, res = 512) {
  const cn = document.createElement('canvas')
  cn.width = res
  cn.height = Math.round((res * h) / w)
  const ctx = cn.getContext('2d')
  draw(ctx, res, cn.height)
  const tx = new T.CanvasTexture(cn)
  tx.colorSpace = T.SRGBColorSpace
  tx.anisotropy = 8
  let o = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false }),
  )
  o.position.set(x, y, z)
  p.add(o)
  return o
}
function tag(p, x, y, z, w, h, str, fg = '#fff5cf', bg = '#141b20') {
  return panel(p, x, y, z, w, h, (c, W, H) => {
    c.fillStyle = bg
    c.fillRect(0, 0, W, H)
    c.font = 'bold ' + H * 0.7 + 'px Arial'
    c.fillStyle = fg
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(str, W / 2, H * 0.54, W * 0.93)
  })
}
function raindrops(b, x, y, z, w, h, n = 240, r = 0.003) {
  for (let i = 1; i <= n; i++) {
    let R = r * (0.23 + H(i, 32) ** 4)
    b.ball(
      x + w * (H(i, 15) - 0.5),
      y + h * (H(i, 19) - 0.5),
      z,
      R,
      [0.18, 0.235, 0.256],
      steel,
      [1, 1 + H(i, 87) ** 4 * 2, 0.52],
      1,
    )
  }
}
const light = (x, y, z, c, str, range = 5) => lamp(V(x, y, z), c, str, range, 1.7)

const tick = [],
  R = 47 * 14.6,
  cabZ = -15.876,
  bed = 1.695
function group(fn) {
  const a = g(),
    i = S.children.length
  fn()
  a.add(...S.children.slice(i))
  return a
}
const at = (n, w) => when('s' + n, w)
const lock = at(7, 'locks'),
  tap = at(7, 'tap'),
  brake = at(8, 'ease'),
  stop = at(10, 'stops'),
  close = at(10, 'closes'),
  replay = at(11, 'lever'),
  full = at(11, 'full')
const pulse = (t, c, d = 0.45) => Math.exp(-((t - c) ** 2) / (d * d))
const mod = (a, b) => a - b * Math.floor(a / b)
const railSpeed = 22.3
const sCurve = (x, x0, x1) => ss(x, x0, x1)
// Integral of a cubic velocity ramp. Use one position function for sleepers and wheels.
function ramp(x, a, b) {
  let q = cl((x - a) / (b - a))
  return (b - a) * q ** 3 * (1 - 0.5 * q) + Math.max(0, x - b)
}
function road(t) {
  return (
    railSpeed * t -
    17.4 * ramp(t, brake, at(10, 'eleven')) -
    4.9 * ramp(t, close, stop) +
    railSpeed * ramp(t, full - 0.23, full + 0.5)
  )
}
const refDist = road(END)
function distance(t) {
  return road(t) - ss(t, replay, full) * (refDist - 60 * Math.round(refDist / 60))
}
function range(t, a, b, w = 0.5) {
  return ss(t, a - w, a) * (1 - ss(t, b, b + w))
}
function beacon(p, start = 0) {
  const k = H(start, 7) * pi
  tick.push((t) => {
    p.material.opacity = 0.6 + 0.3 * Math.sin(t * 6 + k)
  })
}
if (SS <= 0.51) sun.shadow.mapSize.set(1536, 1536)

// Tread brake and truck. Axle points at +Z.
function wheel(b, x, y, z, r = 0.48) {
  const a = g(x, y, z),
    d = new B()
  a.scale.setScalar(r / 0.48)
  for (let [Z, R, D, C, K] of [
    [-0.08, 0.513, 0.034, gun, iron],
    [0, 0.48, 0.15, silver, steel],
    [0.071, 0.462, 0.02, gun, iron],
    [0.082, 0.423, 0.02, dk, iron],
    [0.094, 0.37, 0.025, [0.067, 0.073, 0.074], iron],
    [0.114, 0.2, 0.05, gun, iron],
    [0.154, 0.157, 0.11, dk, iron],
    [0.215, 0.147, 0.024, silver, steel],
    [0.238, 0.131, 0.039, gun, iron],
    [0.264, 0.095, 0.028, dk, iron],
  ])
    cz(d, 0, 0, Z, R, D, C, K, 96)
  for (let [R, Z, W, C] of [
    [0.46, 0.079, 0.008, silver],
    [0.385, 0.094, 0.021, gun],
    [0.2, 0.12, 0.021, gun],
    [0.146, 0.23, 0.004, silver],
    [0.091, 0.277, 0.005, bronze],
  ])
    tor(d, 0, 0, Z, R, W, C)
  for (let i = 0; i < 8; i++) {
    let t = (i * TAU) / 8
    bolt(d, 0.112 * Math.cos(t), 0.112 * Math.sin(t), 0.258, 0.014)
  }
  for (let i = 0; i < 24; i++)
    tor(d, 0, 0, -0.071 + 0.006 * i, 0.48 + 0.0002 * H(i), 0.00045, tint(gun, 0.5 + H(i)))
  batch(d, a)
  tick.push((t) => (a.rotation.z = -distance(t) / r))
}
function ringSector(b, r, R, angle, ext, z, d, col, k = iron) {
  let pts = []
  for (let i = 0; i <= 36; i++) {
    let a = angle - ext + (i * ext) / 18
    pts.push([r * Math.cos(a), r * Math.sin(a)])
  }
  for (let i = 36; i >= 0; i--) {
    let a = angle - ext + (i * ext) / 18
    pts.push([R * Math.cos(a), R * Math.sin(a)])
  }
  let sh = new T.Shape(pts.map((a) => new T.Vector2(...a)))
  b.geo(
    new T.ExtrudeGeometry(sh, {
      depth: d - 0.006,
      bevelSize: 0.003,
      bevelThickness: 0.003,
      bevelSegments: 3,
    }).translate(0, 0, z - d / 2 + 0.003),
    col,
    k,
  )
}
const truck = group(() => {
  const b = new B(),
    e = new B()
  wheel(b, 0, 0, 0)
  wheel(b, -1.7, 0, 0)
  b.box(0, 0, -0.42, 6, 1.3, 0.12, black, iron)
  b.box(0, 0.64, 0, 6, 0.24, 0.4, dk, iron)
  for (let i = 0; i < 23; i++) bolt(b, -2 + i * 0.18, 0.605, 0.2, 0.03)
  for (let i = 0; i < 2; i++) {
    let pts = []
    for (let j = 0; j <= 140; j++) {
      let t = j / 140
      pts.push([
        -1.1 + i * 0.2 + 0.068 * Math.sin(t * 46),
        -0.195 + 0.68 * t,
        0.028 + 0.068 * Math.cos(t * 46),
      ])
    }
    tube(b, pts, 0.021, gun, iron, 175)
  }
  for (let y of [-0.22, 0.505]) b.box(-1.0, y, 0, 0.455, 0.06, 0.3, gun, iron)
  ringSector(b, 0.484, 0.527, pi, 0.48, 0.008, 0.132, [0.125, 0.056, 0.031], P.concrete)
  ringSector(b, 0.527, 0.57, pi, 0.47, 0.008, 0.19, [0.64, 0.075, 0.011], paint)
  ringSector(e, 0.481, 0.485, pi, 0.44, 0.009, 0.138, [13, 1.45, 0.085])
  tube(
    b,
    [
      [-0.55, 0.09, 0.04],
      [-0.65, 0.18, 0.04],
      [-0.565, 0.38, 0.04],
      [-0.54, 0.56, 0.04],
    ],
    0.043,
    gun,
  )
  b.box(-0.578, 0, 0.03, 0.095, 0.174, 0.208, red, paint)
  bolt(b, -0.588, 0.01, 0.136, 0.049)
  for (let q of [-1, 1]) bolt(b, -0.506, q * 0.188, 0.104, 0.017)
  const fire = streaks(255, [14, 3.8, 0.26])
  tick.push((time) => {
    let level = 0.02 + 0.98 * ss(time, at(2, 'already') - 0.3, at(2, 'grinding'))
    fire.set((i) => {
      let u = mod(H(i, 4) + time * (1.9 + H(i, 29)), 1),
        t = H(i, 5) * 0.077 + 0.408
      return [
        -0.48 * Math.cos(t) - u * u * (0.06 + 0.6 * H(i, 18)),
        -0.48 * Math.sin(t) - u * (0.24 + 0.36 * H(i, 12)),
        0.088 + 0.22 * u * H(i, 10),
        level * (0.0006 + 0.0017 * (1 - u)),
        -u * 7 * H(i, 18),
        -3 * H(i, 43),
        0.3,
      ]
    })
    ember.intensity = level * (0.52 + 0.155 * Math.sin(time * 29))
    shine.color.setScalar(level)
  })
  S.add(fire)
  halo(S, -0.465, -0.12, 0.09, 0.47, [1, 0.15, 0.008], 1.7)
  const ember = light(-0.486, -0.12, 0.125, [1, 0.122, 0.009], 0.52, 0.62)
  light(-0.2, 0.36, 0.78, warm, 1.3, 1.7)
  batch(b)
  const shine = glow.clone()
  batch(e, S, shine)
})
truck.position.set(0.785, 0.48, -5.24)
truck.rotation.y = half

// Freight car end hardware. Positive Z faces the lens, Y=0 is the knuckle centre.
function coupler(parent, open, offset = 0) {
  const p = g(0, 0, offset, parent),
    b = new B()
  b.box(0, 0, -0.415, 0.178, 0.182, 0.55, gun, iron)
  for (let z of [-0.47, -0.42, -0.33]) b.box(0, 0, z, 0.21, 0.206, 0.025, gun, iron)
  const body = [
    [-0.095, -0.31],
    [0.091, -0.31],
    [0.129, -0.208],
    [0.225, -0.1],
    [0.214, 0.049],
    [0.181, 0.119],
    [0.143, 0.105],
    [0.146, 0.016],
    [0.11, -0.059],
    [0.056, -0.09],
    [-0.052, -0.066],
    [-0.12, -0.028],
    [-0.183, -0.094],
    [-0.18, -0.204],
  ]
  outline(b, body, 0.195, [0.127, 0.114, 0.095], iron, 0.009, true)
  for (let s of [-1, 1]) {
    let a = g(0, 0.098 * s, 0, p),
      o = new B()
    outline(
      o,
      [
        [-0.183, -0.172],
        [-0.09, -0.24],
        [-0.015, -0.16],
        [-0.049, -0.021],
        [-0.086, 0.026],
        [-0.156, 0.022],
        [-0.183, -0.02],
      ],
      0.048,
      gun,
      iron,
      0.006,
      true,
    )
    batch(o, a)
  }
  b.cyl(-0.117, 0, -0.04, 0.031, 0.031, 0.27, gun, steel)
  bolt(b, -0.117, 0.138, -0.04, 0.029, silver, true)
  for (let z of [-0.144, -0.192, -0.24]) bolt(b, 0.007, 0.101, z, 0.012, gun, true)
  b.box(0.173, 0.025, -0.054, 0.064, 0.175, 0.064, dk, iron)
  const jaw = g(-0.117, 0, -0.04, p)
  jaw.rotation.y = open ? -0.99 : 0
  if (open) {
    const pin = g(0.013, 0.079, -0.139, p),
      cap = new B()
    cap.box(0, 0.022, 0, 0.066, 0.088, 0.072, gold, paint)
    bolt(cap, 0, 0.07, 0, 0.017, gun, true)
    batch(cap, pin)
    tick.push((t) => {
      jaw.rotation.y = -0.99 * (1 - ss(t, tap - 0.12, tap + 0.34))
      pin.position.y = 0.077 + 0.086 * (1 - ss(t, lock - 0.17, lock))
    })
  }
  const j = new B()
  outline(
    j,
    [
      [-0.055, -0.05],
      [0.004, -0.08],
      [0.058, -0.064],
      [0.061, 0.014],
      [0.06, 0.095],
      [0.128, 0.096],
      [0.146, 0.092],
      [0.149, 0.159],
      [0.049, 0.168],
      [0.01, 0.136],
      [-0.045, 0.082],
      [-0.061, 0.012],
    ],
    0.137,
    [0.235, 0.2, 0.153],
    iron,
    0.009,
    true,
  )
  j.cyl(0, 0, 0, 0.059, 0.059, 0.151, gun, iron)
  for (let s of [-1, 1]) j.box(0.085, 0.066 * s, 0.13, 0.076, 0.011, 0.036, bronze, steel, -0.23)
  batch(j, jaw)
  batch(b, p)
  return p
}
function endPlate(p, color, open, offset = 0) {
  let a = g(0, 0, offset, p),
    b = new B(),
    e = new B()
  b.box(0, 0.854, -0.834, 3.04, 1.69, 0.27, color, paint)
  b.box(0, 0.206, -0.635, 3.08, 0.206, 0.139, dk, iron)
  b.box(0, 0.33, -0.638, 3.14, 0.043, 0.194, gun, iron)
  b.box(0, 0.42, -0.668, 3.09, 0.125, 0.076, color, paint)
  for (let i = -6; i <= 6; i++) {
    b.box(i * 0.24, 0.206, -0.558, 0.158, 0.062, 0.007, i % 2 ? white : gold, paint)
    bolt(b, i * 0.24, 0.29, -0.56, 0.014)
  }
  for (let i = -3; i <= 3; i++) {
    b.box(i * 0.45, 1.02, -0.642, 0.07, 1.1, 0.134, color, paint)
    bolt(b, i * 0.45, 0.543, -0.576, 0.019)
  }
  b.box(0, 0, -0.614, 0.61, 0.41, 0.18, black, iron)
  b.box(0, -0.18, -0.472, 0.5, 0.045, 0.18, gun, iron)
  for (let s of [-1, 1]) {
    b.box(0.217 * s, 0, -0.49, 0.072, 0.296, 0.107, gun, iron)
    for (let y of [-0.11, 0, 0.11]) bolt(b, 0.215 * s, y, -0.432, 0.021)
    b.bar(V(s * 0.43, 0.49, -0.55), V(s * 1.35, 0.49, -0.55), 0.026, silver)
    for (let x of [0.43, 0.91, 1.35]) b.bar(V(s * x, 0.49, -0.55), V(s * x, 0.49, -0.67), 0.032, gun)
    b.box(0.63 * s, -0.202, -1.322, 0.46, 0.56, 1.164, dk, iron)
    cz(b, 0.54 * s, 0.62, -0.6, 0.099, 0.085, black)
    cz(e, 0.54 * s, 0.62, -0.55, 0.069, 0.015, [8, 0.086, 0.009])
    halo(a, 0.54 * s, 0.62, -0.534, 0.63, [1, 0.035, 0.002], 0.72)
  }
  batch(b, a)
  batch(e, a, glow)
  coupler(a, open)
}
function hose(p, x, z) {
  let b = new B()
  b.box(x, 0.01, z - 0.12, 0.156, 0.154, 0.26, gun, iron)
  cz(b, x, 0, z, 0.066, 0.136, bronze, iron, 10)
  cz(b, x, 0, z + 0.079, 0.056, 0.077, gun)
  b.cyl(x, 0.085, z, 0.019, 0.019, 0.114, silver)
  b.box(x + 0.056, 0.145, z, 0.164, 0.033, 0.036, red, paint)
  const pts = [
    [x, 0, z + 0.09],
    [x, -0.01, z + 0.2],
    [x - 0.03, -0.12, z + 0.304],
    [x - 0.11, -0.29, z + 0.39],
    [x - 0.155, -0.342, z + 0.529],
    [x - 0.147, -0.32, z + 0.6],
  ]
  tube(b, pts, 0.035, black, rubber)
  for (let t of [0.09, 0.11, 0.13, 0.15]) cz(b, x, 0, z + t, 0.043, 0.014, silver)
  let a = g(x - 0.147, -0.32, z + 0.6, p)
  a.rotation.x = -0.24
  a.rotation.y = 0.56
  a.rotation.z = -0.42
  let f = new B()
  for (let [dz, r, h, c, k, n] of [
    [0, 0.042, 0.083, bronze, iron, 12],
    [0.03, 0.049, 0.022, silver, steel, 28],
    [0.066, 0.046, 0.048, bronze, iron, 8],
    [0.11, 0.074, 0.059, [0.34, 0.22, 0.11], iron, 32],
    [0.144, 0.063, 0.014, gun, steel, 40],
    [0.15, 0.048, 0.009, [0.00025, 0.00025, 0.00025], rubber, 44],
  ]) {
    cz(f, 0, 0, dz, r, h, c, k, n)
  }
  tor(f, 0, 0, 0.154, 0.044, 0.009, black, rubber)
  tor(f, 0, 0, 0.155, 0.035, 0.002, dk, iron)
  cz(f, 0, 0, 0.155, 0.034, 0.002, [0, 0, 0], rubber)
  tor(f, 0, 0, 0.158, 0.057, 0.003, silver)
  f.box(-0.066, 0.012, 0.136, 0.037, 0.08, 0.063, bronze, iron, -0.15, 0, -0.24)
  ringSector(f, 0.063, 0.086, 1.13, 0.91, 0.144, 0.04, bronze)
  for (let q of [-1, 1]) bolt(f, 0.049 * q, -0.041, 0.149, 0.007)
  batch(f, a)
  batch(b, p)
}
function bogie(b, z) {
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) {
      let a = z + t * 0.931
      b.cyl(s * 0.775, 0.481, a, 0.483, 0.483, 0.18, gun, steel, 28, 0, 0, half)
      b.cyl(s * 0.905, 0.481, a, 0.208, 0.208, 0.204, black, iron, 22, 0, 0, half)
      b.cyl(s * 1.04, 0.481, a, 0.155, 0.155, 0.12, gun, iron, 16, 0, 0, half)
    }
    b.box(s * 0.977, 0.74, z, 0.19, 0.28, 2.53, dk, iron)
    b.box(s * 0.977, 0.38, z, 0.19, 0.145, 1.34, gun, iron)
    for (let i = 0; i < 4; i++)
      b.cyl(s * 0.98, 0.52, z - 0.32 + i * 0.217, 0.081, 0.081, 0.354, black, steel, 12)
  }
}
function engine(x, z, pursuit = false) {
  const p = g(x, 0, z),
    b = new B(),
    e = new B()
  if (!pursuit) {
    for (let q of [-1, 1]) {
      b.bar(V(1.7, 0.28, -6 + 0.46 * q), V(1.7, 2.84, -6 + 0.46 * q), 0.037, gold, paint)
      b.bar(V(1.7, 2.84, -6 + 0.46 * q), V(1.463, 2.84, -6 + 0.46 * q), 0.037, gold, paint)
    }
    for (let j = 0; j < 5; j++) b.box(1.673, 0.303 + j * 0.331, -6, 0.226, 0.038, 0.967, gun, iron)
  }
  b.box(0, 1.38, 0, 3.04, 0.52, 18.64, navy, paint)
  b.box(0, 1.64, 0, 3.11, 0.105, 18.73, gold, paint)
  for (let i = 0; i < 16; i++) {
    let X = (i - 7.5) * 0.123
    b.box(X, 3.407, 8.441, 0.086, 0.189, 0.031, navy, iron)
    for (let Y of [2.019, 4.118]) bolt(b, X, Y, 8.432, 0.016, silver)
  }
  for (let s of [-1, 1]) {
    b.box(s * 0.819, 3.898, 8.459, 0.296, 0.407, 0.072, gun, iron)
    for (let i = 0; i < 6; i++) b.box(s * 0.819, 3.74 + 0.062 * i, 8.509, 0.237, 0.03, 0.034, black, iron)
    b.box(s * 0.703, 2.24, 8.475, 0.441, 0.294, 0.031, navy, paint)
    for (let i = 0; i < 4; i++)
      bolt(b, s * 0.707 + 0.18 * (i % 2 ? 1 : -1), 2.24 + (i < 2 ? 0.11 : -0.11), 8.497, 0.017)
  }
  b.box(0, 2.95, 2.29, 2.14, 2.53, 12.322, teal, paint)
  b.box(0, 4.23, 2.29, 2.16, 0.155, 12.354, navy, paint)
  b.box(0, 4.65, -5.92, 3.19, 0.15, 2.6, gun, iron)
  b.box(0, 1.948, -7.84, 2.09, 0.53, 1.74, teal, paint)
  b.box(0, 0.852, 0, 2.34, 0.9, 6.53, black, iron)
  for (let s of [-1, 1]) {
    if (s < 0 || pursuit) bogie(b, s * 5.96)
    for (let j = 0; j < 19; j++) {
      let q = 8.012 - 0.606 * j
      b.box(s * 1.081, 2.696, q, 0.049, 1.72, 0.588, navy, paint)
      b.box(s * 1.11, 2.7, q, 0.02, 1.64, 0.555, teal, paint)
      b.box(s * 1.13, 2.551, q - 0.147, 0.04, 0.102, 0.018, silver, steel)
      b.box(s * 1.13, 2.099, q, 0.018, 0.116, 0.58, gold, paint)
      if (j < 5 || j > 14) {
        b.box(s * 1.106, 3.819, q, 0.068, 0.62, 0.56, dk, iron)
        for (let k = 0; k < 7; k++) b.box(s * 1.155, 3.577 + 0.079 * k, q, 0.036, 0.027, 0.56, gun, iron)
      }
    }
    for (let i = 0; i < 12; i++)
      b.bar(V(s * 1.48, 1.69, 8.88 - i * 1.12), V(s * 1.48, 2.74, 8.88 - i * 1.12), 0.046, gun)
    b.bar(V(s * 1.48, 2.74, 8.88), V(s * 1.48, 2.74, -4.56), 0.05, gold, paint)
    b.box(1.46 * s, 1.085, 8.978, 0.147, 1.18, 0.87, gun, iron)
    for (let i = 0; i < 4; i++)
      b.box(1.23 * s, 0.49 + 0.295 * i, 9.28 - i * 0.09, 0.53, 0.071, 0.38, gold, paint)
    if (pursuit || s < 0) {
      b.bar(V(s * 0.93, 0.48, 9.471), V(s * 0.93, 2.79, 9.471), 0.056, gold, paint)
      b.bar(V(s * 0.4, 1.66, 9.37), V(s * 0.4, 2.72, 9.37), 0.05, gold, paint)
      for (let j = 0; j < 2; j++)
        b.bar(V(s * 0.4, 2.7 - j * 0.47, 9.37), V(s * 0.925, 2.7 - j * 0.47, 9.47), 0.049, gold, paint)
    }
    b.box(s * 0.508, 3.043, 8.446, 1.13, 0.205, 0.048, gold, paint, 0, 0, s * 0.46)
    b.box(s * 0.508, 2.699, 8.446, 1.13, 0.076, 0.048, white, paint, 0, 0, s * 0.46)
    cz(b, s * 0.68, 1.411, 9.35, 0.143, 0.166, black)
    cz(e, s * 0.68, 1.411, 9.444, 0.095, 0.013, hot)
    halo(p, s * 0.68, 1.411, 9.49, 1.68, warm, 1.32)
  }
  if (pursuit) {
    const hook = g(0, 0.91, -9.915, p)
    hook.rotation.y = pi
    coupler(hook, false)
  }
  b.box(0, 0.591, 9.26, 1.88, 0.75, 0.19, dk, iron)
  if (pursuit) coupler(p, false, 9.925).position.y = 0.91
  for (let j = 0; j < 5; j++) {
    const z = 7.51 - j * 1.77
    b.cyl(0, 4.345, z, 0.729, 0.719, 0.097, black, iron, 40)
    for (let i = 0; i < 6; i++) tor(b, 0, 4.404, z, 0.09 + i * 0.116, 0.018, gun, iron, half)
    for (let i = 0; i < 6; i++) b.box(0, 4.42, z, 0.029, 0.037, 1.442, gun, steel, (i * pi) / 6)
  }
  b.box(0, 3.899, 8.43, 0.428, 0.706, 0.157, navy, iron)
  for (let i of [-1, 1]) {
    cz(b, 0, 3.894 + i * 0.143, 8.525, 0.144, 0.123, silver)
    cz(e, 0, 3.894 + i * 0.143, 8.598, 0.113, 0.039, [15, 10, 5])
    halo(p, 0, 3.894 + i * 0.143, 8.68, 2.98, [1, 0.68, 0.39], 1.71)
  }
  batch(b, p)
  batch(e, p, glow)
  return p
}
function car(x, z, color) {
  let p = g(x, 0, z),
    b = new B()
  b.box(0, 1.28, 0, 2.87, 0.44, 13, dk, iron)
  b.box(0, 2.89, 0, 2.84, 2.87, 12.96, color, paint)
  for (let i of [-1, 1]) {
    bogie(b, i * 4.68)
    for (let j = 0; j <= 15; j++)
      b.box(i * 1.458, 2.87, 6.43 - j * 0.856, 0.111, 2.94, 0.111, tint(color, 0.83), iron)
    for (let y of [1.451, 4.35]) b.box(i * 1.437, y, 0, 0.158, 0.135, 13.07, color, paint)
    for (let j = 0; j < 10; j++) b.box(i * 1.529, 1.43, 5.98 - j * 1.31, 0.016, 0.103, 0.42, gold, paint)
    for (let j = 0; j < 4; j++) b.box(-1.28 + j * 0.86, 2.88, i * 6.482, 0.137, 2.89, 0.114, color, paint)
  }
  b.box(0, 4.34, 0, 2.74, 0.07, 12.99, gun, iron)
  for (let j = 0; j < 22; j++) b.box(0, 4.405, 6.11 - 0.58 * j, 2.65, 0.054, 0.1, dk, iron)
  batch(b, p)
  return p
}

// Rail corridor. Repeat long strips in both directions around the lens.
function corridor() {
  const p = g(),
    b = new B(),
    e = new B(),
    sl = new B()
  b.box(0, -0.52, 0, 85, 0.42, 60.02, [0.019, 0.024, 0.027], P.concrete)
  for (let x of [-4.6, 0, 4.6]) {
    for (let s of [-1, 1]) {
      b.box(x + s * 0.751, -0.027, 0, 0.081, 0.064, 60.01, silver, steel)
      b.box(x + s * 0.751, -0.101, 0, 0.042, 0.118, 60.02, rust, iron)
      b.box(x + s * 0.751, -0.16, 0, 0.152, 0.025, 60.01, gun, iron)
      sl.box(x + s * 0.751, -0.17, 0, 0.328, 0.025, 0.17, dk, iron)
      for (let q of [-1, 1]) sl.box(x + s * 0.751 + 0.099 * q, -0.141, 0, 0.052, 0.044, 0.058, gun, iron)
    }
    sl.box(x, -0.248, 0, 2.62, 0.147, 0.238, [0.092, 0.058, 0.031], P.wood)
  }
  const ob = sl.mesh(),
    ties = new T.InstancedMesh(ob.geometry, mat, 100)
  for (let i = 0; i < 100; i++) ties.setMatrixAt(i, new T.Matrix4().makeTranslation(0, 0, i * 0.6 - 29.7))
  ties.receiveShadow = true
  p.add(ties)
  for (let s of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      let x = s * (16 + H(i, 33) * 7),
        y = 4 + H(i, 42) * 7,
        z = 25 - i * 10
      b.box(x, y * 0.5, z, 12, y, 9.96, [0.051, 0.077, 0.084], iron)
      b.box(x, y, z, 12.42, 0.24, 10.22, gun, iron)
      for (let j = 0; j < 7; j++) {
        let t = z - 4 + j * 1.3
        b.box(x - s * 6, y - 1.6, t, 0.19, 1.51, 1.06, black, iron)
        for (let k = 0; k < 2; k++)
          e.box(
            x - s * 6.11,
            y - 1.6,
            t - 0.25 + k * 0.5,
            0.04,
            1.24,
            0.434,
            H(i + 71 * j, 9) > 0.5 ? [2.9, 1.25, 0.4] : [0.142, 0.316, 0.44],
          )
      }
      if (i % 3 === 0) {
        b.cyl(x, y + 4, z, 1.04, 0.7, 9, gun, iron, 14)
        e.cyl(x, y + 8.54, z, 0.73, 0.73, 0.1, [8, 0.026, 0.008])
        halo(p, x, y + 8.8, z, 3, [1, 0.06, 0.02], 0.51)
      }
    }
    for (let i = 0; i < 4; i++) {
      let x = s * 11.74,
        z = 30 - 15 * i,
        y = 8.5
      b.cyl(x, y - 4.4, z, 0.15, 0.075, 8.75, gun, iron, 10)
      b.box(x - s * 0.92, y, z, 1.96, 0.122, 0.11, gun, iron)
      b.box(x - s * 1.8, y - 0.1, z, 0.58, 0.13, 1.07, dk, iron)
      e.box(x - s * 1.8, y - 0.19, z, 0.5, 0.082, 1, hot)
      halo(p, x - s * 1.8, y - 0.28, z, 6, [1, 0.42, 0.09], 1)
      for (let j = 0; j < 3; j++) {
        b.box(x, y - 0.8 - j * 0.5, z, 1.7, 0.062, 0.1, gun, iron)
        tube(
          b,
          [
            [x + 0.65, y - 0.8 - j * 0.5, z],
            [x + 0.65, y - 1.38 - j * 0.5, z - 7.5],
            [x + 0.65, y - 0.8 - j * 0.5, z - 15],
          ],
          0.013,
          black,
          rubber,
          8,
        )
      }
    }
    const x = s * 9.17,
      z = s * 16
    b.cyl(x, 2.6, z, 0.11, 0.08, 5.4, gun, iron)
    b.box(x, 4.8, z, 0.61, 1.48, 0.29, black, iron)
    for (let j = 0; j < 3; j++) {
      cz(b, x, 5.25 - j * 0.45, z + 0.16, 0.17, 0.12, dk, iron)
      if (j === 0) {
        cz(e, x, 5.25, z + 0.24, 0.112, 0.02, [12, 0.05, 0.008])
        halo(p, x, 5.25, z + 0.32, 2.4, [1, 0.06, 0.013], 1.2)
      }
    }
  }
  batch(b, p)
  batch(e, p, glow)
  return p
}
const strip = corridor(),
  land = [strip, strip.clone(), strip.clone(), strip.clone(), strip.clone()]
S.add(...land.slice(1))
const rock = (() => {
  let b = new B()
  b.geo(new T.IcosahedronGeometry(1, 0), gun, P.concrete)
  const n = 4000,
    h = new T.InstancedMesh(b.mesh().geometry, mat, n),
    a = new T.Object3D()
  for (let j = 0; j < n; j++) {
    let r = 0.046 + H(j, 4) * 0.059
    a.position.set(-6.5 + H(j, 2) * 13, -0.337 + 0.023 * H(j, 7), -4 + 8 * H(j, 21))
    a.scale.set(r * 1.45, r * 0.69, r)
    a.rotation.set(H(j), H(j, 5) * pi, H(j, 1))
    a.updateMatrix()
    h.setMatrixAt(j, a.matrix)
    h.setColorAt(j, new T.Color().setScalar(0.21 + 0.55 * H(j, 7)))
  }
  h.receiveShadow = true
  return h
})()
const gravel = [rock, rock.clone(), rock.clone()]
S.add(...gravel)
const lead = engine(0, -9.876)
const chase = g(0, 0, R)
const rescue = engine(0, 9.974, true)
rescue.rotation.y = pi
chase.add(rescue)
const cargo = []
for (let i = 0; i < 47; i++) {
  const c = i < 3 ? car(0, 0, [[0.27, 0.079, 0.031], [0.175, 0.181, 0.167], navy][i]) : cargo[i % 3].clone()
  if (i >= 3) S.add(c)
  c.position.z = 7.3 + i * 14.6
  cargo.push(c)
}
const parked = g()
for (let i = 0; i < 4; i++) {
  let c = cargo[1 + (i % 2)].clone()
  parked.add(c)
  c.position.z = 27.17 + i * 14.6
}
const free = g(0, 0.91, 19.987, parked)
free.rotation.y = pi
const released = coupler(free, false)
tick.push((t) => {
  released.children[2].rotation.y = -ss(t, at(4, 'uncouple') - 0.134, at(4, 'uncouple') + 0.19)
})
const headEnd = g(0, 0.91, 0),
  tailEnd = g(0, 0.91, R)
endPlate(headEnd, teal, false, -0.049)
const first = g(0, 0, 0, headEnd)
first.rotation.y = pi
endPlate(first, rust, false, -0.049)
const leadHose = g(0.496, 0, -0.54, headEnd)
hose(leadHose, 0, 0)
endPlate(tailEnd, [0.34, 0.074, 0.019], true, -0.049)
hose(tailEnd, -0.52, -0.65)
const kernels = (() => {
  let b = new B()
  b.geo(new T.IcosahedronGeometry(0.007, 1).scale(1, 1.4, 0.74), [0.96, 0.565, 0.016], paint)
  const p = new T.InstancedMesh(b.mesh().geometry, mat, 160)
  p.frustumCulled = false
  tailEnd.add(p)
  return p
})()
const rain = streaks(1350, [0.29, 0.37, 0.45])
S.add(rain)
const yardRefs = [light(-0.46, 0, 0.1, warm, 1.6, 2), light(0.56, 0.1, -0.07, ice, 1.7, 2)]
const frontGlow = light(0, 3.8, 0, warm, 11, 6),
  sideKey = light(0, 6, 0, warm, 33, 12)
const hoseLight = light(0.48, 0.23, 0.5, warm, 0.9, 1.3)
const signals = g()
{
  const b = new B(),
    e = new B()
  for (let s of [-1, 1]) {
    b.cyl(6.6 * s, 2.1, 0, 0.093, 0.092, 4.3, silver)
    for (let t of [-1, 1]) {
      b.box(6.6 * s, 3.6, 0, 2.1, 0.173, 0.077, white, paint, 0, 0, t * 0.53)
      cz(b, 6.6 * s + t * 0.33, 2.75, 0.035, 0.28, 0.17, dk)
      cz(e, 6.6 * s + t * 0.33, 2.75, 0.139, 0.174, 0.039, [9, 0.04, 0.01])
    }
  }
  b.box(0, -0.121, 0, 18, 0.151, 4.1, dk, P.concrete)
  batch(b, signals)
  batch(e, signals, glow)
}

const turnout = g()
{
  const b = new B()
  for (let side of [-0.751, 0.751]) {
    const pts = []
    for (let i = 0; i <= 26; i++) {
      let f = i / 26
      pts.push([side + 4.6 * ss(f, 0, 1), 0.01, (f - 1) * 77])
    }
    tube(b, pts, 0.038, silver, steel, 74)
  }
  batch(b, turnout)
}

// Kit actors with railway work clothes and equipment. All character poses are fixed.
function crew(role, pose) {
  const signal = role === 'signal',
    driver = role === 'driver'
  let a = actor({
    i: signal ? 6 : driver ? 4 : 2,
    skin: signal ? 1 : driver ? 0 : 2,
    hc: signal ? 0 : driver ? 1 : 0,
    c: signal ? [0.73, 0.14, 0.012] : driver ? [0.021, 0.096, 0.139] : [0.25, 0.04, 0.019],
  })
  a.set(pose)
  a.rest = pose
  let chest = a.g.children[1],
    head = chest.children.find((o) => o.isGroup),
    b = new B(),
    hat = new B()
  // Sink the eye assemblies into the face and fit the brow line under the cap.
  head.children
    .filter((o) => o.isGroup)
    .forEach((o) => {
      if (Math.abs(o.position.x) > 0.02) {
        o.position.z -= 0.0022
        o.scale.set(0.923, 0.807, 0.914)
        const glint = new B()
        glint.ball(-0.0038, 0.0038, 0.022, 0.00178, [2, 2, 2], P.eye)
        batch(glint, o.children[1], glow)
      } else {
        o.scale.set(0.89, 0.73, 0.92)
        o.position.y += 0.006
      }
    })
  const scalp = head.children[0].geometry,
    ph = scalp.attributes.position,
    pk = scalp.attributes.kd
  for (let j = 0; j < ph.count; j++)
    if (pk.getX(j) === P.hair && ph.getZ(j) > 0.039 && ph.getY(j) > -0.028)
      ph.setY(j, 0.061 + (ph.getY(j) - 0.061) * 0.33)
  for (let o of head.children)
    if (o.isMesh && o !== head.children[0]) {
      o.position.y -= 0.006
      o.position.z += 0.002
    }
  if (driver) {
    for (let j = 0; j < ph.count; j++)
      if (pk.getX(j) === P.hair && ph.getY(j) < -0.06) {
        const u = Math.max(0, 1 - Math.abs(ph.getY(j) + 0.062) * 35)
        ph.setX(j, ph.getX(j) * (1 - 0.066 * u))
        ph.setZ(j, ph.getZ(j) * (1 - 0.076 * u))
      }
  }
  let stripe = signal ? [0.94, 0.76, 0.14] : driver ? [0.925, 0.295, 0.026] : gold
  // Paint the reflective webbing directly on the moving jacket mesh so it follows the shoulder.
  const vest = mat.clone()
  vest.envMap = mat.envMap
  vest.onBeforeCompile = (s) => {
    mat.onBeforeCompile(s)
    s.fragmentShader = s.fragmentShader.replace(
      'diffuseColor.rgb=C;',
      `
 if(kd>20.5 && kd<21.5){
 float u=abs(vP.x);
 float edge=abs(u-.111);
 float band=min(edge,abs(vP.y-.064));
 if(band<.034) C=vec3(${stripe.join(',')})*(.9+.2*n2);
 if(band<.015) {C=vec3(.62,.67,.64);gR=.31;}
 if(abs(band-.03)<.0017) C*=.58;
 }
 diffuseColor.rgb=C;`,
    )
  }
  vest.customProgramCacheKey = () => 'webbing-' + role
  chest.children[0].material = vest
  b.box(0, 0.27, 0.12, 0.011, 0.504, 0.011, black, rubber)
  b.box(0, 0.266, 0.127, 0.005, 0.493, 0.002, silver, steel)
  b.box(-0.103, 0.351, 0.126, 0.069, 0.094, 0.035, black, rubber)
  for (let j = 0; j < 6; j++) b.box(-0.103, 0.344 + j * 0.006, 0.145, 0.05, 0.002, 0.003, gun, iron)
  b.box(-0.12, 0.388, 0.147, 0.009, 0.006, 0.003, gold, paint)
  tube(
    b,
    [
      [-0.134, 0.337, 0.13],
      [-0.153, 0.21, 0.115],
      [-0.126, 0.115, 0.124],
      [-0.1, 0.011, 0.085],
    ],
    0.005,
    black,
    rubber,
  )
  b.box(0.095, 0.21, 0.123, 0.114, 0.091, 0.012, dk, cloth)
  b.box(0.097, 0.245, 0.136, 0.122, 0.034, 0.01, navy, cloth)
  bolt(b, 0.099, 0.242, 0.142, 0.006)
  batch(b, chest)
  {
    let color = signal ? navy : driver ? [0.018, 0.034, 0.053] : [0.715, 0.212, 0.013]
    hat.ball(0, 0.089, -0.014, 0.102, color, cloth, [1, 0.704, 1.11], 7)
    hat.ball(0, 0.063, 0.078, 0.099, color, cloth, [1.02, 0.049, 0.965], 6)
    hat.ball(0, 0.159, -0.014, 0.008, gun, cloth)
    for (let i = 0; i < 6; i++) {
      let t = (i * pi) / 3,
        pts = []
      for (let j = 0; j < 12; j++) {
        let v = (j * half) / 11
        pts.push([
          0.103 * Math.cos(t) * Math.cos(v),
          0.088 + 0.072 * Math.sin(v),
          -0.014 + 0.114 * Math.sin(t) * Math.cos(v),
        ])
      }
      tube(hat, pts, 0.001, tint(color, 2), cloth)
    }
    hat.geo(
      new T.TorusGeometry(0.098, 0.003, 8, 36).rotateX(half).scale(1, 1, 1.08).translate(0, 0.071, -0.01),
      tint(color, 1.3),
      cloth,
    )
    batch(hat, head)
  }
  // Driver's left glove wraps over the handle. Replace the kit's flat open palm in both grip poses.
  const hands = [a.g.children[4], a.g.children[7]]
  hands.forEach((o) => {
    const col = o.geometry.attributes.color
    for (let i = 0; i < col.count; i++) col.setXYZ(i, 0.14, 0.088, 0.042)
  })
  if (signal) {
    let d = new B()
    d.ball(0, 0.066, 0.002, 0.037, [0.144, 0.088, 0.042], cloth, [1.11, 1.32, 0.619])
    batch(d, hands[0])
  }
  if (!signal) {
    hands[0].visible = false
    const mitt = g(-0.21, driver ? 1.211 : 1.188, driver ? 0.437 : 0.425, a.g),
      d = new B()
    d.ball(0, 0.037, -0.014, 0.055, [0.149, 0.092, 0.042], cloth, [1.06, 0.6, 1.01])
    d.ball(0, 0.016, -0.057, 0.042, [0.102, 0.067, 0.041], cloth, [1.05, 0.82, 1.14])
    for (let j = 0; j < 4; j++) {
      let X = (j - 1.5) * 0.024
      tube(
        d,
        [
          [X, 0.045, 0.002],
          [X, 0.038, 0.029],
          [X, 0.016, 0.045],
          [X, -0.011, 0.043],
          [X, -0.024, 0.029],
        ],
        0.0125,
        [0.16, 0.094, 0.047],
        cloth,
      )
      d.ball(X, -0.022, 0.03, 0.012, [0.125, 0.079, 0.031], cloth)
    }
    tube(
      d,
      [
        [0.031, 0.037, -0.024],
        [0.054, 0.015, -0.029],
        [0.064, -0.027, -0.03],
        [0.059, -0.041, -0.005],
      ],
      0.017,
      [0.165, 0.098, 0.043],
      cloth,
    )
    d.ball(0.059, -0.041, -0.005, 0.017, [0.16, 0.093, 0.041], cloth)
    d.box(0, 0.067, -0.015, 0.069, 0.007, 0.039, dk, rubber)
    batch(d, mitt)
    a.mitt = mitt
  }
  S.add(a.g)
  return a
}

// Driving stand, showing the control mechanism on the operator's side.
function dial(p, x, y, z, r, needle, unit) {
  let b = new B()
  cz(b, x, y, z, r * 1.12, 0.036, black)
  tor(b, x, y, z + 0.022, r, 0.009, silver)
  batch(b, p)
  panel(p, x, y, z + 0.024, r * 2, r * 2, (c, w, h) => {
    c.translate(w * 0.5, h * 0.5)
    c.fillStyle = '#192429'
    c.beginPath()
    c.arc(0, 0, w / 2, 0, TAU)
    c.fill()
    for (let i = 0; i < 41; i++) {
      c.save()
      c.rotate(-2.16 + (4.32 * i) / 40)
      c.fillStyle = i > 34 ? '#ff602a' : '#ffe6ad'
      c.fillRect(-2, -w * 0.45, i % 5 ? 3 : 6, i % 5 ? 17 : 36)
      c.restore()
    }
    c.fillStyle = '#fed695'
    c.font = '600 40px Arial'
    c.textAlign = 'center'
    c.fillText(unit, 0, 110)
    c.rotate(needle)
    c.fillStyle = '#ff701c'
    c.fillRect(-5, -181, 10, 223)
    c.beginPath()
    c.arc(0, 0, 22, 0, TAU)
    c.fillStyle = '#98aeb4'
    c.fill()
  })
}
function handle(p, x, y, z, color, angle) {
  const t = g(x, y, z, p)
  t.rotation.x = angle
  let b = new B()
  b.cyl(0, 0.106, 0, 0.014, 0.011, 0.197, silver)
  for (let j = 0; j < 4; j++)
    b.cyl(0, 0.016 + 0.015 * j, 0, 0.041 - j * 0.005, 0.038 - j * 0.005, 0.016, dk, rubber, 42)
  b.cyl(0, 0.181, 0, 0.02, 0.02, 0.025, bronze)
  b.cyl(0, 0.217, 0, 0.032, 0.032, 0.252, color, paint, 48, 0, 0, half)
  for (let s of [-1, 1]) {
    b.cyl(0.116 * s, 0.217, 0, 0.034, 0.034, 0.015, gun, steel, 28, 0, 0, half)
    b.ball(s * 0.127, 0.217, 0, 0.029, black, rubber, [0.31, 1, 1])
    for (let j = 0; j < 7; j++)
      b.cyl(
        s * (0.055 + j * 0.008),
        0.217,
        0,
        0.0328,
        0.0328,
        0.002,
        tint(color, 0.45),
        rubber,
        32,
        0,
        0,
        half,
      )
  }
  batch(b, t)
  if (color === red) p.grip = t
}
function consoleBox(x, y, z, angle = 0, mode = 'power') {
  const a = g(x, y, z)
  a.rotation.y = angle
  const b = new B(),
    e = new B()
  b.box(0, -0.489, 0, 0.835, 0.911, 0.69, navy, paint)
  b.box(0, -0.024, 0, 0.868, 0.054, 0.706, gun, iron)
  b.box(0, 0.003, 0, 0.842, 0.016, 0.681, dk, paint)
  for (let k = 0; k < 6; k++) {
    for (let s of [-1, 1]) bolt(b, s * 0.402, 0.012, -0.31 + 0.122 * k, 0.009, silver, true)
  }
  b.box(0, 0.005, -0.277, 0.803, 0.037, 0.119, black, rubber)
  b.box(0, 0.133, -0.311, 0.805, 0.244, 0.09, navy, paint)
  for (let i = 0; i < 3; i++)
    dial(a, -0.267 + 0.235 * i, 0.136, -0.255, 0.093, [-1.28, 0.53, 1.56][i], ['AIR', 'LOAD', 'MPH'][i])
  for (let i = 0; i < 3; i++) {
    let xx = 0.306
    cz(b, xx, 0.069 + 0.06 * i, -0.253, 0.025, 0.032, gun)
    cz(e, xx, 0.069 + 0.06 * i, -0.231, 0.016, 0.012, i === 1 ? [0.14, 3, 0.43] : hot)
    halo(a, xx, 0.069 + 0.06 * i, -0.214, 0.157, i === 1 ? [0.14, 1, 0.43] : warm, 0.67)
  }
  for (let [x, c, label] of [
    [-0.122, red, 'POWER'],
    [0.211, black, 'SELECTOR'],
  ]) {
    b.box(x, 0.018, 0.024, 0.2, 0.019, 0.367, gun, iron)
    b.box(x, 0.031, 0.026, 0.067, 0.012, 0.345, black, rubber)
    for (let i = 0; i < 9; i++) {
      let z = -0.126 + i * 0.038
      b.box(x - 0.064, 0.029, z, i % 4 ? 0.028 : 0.049, 0.003, 0.006, i === 0 ? orange : white, paint)
    }
    for (let s of [-1, 1])
      for (let t of [-1, 1]) bolt(b, x + 0.087 * s, 0.029, 0.026 + 0.165 * t, 0.006, gun, true)
    tag(a, x, 0.018, 0.255, 0.19, 0.05, label, label === 'POWER' ? '#ffbd55' : '#f1ecda').rotation.x = -half
    handle(a, x, 0.036, 0.03, c, x < 0 ? (mode === 'idle' ? 0.52 : mode === 'brake' ? -0.21 : -0.65) : 0.425)
  }
  for (let i = 0; i < 6; i++) {
    let z = -0.127 + i * 0.072
    b.cyl(-0.338, 0.024, z, 0.024, 0.025, 0.024, gun)
    b.cyl(-0.338, 0.051, z, 0.016, 0.018, 0.035, black, rubber)
    e.cyl(-0.338, 0.071, z, 0.011, 0.011, 0.007, i < 2 ? [0.06, 2.1, 1] : [4, 0.406, 0.011])
  }
  batch(b, a)
  batch(e, a, glow)
  return a
}

function chair(x, y, z) {
  const p = g(x, y, z),
    b = new B()
  b.cyl(0, 0.274, 0, 0.112, 0.098, 0.524, gun, iron)
  b.box(0, 0.52, 0, 0.516, 0.12, 0.476, black, rubber)
  b.box(0, 0.882, 0.206, 0.461, 0.77, 0.121, black, rubber, 0, 0.092)
  for (let i = 0; i < 8; i++)
    b.box(0, 0.644 + i * 0.078, 0.246 + i * 0.007, 0.411, 0.077, 0.085, dk, rubber, 0, 0.092)
  for (let s of [-1, 1]) {
    b.cyl(0.131 * s, 1.26, 0.24, 0.013, 0.013, 0.25, silver)
    b.box(0.242 * s, 0.921, 0.211, 0.051, 0.741, 0.129, gun, iron, 0, 0.091)
    b.box(0.309 * s, 0.79, 0.05, 0.077, 0.076, 0.422, black, rubber)
    b.box(0.303 * s, 0.69, 0.158, 0.044, 0.241, 0.077, gun)
  }
  b.box(0, 1.421, 0.248, 0.367, 0.199, 0.135, dk, rubber)
  batch(b, p)
}
function cabWall(z, driving) {
  const b = new B(),
    e = new B()
  b.box(0, 0.504, z, 3.06, 1.03, 0.158, navy, paint)
  b.box(0, 2.38, z, 3.06, 0.48, 0.175, dk, paint)
  for (let i = -1; i <= 1; i++) {
    let X = 1.005 * i
    for (let s of [-1, 1]) {
      b.box(X + 0.5 * s, 1.588, z, 0.091, 1.18, 0.202, gun, iron)
      b.box(X + 0.468 * s, 1.588, z + 0.027, 0.042, 1.18, 0.112, black, rubber)
      for (let y of [1.046, 2.11]) b.box(X, y, z + 0.04, 1.21, 0.059, 0.145, black, rubber)
      for (let j = 0; j < 6; j++) bolt(b, X + 0.5 * s, 1.108 + 0.19 * j, z + 0.11, 0.012)
    }
    if (driving) {
      b.bar(V(X - 0.49, 1.08, z), V(X + 0.25, 1.37, z), 0.018, gun)
      b.box(X + 0.251, 1.392, z, 0.028, 0.71, 0.041, black, rubber, 0, 0, -0.17)
    }
    raindrops(b, X, 1.575, z, 1.1, 0.994, driving ? 780 : 290, driving ? 0.005 : 0.003)
  }
  b.box(0, 2.29, z + 0.111, 2.37, 0.112, 0.108, navy, iron)
  for (let j = 0; j < 13; j++) {
    b.box(-0.64 + 0.11 * j, 2.29, z + 0.166, 0.095, 0.075, 0.016, black)
    e.box(-0.64 + 0.11 * j, 2.29, z + 0.178, 0.076, 0.054, 0.009, j % 3 === 0 ? hot : [0.069, 0.33, 0.32])
  }
  b.box(0, 2.54, 0, 3.1, 0.199, 2.3, gun, iron)
  b.box(0, -0.071, 0, 3.1, 0.143, 2.3, black, rubber)
  for (let s of [-1, 1]) {
    if (s < 0) b.box(1.539 * s, 1.255, 0, 0.124, 2.5, 2.2, navy, paint)
    else for (let j of [-1, 1]) b.box(1.496, 0.43, j * 1.065, 0.044, 0.86, 0.085, teal, paint)
    b.box(1.335 * s, 2.187, 0, 0.071, 0.103, 3, gun, iron)
    e.box(1.33 * s, 2.123, 0, 0.062, 0.032, 2.92, hot)
  }
  batch(b)
  batch(e, S, glow)
}

const flagger = crew('signal', {
  rx: 0.092,
  rz: -0.095,
  tw: -0.12,
  sh: 0.58,
  head: [-0.09, -0.13, -0.1],
  hl: [-0.379, 1.719, 0.177],
  hr: [0.38, 1.045, 0.253],
  el: [-0.91, -0.33, 0],
  er: [1, -0.4, -0.23],
  wl: 0.27,
  e: { o: 0.37, w: 0.36, b: 0.5, lk: [-0.06, 0.03] },
})

chase.add(flagger.g)
flagger.g.position.set(0.739, bed, 1.046)
flagger.g.rotation.y = pi - 0.36
const leadCab = group(() => {
  cabWall(-1.01, true)
  chair(0.011, 0, 0.173)
})
leadCab.position.set(0, bed, cabZ)
const remoteCab = group(() => cabWall(1.03, false))
remoteCab.position.set(0, bed, 15.87)
chase.add(remoteCab)
const desk = consoleBox(-0.24, bed + 0.975, cabZ - 0.579)
const operator = (drive) => {
  const a = crew(drive ? 'driver' : 'chief', {
    rx: drive ? 0.2 : 0.126,
    rz: drive ? 0.065 : -0.05,
    tw: drive ? 0.085 : -0.157,
    sh: drive ? 0.59 : 0.1,
    head: drive ? [0.207, 0.057, 0.048] : [-0.119, -0.274, 0.029],
    hl: [-0.211, drive ? 1.223 : 1.207, drive ? 0.36 : 0.349],
    hr: [0.303, 0.879, 0.137],
    el: [-0.85, -0.54, -0.54],
    er: [1, -0.38, -0.45],
    e: drive
      ? { o: 0.1, b: 0.39, w: 0.22, t: 0.33, bl: 0.12, lk: [-0.076, -0.086] }
      : { o: 0.065, b: 0.077, w: 0.038, bl: 0.33, lk: [-0.058, 0.059] },
  })
  return a
}
const driver = operator(true),
  chief = operator(false)
const cockpit = g(0.645, bed, 15.68, chase)
cockpit.rotation.y = 1.332
cockpit.add(driver.g)
const stand = consoleBox(-0.329, 0.963, 0.39, pi, 'brake')
cockpit.add(stand)
const interior = light(-0.46, bed + 1.53, cabZ + 0.09, warm, 1.12, 2.24)
light(0.674, bed + 1.92, cabZ - 0.455, ice, 1.33, 2.6)
const key = light(0, 0, 0, warm, 1.35, 2.1)
const handLamp = light(0, 0, 0, ice, 1.55, 2.64)
const blink = (t) => Math.max(...[1.26, 3.95, 6.69].map((x) => pulse(mod(t, 7.48), x, 0.071)))
function perform(t, who, control, mode) {
  const act = mode === 'signal',
    drive = mode === 'driver',
    supervisor = !act && !drive
  const zero = act ? at(5, 'hand') : drive ? brake : close
  let u = t - zero,
    p = who.rest,
    reach = ss(u, -1.4, -0.14) * (1 - ss(u, 2.15, 3.16))
  let active = drive ? ss(u, -1.73, -0.69) : reach
  const move = ss(u, -0.19, drive ? 1.071 : 0.724)
  if (control)
    control.rotation.x = drive ? mix(0.24, -0.21, move) : -0.65 + 1.17 * (move - ss(t, replay, full))
  let turn = act
    ? -0.21 + 0.46 * ss(u, -1.16, 0.11) - 0.53 * ss(u, 0.76, 1.37)
    : drive
      ? 0.34 - 0.37 * ss(u, -1.34, 0.04)
      : -0.53 + 0.27 * move
  let pose = {
    ...p,
    rx: p.rx + 0.027 * Math.sin(t * 2.7) + (drive ? 0.016 : 0.024) * active,
    rz: p.rz + 0.024 * Math.sin(t * 3.4),
    dy: 0.004 * Math.sin(6 * t),
    head: [
      p.head[0] +
        (act ? 0.107 * Math.sin(3 * t) : drive ? -0.19 * (1 - active) : 0.44 * (1 - move)) +
        0.032 * Math.sin(3.2 * t),
      turn,
      0.032 * Math.sin(t * 4.74),
    ],
    e: {
      ...p.e,
      bl: Math.max(blink(t), supervisor ? 0.64 * pulse(u, 1.78, 0.23) : 0),
      b: act ? 0.49 + 0.27 * active : drive ? 0.24 + 0.52 * active : 0.39 - 0.34 * move,
      w: act ? 0.23 + 0.39 * active : drive ? 0.22 + 0.21 * active : 0.32 - 0.31 * move,
      o: act ? 0.087 + 0.38 * active : drive ? 0.098 + 0.13 * active : 0.21 - 0.16 * move,
      lk: [0.054 * Math.sin(t * 3.8), drive ? -0.161 * active : -0.072],
    },
  }
  if (act) {
    const wave = ss(u, -1.73, -0.59) * (1 - ss(u, 0.77, 1.61))
    pose.hl = [
      -0.304 - 0.124 * wave - 0.118 * wave * Math.sin(7.43 * u),
      0.91 + 0.79 * wave + 0.066 * Math.sin(7.43 * u) * wave,
      0.15,
    ]
    pose.hr = [0.348, 1.104, 0.263]
  } else {
    let dz = drive ? 0.36 : 0.503,
      ang = control.rotation.x
    const y = (drive ? 0.999 : 1.011) + 0.217 * Math.cos(ang),
      z = dz - 0.217 * Math.sin(ang)
    who.mitt.position.set(-0.21, y, z)
    who.mitt.visible = active > 0.85
    who.g.children[4].visible = !who.mitt.visible
    pose.hl = [-0.211, mix(0.905, y + 0.026, active), mix(0.122, z - 0.067, active)]
    if (supervisor) {
      let k = ss(u, -1.83, -0.96),
        step = 1 - k
      who.g.rotation.y = pi - 0.52 * step
      who.g.position.set(-0.573 + 2.516 * step, bed - 1.687 * (1 - ss(u, -2.754, -1.813)), cabZ - 0.025)
      let gait = ss(u, -2.92, -2.44) * (1 - ss(u, -1.22, -0.95)),
        phase = 16.48 * (u + 2.754)
      pose.hr = [0.24 + 0.16 * step, 0.94 + 0.69 * step, 0.18]
      pose.fl = [-0.128, 0.263 * gait * Math.max(0, Math.sin(phase)), 0.115 + gait * 0.117 * Math.cos(phase)]
      pose.fr = [0.11, 0.261 * gait * Math.max(0, -Math.sin(phase)), 0.034 - gait * 0.116 * Math.cos(phase)]
      pose.cr = 0.09 * step
      pose.rx += 0.1 * gait
      pose.rz -= 0.12 * step
    }
  }
  who.set(pose)
}

// Open traction motor. Winding turns, axle, fan and roof resistor bank in section.
const motor = group(() => {
  let b = new B(),
    e = new B(),
    copper = [0.75, 0.197, 0.038]
  b.box(0, 0.35, -0.84, 4.78, 4.47, 0.16, dk, iron)
  for (let i = 0; i < 13; i++) b.box(-1.51 + i * 0.25, 0.3, -0.683, 0.097, 3.8, 0.18, navy, iron)
  for (let x of [-0.54, 0.56]) {
    for (let j = 0; j < 3; j++) {
      tube(
        b,
        [
          [x + j * 0.046, -1.09, -0.25],
          [x + j * 0.046, 0.06, -0.25],
          [x + j * 0.047, 0.32, -0.24],
          [x * 1.41, 0.671 + j * 0.06, -0.29],
        ],
        0.025,
        gun,
        steel,
      )
    }
  }
  for (let z of [-0.36, -0.17, 0.03]) {
    cz(b, 0, 0, z, 0.373, 0.21, teal, paint, 88)
    tor(b, 0, 0, z + 0.115, 0.38, 0.026, gun, iron)
  }
  ringSector(b, 0.344, 0.419, -1.91, 1.96, 0.14, 0.26, teal, paint)
  ringSector(b, 0.363, 0.42, -1.91, 1.97, 0.276, 0.042, gun, iron)
  for (let j = 0; j < 14; j++) {
    let t = -3.74 + j * 0.28
    bolt(b, 0.389 * Math.cos(t), 0.389 * Math.sin(t), 0.303, 0.013)
  }
  cz(b, 0, 0, 0.137, 0.35, 0.06, black, iron, 92)
  for (let j = 0; j < 12; j++) {
    let a = (j * TAU) / 12
    let p = g(0, 0, 0)
    p.rotation.z = a
    let d = new B()
    d.box(0, 0.293, 0.177, 0.083, 0.112, 0.166, gun, iron)
    for (let i = 0; i < 10; i++) {
      let k = 0.238 + 0.012 * i
      tube(
        d,
        [
          [-0.055, k, 0.106],
          [-0.055, k, 0.233],
          [-0.047, k, 0.276],
          [0, k, 0.283],
          [0.047, k, 0.276],
          [0.055, k, 0.233],
          [0.055, k, 0.106],
        ],
        0.006,
        copper,
        steel,
      )
    }
    batch(d, p)
  }
  const rotor = g()
  const core = new B()
  cz(core, 0, 0, 0.199, 0.218, 0.153, gun, iron, 96)
  for (let j = 0; j < 48; j++) {
    let a = (j * TAU) / 48
    core.box(0.197 * Math.cos(a), 0.197 * Math.sin(a), 0.27, 0.043, 0.009, 0.025, bronze, steel, 0, 0, a)
  }
  for (let [r, h, z, c] of [
    [0.168, 0.052, 0.283, gun],
    [0.14, 0.033, 0.315, silver],
    [0.118, 0.073, 0.36, dk],
    [0.089, 0.179, 0.415, gun],
    [0.069, 0.027, 0.519, silver],
    [0.06, 0.009, 0.538, dk],
  ])
    cz(core, 0, 0, z, r, h, c)
  for (let i = 0; i < 8; i++)
    bolt(core, 0.152 * Math.cos((i * pi) / 4), 0.152 * Math.sin((i * pi) / 4), 0.31, 0.011)
  tor(core, 0, 0, 0.413, 0.094, 0.009, bronze)
  tor(core, 0, 0, 0.513, 0.089, 0.009, silver)

  batch(core, rotor)
  tick.push((t) => {
    rotor.rotation.z = distance(t) * 0.67
  })
  const live = glow.clone(),
    filament = glow.clone(),
    circuit = new B()
  for (let s of [-1, 1]) {
    let path = [
      [0.259 * s, 0.197, 0.198],
      [0.36 * s, 0.361, 0.188],
      [0.321 * s, 0.489, 0.111],
      [0.208 * s, 0.535, 0.119],
      [0.199 * s, 0.677, 0.119],
    ]
    tube(b, path, 0.027, black, rubber)
    tube(
      circuit,
      path.map(([x, y, z]) => [x, y, z + 0.025]),
      0.006,
      [9, 2.77, 0.028],
    )
    for (let Y of [0.58, 0.617, 0.672]) b.cyl(0.2 * s, Y, 0.116, 0.036, 0.036, 0.022, bronze, steel)
  }
  b.box(0, 0.859, 0.009, 0.971, 0.464, 0.207, navy, iron)
  b.box(0, 0.861, 0.124, 0.87, 0.381, 0.066, black, iron)
  for (let s of [-1, 1]) {
    b.box(0, 0.86 + 0.218 * s, 0.14, 0.959, 0.041, 0.096, gun, steel)
    b.box(0.46 * s, 0.86, 0.143, 0.05, 0.402, 0.109, gun, iron)
    for (let j = 0; j < 4; j++) bolt(b, s * 0.455, 0.675 + 0.121 * j, 0.206, 0.014)
  }
  for (let j = 0; j < 3; j++) {
    let x = -0.286 + j * 0.286
    for (let s of [-1, 1]) b.cyl(x + 0.113 * s, 0.86, 0.189, 0.013, 0.013, 0.393, white, P.plain)
    for (let i = 0; i < 10; i++) {
      let Y = 0.693 + i * 0.037
      b.box(x, Y, 0.185, 0.239, 0.018, 0.046, gun, iron)
      e.box(x, Y + 0.003, 0.21, 0.205, 0.011, 0.004, [7.5 + H(i, 4) * 2.5, 0.4 + 0.62 * H(i, 65), 0.04])
    }
    const plume = halo(S, x, 0.872, 0.234, 0.65, [1, 0.158, 0.003], 0.65)
    tick.push((t) => (plume.material.opacity = 0.87 * ss(t, heat - 1.6, heat)))
  }
  batch(b)
  batch(e, S, filament)
  batch(circuit, S, live)
  const orangeLamp = light(0, 0.726, 0.39, [1, 0.172, 0.003], 1.29, 0.806)
  light(-0.46, 0.092, 0.73, warm, 1.47, 1.81)
  light(0.541, 0.12, 0.476, ice, 1.36, 1.34)

  const heat = at(9, 'heat'),
    feed = at(9, 'current')
  tick.push((t) => {
    const h = ss(t, feed + 0.12, heat)
    filament.color.setScalar(0.006 + h * h)
    orangeLamp.intensity = 1.36 * h
    live.color.setScalar(0.01 + ss(t, feed - 0.61, feed + 0.18) * (0.68 + 0.29 * Math.sin(t * 21)))
  })
})
chase.add(motor)
motor.position.set(1.58, 0.69, 12.16)
motor.rotation.y = half
motor.scale.setScalar(0.819)

// Rail positions are relative to the moving consist. One route for every line, in world space.
const pass = at(4, 'pass'),
  couple = at(4, 'uncouple')
const siding = (t) => 4.6 * (1 - ss(t, pass + 0.19, pass + 4.18))
function gap(t) {
  const u = t - pass,
    d = railSpeed * u
  if (u < 0) return d - 0.795 * ss(t, couple, couple + 0.68) * (1 - ss(t, couple + 0.79, pass))
  if (u < 2) return d - (railSpeed + 4.5) * u * u * 0.25
  if (t < tap - 0.12) {
    let q = cl((u - 2) / (tap - pass - 2 - 0.12))
    return 0.166 + (railSpeed - 4.5 - 0.166) * (0.952 * (1 - q) ** 4.49 + 0.048 * (1 - q))
  }
  return 0.166 * (1 - ss(t, tap - 0.12, tap + 0.36)) + 0.013 * ss(t, lock, lock + 0.29)
}
const railMat = new T.Matrix4(),
  kernel = new T.Object3D()

const jump = (a, b, u) => a.clone().lerp(b, u)
function update(t, cam) {
  const d = distance(t),
    z = cam.p.z
  for (let j = 0; j < 5; j++) land[j].position.z = d + 60 * (Math.round((z - d) / 60) + j - 2)
  gravel.forEach((m, j) => (m.position.z = d + 8 * (Math.round((z - d) / 8) + j - 1)))
  turnout.position.z = R + railSpeed * (t - pass) + 1
  turnout.visible = Math.abs(turnout.position.z - z) < 121
  signals.position.z = cabZ + d - road(at(10, 'aboard'))
  cargo.forEach((o) => (o.visible = Math.abs(o.position.z - z) < 145))
  const gx = siding(t),
    gz = gap(t)
  chase.position.set(gx, 0, R + gz)
  chase.rotation.y = 0.07 * Math.sin(pi * cl((t - pass - 0.19) / 3.99))
  parked.position.set(4.6, 0, R + railSpeed * (t - pass) + 0)
  parked.visible = t < pass + 3.1 && Math.abs(z - parked.position.z) < 110
  const rear = Math.abs(z - R) < 185,
    front = Math.abs(z) < 135
  lead.visible = leadCab.visible = desk.visible = truck.visible = headEnd.visible = front
  chase.visible = tailEnd.visible = rear
  const vis =
    ss(t, at(10, 'railway') - 1.81, at(10, 'railway') - 1.29) *
    (1 - ss(t, at(11, 'engineer') - 0.85, at(11, 'engineer') + 0.36))
  chief.g.visible = vis > 0 && front
  perform(t, chief, desk.grip, 'chief')
  if (t < at(10, 'stops')) chief.g.position.x += 2.95 * (1 - vis)
  else chief.g.position.z += 0.88 * (1 - vis)
  leadHose.rotation.x = 0.075 * Math.sin(t * 7.65) + 0.016 * Math.sin(t * 24)
  leadHose.rotation.y = 0.107 * Math.sin(t * 5.35)
  if (rear) {
    perform(t, driver, stand.grip, 'driver')
    perform(t, flagger, null, 'signal')
    flagger.g.rotation.y = pi - 0.36 - 0.22 * pulse(t, at(5, 'hand'), 1.21)
    yardRefs[0].position.set(-0.42, 1.35, R + 0.13)
    yardRefs[1].position.set(0.47, 1.2, R - 0.26)
    frontGlow.position.set(gx, 3.54, R + gz - 0.02)
    sideKey.position.set(gx + 3.8, 6.1, R + gz - 0.3)
    let pos = ss(t, at(8, 'front'), at(8, 'hard'))
    key.position.set(gx + 1.247 + pos * 0.44, 3.45, R + gz + 0.1 + 15.03 * pos)
    handLamp.position.set(gx + 0.155 + pos * 1.41, 3.54, R + gz + 0.496 + 15.62 * pos)
    if (t > couple - 1.08 && t < couple + 1.42) {
      const u = ss(t, couple - 1.08, couple - 0.32) * (1 - ss(t, couple + 0.67, couple + 1.42))
      key.position.set(gx + 0.753, 1.28, R + gz + 19.81)
      handLamp.position.set(gx + 0.491, 1.14, R + gz + 20.51)
      key.position.y += 6 * (1 - u)
      handLamp.position.y += 6 * (1 - u)
    }
    kernels.visible = t > at(5, 'rear') && t < at(7, 'watch')
    if (kernels.visible)
      for (let i = 0; i < kernels.count; i++) {
        let u = mod(H(i, 12) + t * (0.946 + H(i, 21) * 0.78), 1)
        kernel.position.set(
          (H(i, 4) - 0.5) * 1.44 + u * 0.094,
          1.24 - 2.27 * u * u,
          -0.59 + u * (0.87 + 0.74 * H(i, 1)),
        )
        kernel.rotation.set(10 * u + H(i), 5 * u, 7 * u + H(i, 17))
        kernel.scale.setScalar(0.66 + H(i, 9) * 0.69)
        kernel.updateMatrix()
        kernels.setMatrixAt(i, kernel.matrix)
      }
    kernels.instanceMatrix.needsUpdate = true
  } else {
    key.position.set(0.617, 3.59, cabZ - 0.819)
    handLamp.position.set(0.59, 3.27, cabZ + 0.184)
  }
  handLamp.intensity = rear ? 1.67 : 1.04
  key.intensity = rear ? 2.16 : 0.71
  if (t > couple - 1.08 && t < couple + 1.42) {
    key.intensity = 1.98
    handLamp.intensity = 0.98
  }
  rain.visible = rear && t < at(7, 'watch')
  if (rain.visible) {
    const span = cam.sh > 9 ? 15 : 3
    rain.position.copy(cam.l)
    rain.set((i) => [
      (H(i, 13) - 0.5) * span,
      (mod(H(i, 44) - (t * (4 + H(i, 39) * 4)) / span, 1) - 0.5) * span,
      (mod(H(i, 34) + (t * 1.5) / span, 1) - 0.5) * span,
      0.00058 + H(i) * 0.00048,
      0.61,
      -3 - H(i, 32) * 6,
      2,
    ])
  }
  tick.forEach((fn) => fn(t))
}
// Cubic Hermite interpolation with limited tangents avoids overshoot around tight corners.
// The pursuit and cab sections add their track displacement before spline evaluation.
const keys = []
const live = new Set()
function K(t, p, l, f = 48, roll = 0, ap = 0.009, sh = 4, ao = 0.13, offset = 0) {
  keys.push([t, ...p, ...l, f, roll, ap, sh, ao, offset])
}
function FP(t, p, l, ...args) {
  K(t, [p[0], p[1] + bed, p[2] + cabZ], [l[0], l[1] + bed, l[2] + cabZ], ...args)
}
function tail(t, p, l, f = 48, r = 0, a = 0.01, h = 4, o = 0.13, k = 0) {
  K(t, [p[0], p[1], R + p[2]], [l[0], l[1], R + l[2]], f, r, a, h, o, k)
}
function chaseK(t, p, l, f, r, a, h, o) {
  tail(t, p, l, f, r, a, h, o, 1)
}
// Circle back to exactly the same focus pull at frame zero.
FP(0, [-0.76, 1.699, 0.034], [-0.335, 1.163, -0.59], 53, -0.115, 0.009, 2.4, 0.083)
FP(1.43, [-0.82, 1.706, 0.645], [-0.237, 1.221, -0.513], 57, -0.083, 0.008, 3.34)
FP(3.8, [-0.407, 2.004, 1.543], [0.04, 1.281, -0.379], 69, -0.036, 0.005, 5, 0.18)
FP(5.18, [-0.083, 2.039, 1.522], [0.11, 1.3, -0.354], 62, 0.031, 0.006, 5, 0.17)
FP(6.09, [1.03, 1.939, 0.858], [-0.083, 1.222, -0.472], 58, 0.09)
K(7.05, [3.57, 2.83, -14.5], [0.5, 2.58, -15.86], 51, 0.065, 0.016, 8, 0.35)
K(7.59, [4.039, 1.46, -10.851], [0.787, 0.958, -10.22], 57, -0.055, 0.019, 7)
K(8.58, [2.73, 0.616, -5.052], [0.821, 0.449, -4.88], 51, -0.092, 0.014, 3, 0.1)
K(9.98, [2.26, 0.81, -4.387], [0.838, 0.443, -4.88], 47, -0.17, 0.012, 2.4, 0.088)
K(11.13, [1.87, 0.781, -4.31], [0.824, 0.493, -4.781], 40, -0.12, 0.011, 2, 0.079)
K(12.53, [1.77, 0.265, -4.192], [0.845, 0.323, -4.791], 42, -0.071, 0.009, 2.11, 0.075)
K(13.45, [2.157, 0.159, -4.07], [0.897, 0.289, -4.75], 47, 0.02, 0.012, 2.3, 0.085)
K(14.26, [2.766, 0.55, -2.083], [0.912, 0.679, -1.933], 49, 0.05, 0.016, 3.46)
K(15.27, [2.207, 1.218, 0.17], [0.15, 0.896, -0.048], 47, 0.067, 0.017, 3.18)
K(16.65, [1.56, 0.84, 0.511], [0.394, 0.754, 0.01], 52, -0.121, 0.018, 2.24, 0.081)
K(18.14, [1.15, 0.576, 0.349], [0.392, 0.659, 0.073], 48, -0.076, 0.012, 2.09, 0.07)
K(19.76, [1.53, 0.47, -0.19], [0.408, 0.72, 0.01], 51, 0.048, 0.014, 2.54, 0.11)
K(20.59, [2.713, 1.19, -0.437], [0.237, 0.921, 0.03], 46, 0.12, 0.02, 5)
K(21.3, [4.38, 4.41, 2.15], [0.4, 2.4, 9.3], 59, 0.105, 0.02, 13, 0.65)
K(21.93, [3.1, 9.45, 38], [0.91, 3.49, 62], 55, 0.042, 0.016, 26, 1)
K(22.83, [1.38, 12.42, 365], [0.34, 3.23, 394], 51, -0.033, 0.021, 32, 1)
K(23.62, [3.07, 12.19, R - 123], [4.92, 3.612, R - 100], 53, -0.09, 0.026, 28, 1)
chaseK(24.07, [4.38, 7.43, 25.28], [0, 2.32, 20.23], 53, -0.11, 0.03, 20, 0.89)
chaseK(24.53, [1.912, 1.53, 20.143], [0, 0.91, 19.96], 42, -0.082, 0.011, 4, 0.183)
chaseK(couple, [1.574, 1.34, 19.98], [0, 0.906, 19.951], 39, -0.048, 0.008, 3.8, 0.14)
live.add(keys.at(-1))
chaseK(25.36, [2.781, 1.395, 20.212], [0, 0.951, 20.297], 49, 0.034, 0.008, 3.82, 0.143)
chaseK(25.792, [4.972, 3.893, 16.78], [0, 2.13, 16.391], 55, 0.042, 0.026, 14, 0.62)
chaseK(26.56, [5.53, 7.37, -4.74], [-0.34, 2.46, 2.85], 52, 0.107, 0.04, 24, 0.92)
chaseK(27.59, [5.813, 6.58, -3.49], [-0.37, 2.13, 2.593], 49, -0.074, 0.039, 23, 0.95)
chaseK(28.73, [2.79, 4.21, -4.937], [0.029, 2.802, 1.03], 50, -0.035, 0.035, 17, 0.6)
chaseK(29.938, [1.694, 2.44, -3.902], [0.268, 3.043, 1.5], 51, 0.046, 0.023, 11, 0.43)
chaseK(31.06, [2.345, 4.673, -1.946], [0.37, 3.342, 2.43], 56, 0.031, 0.02, 9, 0.48)
chaseK(32.78, [2.508, 3.756, -1.138], [0.884, 3.031, 1.151], 47, -0.04, 0.013, 6, 0.22)
chaseK(34.56, [1.806, 3.058, -1.325], [0.947, 3.149, 0.987], 46, -0.08, 0.012, 3.54, 0.106)
chaseK(35.95, [1.868, 3.03, -0.835], [0.721, 3.167, 0.94], 47, -0.053, 0.011, 3.687, 0.1)
chaseK(36.63, [2.245, 2.156, -0.278], [0.825, 2.527, 0.413], 52, -0.047, 0.015, 4, 0.136)
tail(37.39, [2.604, 2.462, 1.589], [0.18, 2.241, -0.901], 54, 0.047, 0.016, 6, 0.27)
tail(38.45, [0.611, 2.252, 1.499], [0.03, 1.587, -0.581], 49, 0.104, 0.013, 3.68)
tail(39.88, [-0.111, 1.814, 1.211], [-0.062, 1.114, -0.142], 48, 0.078, 0.013, 2.4)
tail(41.55, [0.292, 1.47, 1.071], [-0.018, 0.941, -0.099], 53, 0.09, 0.013, 2.7, 0.092)
tail(42.89, [0.47, 1.164, 0.71], [-0.081, 0.935, -0.03], 49, -0.03, 0.011, 2.16, 0.08)
tail(43.83, [2.11, 1.126, 0.747], [0.031, 0.933, 0.45], 65, -0.068, 0.011, 3.8)
tail(45.29, [2.669, 1.215, 0.49], [0.017, 0.929, 0.382], 57, -0.076, 0.013, 5.384, 0.22)
tail(46.74, [1.887, 1.697, 0.365], [0, 0.932, 0.24], 51, 0.039, 0.013, 4, 0.144)
tail(48.69, [0.97, 2.169, 0.43], [0, 0.935, 0.179], 48, 0.02, 0.012, 2.248, 0.092)
tail(tap, [0.339, 2.171, 0.382], [0, 0.926, 0.032], 45, -0.08, 0.009, 2.246, 0.087)
live.add(keys.at(-1))
tail(lock, [0.144, 2.072, 0.281], [0, 0.97, 0.002], 44, -0.167, 0.007, 2, 0.079)
live.add(keys.at(-1))
tail(52.69, [0.93, 2.274, 0.373], [0, 0.99, 0.005], 53, -0.052, 0.008, 3.3)
tail(53.66, [3.678, 2.526, 0.29], [0.23, 1.454, 1.04], 49, 0.023, 0.018, 7, 0.35)
tail(54.61, [4.857, 3.639, 7.11], [0.68, 2.65, 10.19], 51, 0.084, 0.026, 12, 0.54)
tail(55.697, [3.246, 3.31, 15.454], [0.854, 3.163, 15.71], 48, 0.061, 0.012, 5.16)
tail(56.82, [2.132, 3.289, 15.672], [0.856, 3.115, 15.844], 47, -0.052, 0.008, 3.36, 0.108)
tail(57.88, [2.12, 3.104, 15.81], [0.874, 3.043, 15.865], 45, 0.054, 0.009, 3.57, 0.097)
tail(58.827, [2.329, 3.226, 16.12], [1.022, 3.093, 15.956], 43, 0.087, 0.009, 2.6, 0.089)
tail(59.52, [2.867, 2.311, 15.838], [1.01, 2.36, 15.673], 56, 0.045, 0.009, 4.27)
tail(60.32, [3.119, 0.913, 12.554], [1.547, 0.689, 12.11], 47, -0.092, 0.013, 2.7)
tail(61.72, [2.928, 0.641, 12.682], [1.58, 0.69, 12.152], 42, -0.213, 0.009, 2.05, 0.082)
tail(62.98, [2.896, 1.02, 12.647], [1.48, 0.907, 12.141], 48, -0.083, 0.011, 2.28, 0.092)
tail(64.39, [3.143, 1.27, 11.418], [1.405, 1.004, 12.16], 48, -0.078, 0.011, 2.48, 0.095)
tail(65.54, [2.942, 1.136, 11.713], [1.474, 0.965, 12.203], 48, 0.032, 0.01, 2.48, 0.094)
tail(66.81, [2.97, 1.554, 12.463], [1.46, 1.335, 12.16], 43, 0.047, 0.009, 2.12, 0.088)
tail(67.59, [3.197, 1.264, 12.632], [1.45, 0.96, 12.183], 49, 0.08, 0.013, 3.182, 0.13)
tail(68.436, [5.13, 4.579, 9.72], [0.313, 2.834, 2.36], 57, 0.031, 0.021, 17, 0.62)
tail(69.15, [2.995, 8.209, -25.1], [0.984, 3.789, -44], 54, -0.051, 0.019, 26, 0.75)
K(70.246, [1.68, 9.56, 316], [0.4, 3.78, 291], 51, -0.086, 0.024, 26, 0.75)
K(71.359, [2.84, 7.35, 9.76], [0.32, 3.605, -11.89], 51, 0.029, 0.02, 25, 0.75)
K(72.49, [5.392, 4.024, -10.739], [1.1, 2.447, -15.621], 50, 0.051, 0.023, 16, 0.47)
FP(73.34, [4.43, 0.99, 0.239], [1.599, 0.45, -0.076], 49, 0.044, 0.019, 6.81)
FP(74.398, [2.975, 1.48, -0.223], [0.414, 1.389, -0.228], 49, 0.015, 0.013, 5.2)
FP(75.683, [1.318, 1.729, -0.55], [-0.43, 1.423, -0.251], 44, -0.015, 0.009, 3.48, 0.117)
FP(76.643, [0.741, 1.622, -0.951], [-0.46, 1.373, -0.246], 46, -0.056, 0.009, 3.4, 0.108)
FP(77.956, [0.715, 1.561, -0.877], [-0.465, 1.39, -0.248], 44, -0.049, 0.01, 3.22, 0.095)
FP(79.325, [0.4, 1.772, -0.496], [-0.392, 1.342, -0.349], 46, 0.031, 0.009, 2.9, 0.096)
FP(80.606, [-0.097, 1.769, 0.129], [-0.34, 1.158, -0.491], 48, 0.094, 0.009, 2.14, 0.083)
FP(81.934, [-0.607, 1.585, 0.115], [-0.318, 1.12, -0.559], 45, 0.04, 0.008, 2.05, 0.08)
FP(83.269, [-0.773, 1.638, -0.006], [-0.153, 1.103, -0.572], 47, -0.073, 0.007, 2.15, 0.078)
FP(85.312, [-0.801, 1.768, -0.071], [-0.34, 1.15, -0.588], 51, -0.153, 0.009, 2.28, 0.076)

const projectTime = retimeKeys(
  [0, 216, 423, 675, 909, 1102, 1303, 1564, 1786, 2059, 2347, 2600],
  timeline.segments,
)
// Word-anchored poses already use live seconds.
for (const k of keys) if (!live.has(k)) k[0] = projectTime(k[0])
const length = timeline.frames / 30
const sample = cameraPath(keys, length)
function poseAt(t) {
  const k = sample(t)
  const { p, l } = follow({ p: V(...k.slice(1, 4)), l: V(...k.slice(4, 7)) }, V(siding(t), 0, gap(t)), k[12])
  const j = shake(t, tap) + shake(t, lock) * 0.45 + shake(t, stop) * 0.22
  p.y += 0.014 * j
  p.x += 0.006 * j
  return { p, l, fov: k[7], roll: k[8] + j * 0.009, ap: k[9], sh: k[10], ao: k[11] || 0.12 }
}
// The kit batches static parts. Frustum-cull the assembled modules as the lens travels.
S.traverse((o) => {
  if (o.isMesh && !o.isInstancedMesh && o.material.isMeshStandardMaterial) o.frustumCulled = true
})
export const cuts = [],
  fast = () => 1
export function shot(local) {
  const t = mod(SEG.f0 / 30 + local, length),
    cam = poseAt(t)
  update(t, cam)
  const k = ss(cam.sh, 4, 20),
    d = 0.105 + 0.16 * k
  mood(d, 1, {
    wear: 0, // this scene adds its own wear above
    exp: 0.555,
    sun: 3.3 + 3 * k,
    hemi: 0.65,
    sunc: [0.59, 0.77, 1],
    dir: [-0.7, -0.34, 0.72],
    hz: 112,
    hzc: [0.16, 0.22, 0.29],
  })
  rim(cam.l, cam.p, d, 1)
  return cam
}
