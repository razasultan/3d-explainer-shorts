// Demo scenes. Replace them with your own. Rules: one hero object, one camera move per shot, everything timed with at('word').
// A scene file exports shot(t) → camera, plus cuts (times of hard cuts inside the line) and fast (more sub-frames for quick moves).
import * as THREE from 'three';
import {S,V,mix,ss,out,mv,rng,look,M} from '/engine/engine.js';
import * as X from '/engine/sets.js';
import {Kit} from '/engine/kit.js';
import {SHOT,DUR,at} from '/engine/ctx.js';
let shot,cuts=[],fast=()=>1;
const CN=[.40,.375,.33],DK=[.07,.075,.08],ST=[.12,.16,.17],YL=[.62,.40,.06],FL=3.2,N=10,W=9,D=6;
// ---- the hero: a cut-open building with a water tank on the roof (units are metres)
const k=new Kit();
for(let i=0;i<=N;i++)k.box(0,i*FL,0,W*2,.35,D*2,CN,3,.9);                       // floors, kind 3 = concrete
k.box(-W+.2,N*FL/2,0,.4,N*FL,D*2,CN,3,.9);k.box(0,N*FL/2,-D+.2,W*2,N*FL,.4,[.46,.42,.36],3,.9);
for(let i=0;i<N;i++){k.box(5.6,i*FL+.75,-3.4,3.4,1.1,1.2,[.30,.17,.09],4,.8);k.box(5.6,i*FL+1.36,-3.4,3.6,.12,1.4,[.55,.53,.49],5,.4);k.box(-4,i*FL+1.6,-D+.45,2.6,1.5,.12,[.03,.05,.07],5,.15)}
for(const [x,z] of[[-3,-2.6],[3,-2.6],[-3,2.6],[3,2.6]])k.box(x,N*FL+1.6,z,.35,3.2,.35,ST,0,.5);
k.box(0,N*FL+3.2,0,7.4,.3,6.4,ST,0,.5);for(const z of[-3.05])k.box(0,N*FL+5.2,z,7.2,3.8,.2,ST,1,.5);for(const x of[-3.55,3.55])k.box(x,N*FL+5.2,0,.2,3.8,6.2,ST,2,.5);
for(let x=-W+.4;x<=W;x+=2)k.box(x,N*FL+.8,D-.3,.09,1.2,.09,YL,5);k.box(0,N*FL+1.4,D-.3,W*2-.4,.09,.09,YL,5);
S.add(X.mesh(k));const g=new Kit();g.box(0,-1.2,0,160,2,160,[.1,.15,.04],6,1);S.add(X.mesh(g));
{const r=rng(5),T=[];for(let i=0;i<260;i++){const a=r()*6.28,d=26+r()*50;if(Math.sin(a)*d-20>-6)continue;T.push([Math.cos(a)*d,-.4,Math.sin(a)*d-20,3+r()*4])}S.add(X.trees(T,2))}
const tank=X.vol(-3.4,3.4,-2.9,3,N*FL+3.36,{y:N*FL+6.4}),pipe=X.vol(8.0,8.5,2.0,2.5,1,{y:N*FL+3.3,a:.9}),feed=X.vol(3.4,8.5,2.0,2.5,N*FL+3.36,{y:N*FL+3.9,a:.9});S.add(tank.o,pipe.o,feed.o);
const jet=X.points(700,40,[1.2,1.8,1.8],.6);S.add(jet.o);const r=rng(9),P=[...Array(700)].map(()=>[r(),r(),r(),r()]);
const arrow=X.arrow();arrow.rotation.x=Math.PI/2;arrow.scale.setScalar(.7);S.add(arrow);
const TAP=V(7.6,9*FL-1.1,1.9);const water=(t,on)=>{X.MW.t.value=t;pipe.m.uniforms.flow.value=0;P.forEach((q,i)=>{const u=(t*1.6+q[0])%1;jet.p[i*3]=TAP.x+(q[1]-.5)*.18-.25*u;jet.p[i*3+1]=TAP.y-1.3*u*u-.1;jet.p[i*3+2]=TAP.z+(q[2]-.5)*.18;jet.a[i]=on*(1-u*.5)});jet.up()};
if(SHOT==='s1'){const c=at('so')-.06;cuts=[c];shot=t=>{M.mirY=null;water(t,0);arrow.visible=false;pipe.set(1.01);feed.o.visible=false;look({dir:[-.6,.6,.7],hz:900});
  if(t<c){const u=out(t/c,2);return{p:V(mix(34,26,u),mix(4,9,u),mix(40,34,u)),l:V(0,mix(26,20,u),0),fov:56,roll:mix(.03,0,u),ft:V(0,20,6),ap:.12,sh:60,sp:V(0,16,0)}}
  const u=out((t-c)/(DUR-c),2);return{p:V(mix(20,14,u),mix(29,28.4,u),mix(18,12,u)),l:V(6,27.6,0),fov:44,roll:mix(-.03,0,u),ft:V(7,27.6,2),ap:.10,sh:26,sp:V(6,27,0)}}}
if(SHOT==='s2'){const a=at('tank'),f=at('falls');shot=t=>{M.mirY=null;look({studio:true,dir:[-.55,.7,.8]});feed.o.visible=t>a;const k2=ss(t,f-.45,f+.25);pipe.set(mix(N*FL+3.3,N*FL+3.3,1));pipe.o.visible=t>a+.1;water(t,k2);arrow.visible=t>f-.35;arrow.position.set(9.6,mix(N*FL+3,26,ss(t,f-.35,f+.5)),2.2);
  const u=ss(t,.2,a),w=ss(t,f-.7,DUR);const p=mv(V(20,24,30),V(16,40,22),u),l=mv(V(4,26,0),V(1,37,0),u);p.lerp(V(24,33,26),w);l.lerp(V(5,31,0),w);return{p,l,fov:46,roll:mix(.02,0,u),ft:l,ap:.12,sh:46,sp:V(2,30,0),ao:1.4}}}
if(SHOT==='s3'){shot=t=>{M.mirY=null;water(t,1);arrow.visible=false;look({dir:[-.6,.6,.7],hz:900});tank.set(mix(N*FL+6.4,N*FL+3.6,ss(t,.1,DUR)));const u=out(t/DUR,2.4);return{p:V(mix(14,34,u),mix(40,4,u),mix(18,40,u)),l:V(0,mix(36,26,u),0),fov:mix(48,56,u),roll:mix(-.02,.03,u),ft:V(0,mix(36,22,u),4),ap:.12,sh:60,sp:V(0,18,0)}}}
export {shot,cuts,fast};
