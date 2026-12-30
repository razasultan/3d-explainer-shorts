// Small parts that make a machine look real up close. Metres. Most of them add to a parts builder b (class B in shiny.js).
import * as THREE from 'three';
import {V} from './engine.js';
import {B,P,COL,mat,glow,H} from './shiny.js';
const m4=()=>new THREE.Matrix4(),v=a=>a.isVector3?a:V(...a),Y=V(0,1,0),AX={x:V(1,0,0),y:Y,z:V(0,0,1)},dir=a=>typeof a==='string'?(a[0]==='-'?AX[a[1]].clone().negate():AX[a]):v(a).clone().normalize();
const GUN=[.10,.128,.145],DK=[.032,.044,.058],BRASS=[.42,.22,.07];export const TONE={gun:GUN,dark:DK,brass:BRASS,copper:[.75,.197,.038],black:[.009,.013,.018]};
const turned=(b,L,at,ax)=>{const q=new THREE.Quaternion().setFromUnitVectors(Y,dir(ax));for(const[r0,r1,h,y,c,k,n=28]of L)b.geo(new THREE.CylinderGeometry(r1,r0,h,n),c,k,m4().compose(v(at).clone().addScaledVector(dir(ax),y),q,V(1,1,1)))};
// bolt with washer and hexagon head. ax: direction in which the head points, 'x' 'y' 'z' '-z' or [x,y,z]
export const bolt=(b,at,r=.02,ax='y',c=COL.steel)=>turned(b,[[r*1.4,r*1.4,r*.27,r*.13,GUN,P.iron],[r,r*.96,r*.74,r*.6,c,P.steel,6],[r*.41,r*.41,r*.12,r*1.0,DK,P.iron,14]],at,ax);
export const bolts=(b,a,e,n,r=.02,ax='y',c)=>{for(let i=0;i<n;i++)bolt(b,v(a).clone().lerp(v(e),n>1?i/(n-1):.5),r,ax,c)};
export const boltCircle=(b,at,R,n,r=.02,c)=>{for(let i=0;i<n;i++){const t=i/n*6.28318;bolt(b,[at[0]+R*Math.cos(t),at[1]+R*Math.sin(t),at[2]],r,'z',c)}};// around the z axis
// round stack on one axis: turnedPart(b,at,'z',[[r0,r1,height,offset,colour,kind],...])
export const turnedPart=(b,at,ax,L)=>turned(b,L,at,ax);
export const ring=(b,at,R,w,c=COL.steel,k=P.steel,ax='z',n=72)=>b.geo(new THREE.TorusGeometry(R,w,12,n),c,k,m4().compose(v(at),new THREE.Quaternion().setFromUnitVectors(AX.z,dir(ax)),V(1,1,1)));
// hose, wire or pipe through points. fit: metal ends
export const hose=(b,pts,r=.03,{c=TONE.black,k=P.rubber,n=0,fit=false}={})=>{const q=pts.map(v),cv=new THREE.CatmullRomCurve3(q);b.geo(new THREE.TubeGeometry(cv,n||Math.max(24,q.length*14),r,16,false),c,k);if(fit)for(const e of[0,1]){const d=cv.getTangent(e).multiplyScalar(e?1:-1);turned(b,[[r*1.55,r*1.55,r*2.2,-r*1.2,BRASS,P.iron,6],[r*1.35,r*1.35,r*1.2,r*.5,GUN,P.steel],[r*1.25,r*1.25,r*.5,-r*2.8,COL.steel,P.steel]],cv.getPoint(e),d)}};
export const spring=(b,a,e,R=.05,w=.009,turns=7,c=GUN)=>{const A=v(a),E=v(e),L=A.distanceTo(E),q=new THREE.Quaternion().setFromUnitVectors(Y,E.clone().sub(A).normalize()),p=[];for(let i=0;i<=turns*16;i++){const u=i/(turns*16),t=u*turns*6.28318;p.push(V(Math.cos(t)*R,u*L,Math.sin(t)*R).applyQuaternion(q).add(A))}b.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),turns*18,w,10,false),c,P.steel)};
// plate cut out along points [x,y], bevelled, thickness d along z; pass a matrix to turn it
export const plate=(b,pts,d,c,k=P.iron,M=null,bev=.006)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*bev),bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:4,curveSegments:24});g.translate(0,0,-d/2+bev);b.geo(g,c,k,M)};
// curved shoe or shield: from radius r to R, middle angle a, half opening e
export const arc=(b,r,R,a,e,z,d,c,k=P.iron)=>{const p=[];for(let i=0;i<=40;i++){const t=a-e+i*e/20;p.push([r*Math.cos(t),r*Math.sin(t)])}for(let i=40;i>=0;i--){const t=a-e+i*e/20;p.push([R*Math.cos(t),R*Math.sin(t)])}plate(b,p,d,c,k,m4().makeTranslation(0,0,z),.003)};
// water drops on glass or paint, on the plane z
export const drops=(b,[x,y,z],w,h,n=240,r=.004)=>{for(let i=1;i<=n;i++){const q=r*(.23+H(i,32)**4);b.ball(x+w*(H(i,15)-.5),y+h*(H(i,19)-.5),z,q,[.18,.235,.256],P.steel,[1,1+H(i,87)**4*2,.52],1)}};
// ---- things with their own picture
const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);[[0,1],[.12,.49],[.33,.15],[.68,.035],[1,0]].forEach(([p,a])=>g.addColorStop(p,`rgba(255,255,255,${a})`));x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
// soft shine around a lamp. o.material.opacity in shot(t) when the lamp changes
export const halo=(parent,at,size,c=[1,.62,.28],a=.6)=>{const o=new THREE.Sprite(new THREE.SpriteMaterial({map:soft,color:new THREE.Color(...c),opacity:a,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));o.position.copy(v(at));o.scale.set(size,size,1);parent.add(o);return o};
const picture=(parent,at,w,h,draw,res=512)=>{const c=document.createElement('canvas');c.width=res;c.height=Math.round(res*h/w);draw(c.getContext('2d'),c.width,c.height);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));o.position.copy(v(at));parent.add(o);return o};
export const label=(parent,at,w,h,text,{fg='#ffbd55',bg='#141b20'}={})=>picture(parent,at,w,h,(c,W,Hh)=>{if(bg){c.fillStyle=bg;c.fillRect(0,0,W,Hh)}c.font=`700 ${Hh*.68}px "Space Grotesk",Arial`;c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';c.fillText(text,W/2,Hh*.54,W*.92)});
// round gauge on the plane z. g.set(0-1) moves the needle
export const gauge=(parent,at,r=.09,{unit='BAR',red=.85}={})=>{const g=new THREE.Group();g.position.copy(v(at));parent.add(g);const b=new B();turned(b,[[r*1.14,r*1.12,.036,0,TONE.black,P.iron,64]],[0,0,0],'z');ring(b,[0,0,.020],r*1.03,.008);bolts(b,[-r*.8,-r*.8,.0],[r*.8,-r*.8,.0],2,r*.09,'z');g.add(b.mesh());
 picture(g,[0,0,.0195],r*2,r*2,(c,w)=>{c.translate(w/2,w/2);c.fillStyle='#192429';c.beginPath();c.arc(0,0,w/2,0,7);c.fill();for(let i=0;i<41;i++){c.save();c.rotate(-2.16+4.32*i/40);c.fillStyle=i/40>=red?'#ff602a':'#ffe6ad';c.fillRect(-2,-w*.45,i%5?3:6,i%5?17:36);c.restore()}c.fillStyle='#fed695';c.font='600 42px "Space Grotesk",Arial';c.textAlign='center';c.fillText(unit,0,112)});
 const n=new B();n.box(0,r*.33,0,r*.05,r*.92,.003,[2.6,.62,.10],P.plain);n.cyl(0,0,.002,r*.13,r*.13,.006,COL.steel,P.steel,24,1.5708);const o=n.mesh(glow);o.position.z=.026;o.castShadow=false;g.add(o);g.set=x=>{o.rotation.z=2.16-4.32*Math.max(0,Math.min(1,x))};g.set(0);return g};
// hand lever: turns around x (g.rotation.x), round grip along x at height .217. g.grip = the place for a hand
export const lever=(parent,at,c=COL.red,s=1)=>{const g=new THREE.Group();g.position.copy(v(at));g.scale.setScalar(s);parent.add(g);const b=new B();b.cyl(0,.106,0,.014,.011,.197,COL.steel);for(let j=0;j<4;j++)b.cyl(0,.012+.015*j,0,.041-j*.005,.038-j*.005,.016,DK,P.rubber,42);b.cyl(0,.181,0,.02,.02,.025,BRASS);b.cyl(0,.217,0,.031,.031,.252,c,P.paint,48,0,0,1.5708);for(const q of[-1,1]){b.cyl(.116*q,.217,0,.034,.034,.015,GUN,P.steel,32,0,0,1.5708);b.ball(q*.127,.217,0,.029,TONE.black,P.rubber,[.31,1,1]);for(let j=0;j<7;j++)b.cyl(q*(.055+j*.008),.217,0,.0325,.0325,.002,c.map(x=>x*.45),P.rubber,36,0,0,1.5708)}g.add(b.mesh());g.grip=new THREE.Object3D();g.grip.position.set(0,.217,0);g.add(g.grip);return g};
