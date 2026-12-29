// The default look in one small scene: people with faces, steel, polished wood, lamps that really go off, sparks. No voice needed.
import * as THREE from 'three';
import {S,V,mix,ss} from '/engine/engine.js';
import {B,P,COL,CLOTH,glow,lamp,mood,rim,streaks,H} from '/engine/shiny.js';
import {actor,calm,scared,blend} from '/engine/people.js';
import {DUR,at} from '/engine/ctx.js';
const off=at('out'),box=new THREE.Group(),shaft=new THREE.Group();S.add(shaft,box);
// ---- the shaft: walls, rails and brackets repeat every 3.2 m, so the ride never ends
{const b=new B();for(let i=-3;i<6;i++){const y=i*3.2;b.box(0,y+1.6,-1.25,6,3.18,.2,COL.concrete,P.concrete);b.box(0,y+1.05,-1.12,1.3,2.1,.06,[.50,.51,.52],P.steel);b.box(0,y+2.2,-1.10,1.5,.10,.12,COL.steel,P.steel);for(const s of[-1,1]){b.box(s*2.9,y+1.6,0,.2,3.18,2.6,COL.concrete,P.concrete);b.box(s*1.3,y+1.6,-.05,.06,3.19,.14,COL.steel,P.steel);b.box(s*1.3,y+.6,-.6,.12,.10,1.0,COL.dark,P.iron)}}shaft.add(b.mesh())}
// ---- the cabin
{const b=new B();b.box(0,-.06,0,2.2,.12,1.7,COL.slab,P.iron);b.box(0,.015,0,2.1,.03,1.6,COL.dark,P.paint);b.box(0,2.36,0,2.2,.08,1.7,[.34,.35,.37],P.iron);for(const s of[-1,1]){b.box(s*1.08,1.15,0,.04,2.3,1.66,COL.wood,P.wood);b.box(s*.86,1.15,-.80,.44,2.3,.04,COL.wood,P.wood);b.bar(V(s*.98,.95,-.70),V(s*.98,.95,.72),.035,COL.steel);b.box(s*1.17,1.2,0,.09,3.0,.2,COL.yellow,P.paint)}b.box(0,1.08,-.80,1.28,2.14,.03,[.56,.57,.58],P.steel);for(const z of[-.14,.14])b.box(0,2.72,z,2.42,.2,.055,COL.yellow,P.paint);box.add(b.mesh())}
const lit=glow.clone(),e=new B();e.box(0,2.30,.05,1.5,.02,1.0,[9,7.8,6]);const pane=e.mesh(lit);pane.castShadow=pane.receiveShadow=false;box.add(pane);
const top=lamp(V(),[1,.86,.66],8,7,1.6),phone=lamp(V(),[.62,.80,1],0,2.6,1.6);
const A=[[-.55,.10],[.05,.42],[.62,.05]].map(([x,z],i)=>{const a=actor({c:CLOTH[[1,0,4][i]],i:[6,1,3][i]});a.g.position.set(x,.03,z);box.add(a.g);return a});
const fire=streaks(70);S.add(fire);
export const cuts=[],fast=()=>1.3;
export function shot(t){const p=t<off?(t>off-.25&&Math.sin(t*70)<.1?.3:1):0,v=2.2*(1-ss(t,off-.02,off+.25)),y=0;mood(0,p);
 shaft.position.y=-((t<off?t*2.2:off*2.2+.22*(1-Math.exp(-(t-off)*9)))%3.2);lit.color.setScalar(Math.max(.003,p));top.position.set(0,2.0,.35);top.intensity=8*p;
 A.forEach((a,i)=>a.set(blend(calm(i,t),scared(i,t,off),ss(t,off+.04,off+.24))));
 fire.set(i=>{const c=.42,u0=t-off-H(i,1)*c;if(u0<0||u0>.75)return null;const k=Math.floor(u0/c),u=u0/c-k,q=H(i,2+k)*6.283,w=.5+1.1*H(i,3+k),s=i%2?1:-1,x=u*c;return[s*1.28+Math.cos(q)*w*x,-.1+(1.2+1.2*H(i,5))*x-4.9*x*x,.12+Math.abs(Math.sin(q))*w*x,.004*(1-u),Math.cos(q)*w,1.8-9.8*x,Math.abs(Math.sin(q))*w]});
 const u=ss(t,off+.1,DUR),c={p:V(mix(1.5,.35,u),mix(2.5,1.75,u),mix(6.2,4.0,u)),l:V(mix(0,.05,u),mix(1.35,1.32,u),0),fov:46,ft:V(0,1.5,.3),ap:.035,sh:6,sp:V(0,1,0),roll:.012*Math.sin((t-off)*42)*(t<off?0:Math.exp(-(t-off)*5))};
 phone.position.set(.1,1.4,1.0);phone.intensity=.9*ss(t,off+.5,off+.7);rim(c.l,c.p,0,p);return c}
