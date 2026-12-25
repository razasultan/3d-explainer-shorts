// Reference Short, the four 'how does it work' scenes: cross-section, equal water levels, towing trains, going down.
import * as THREE from 'three';
import * as WD from '/engine/base.js';
import {Q,S,V,mix,cl,ss,out,inn,mv,rng,kf,look,film,WU,M,info,H,DEF} from '/engine/engine.js';
import * as X from '/engine/sets.js';
import {Kit,U as KU} from '/engine/kit.js';
import {SHOT,DUR,TOTAL,at} from '/engine/ctx.js';
DEF.cao=1;DEF.wl=0;WU.wallx.value=16.76;
let shot,cuts=[];
const studio=(o={})=>look({studio:true,dir:[.55,.80,.80],...o});
const flow=(F,i,v)=>{F.W.cv[i].m.uniforms.flow.value=v;F.W.sf[i].m.uniforms.flow.value=v};
const Ls=270*.118,model=(bow=1)=>{const g=new THREE.Group(),sh=X.ship2(1);sh.rotation.y=-Math.PI/2;sh.scale.setScalar(.118);g.add(sh);S.add(g);return(x,y,t)=>{g.position.set(x,y+.05*Math.sin(t*1.7),0);g.rotation.z=.004*Math.sin(t*1.3)}};
// ================= s5b: cross-section in real metres: wall tunnel, cross tunnels, a hundred holes
if(SHOT==='s5b'){const HW=16.76,ZF=150,ZB=-152,CN=[.40,.375,.33],TX=HW+7.6,TY=3.2,TR=2.75,rows=[...Array(20)].map((_,i)=>ZF-1.3-i*15),cols=[-12,-6,0,6,12];
 const conc=(sh,d)=>{const G=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false,curveSegments:40});return G};
 const cm=(G)=>{X.attrs(G,CN,[3,.9,0,.2]);const m=new THREE.Mesh(G,X.mat2);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;S.add(m);return m};
 for(const s of[-1,1]){const w=new THREE.Shape();w.moveTo(s*HW,-6);w.lineTo(s*(HW+15.2),-6);w.lineTo(s*(HW+15.2),12);w.lineTo(s*(HW+7),17);w.lineTo(s*(HW+7),25);w.lineTo(s*HW,25);w.closePath();const h=new THREE.Path();h.absarc(s*TX,TY,TR,0,6.2832,true);w.holes.push(h);const m=cm(conc(w,ZF-ZB));m.position.z=ZB}
 {const f=new THREE.Shape();f.moveTo(-HW,-ZF);f.lineTo(HW,-ZF);f.lineTo(HW,-ZB);f.lineTo(-HW,-ZB);f.closePath();for(const z of rows)for(const x of cols){const h=new THREE.Path();h.absarc(x,-z,.75,0,6.2832,true);f.holes.push(h)}const G=conc(f,1.1);G.rotateX(-Math.PI/2);const m=cm(G);m.position.y=-1.1}
 const k=new Kit();k.box(0,-3.9,(ZF+ZB)/2-1.7,HW*2,4.2,ZF-ZB-3.4,CN,3,.9);k.box(0,-5.7,ZF-1.7,HW*2,.6,3.4,CN,3,.9);k.box(0,-9,(ZF+ZB)/2,64,6,ZF-ZB,[.3,.2,.12],11,.95);k.box(0,10,ZB-1,70,34,2,CN,3,.9);S.add(X.mesh(k));
 // water in round tunnels: moving streaks, filled up to a travelling front
 const fm=(len,sp)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:X.MW.t,front:{value:0},len:{value:len},sp:{value:sp}},vertexShader:'varying vec3 w,n;varying float q;uniform float len;void main(){q=position.y/len+.5;vec4 a=modelMatrix*vec4(position,1.);w=a.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*a;}',fragmentShader:`varying vec3 w,n;varying float q;uniform float t,front,len,sp;${WD.NOISE}
  void main(){float d=(front-q)*len;if(d<0.)discard;vec3 v=normalize(cameraPosition-w);float f=pow(1.-abs(dot(v,normalize(n))),2.);float s=q*len-t*sp;float a=fbm(vec3(s*.16,w.y*1.6+w.x*.7,w.z*.02+2.)),b=fbm(vec3(s*.5,w.y*3.1-w.x*2.,5.));vec3 c=mix(vec3(.03,.27,.31),vec3(.11,.62,.64),a);c+=vec3(.6,.85,.8)*smoothstep(.56,.74,b)*.75;c+=vec3(.7,.95,.9)*f*.5+vec3(1.1,1.2,1.1)*smoothstep(2.2,.0,d);gl_FragColor=vec4(c,.86);}`});
 const pipe=(a,b,r,sp)=>{const len=a.distanceTo(b),m=fm(len,sp),o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,36,1),m);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());o.renderOrder=4;o.frustumCulled=false;S.add(o);return m.uniforms.front};
 const main=[-1,1].map(s=>pipe(V(s*TX,TY,ZB),V(s*TX,TY,ZF+.03),TR-.03,34));
 // the cut face shows the first cross tunnel open: down from the wall tunnel, under the floor, up through five holes
 const z0=rows[0]+1.05,drop=[-1,1].map(s=>pipe(V(s*TX,TY-TR+.2,z0),V(s*TX,-2.9,z0),1.05,12)),cross=[-1,1].map(s=>pipe(V(s*TX,-2.9,z0),V(0,-2.9,z0),1.1,14)),up=cols.map(x=>pipe(V(x,-2.6,z0),V(x,0,z0),.62,9));
 const W=X.vol(-HW+.02,HW-.02,ZB+.1,ZF-.02,.02,{y:13,a:.60});S.add(W.o);
 const ship=X.ship2(1);ship.rotation.y=Math.PI;S.add(ship);
 const N=5200,jet=X.points(N,H*.42,[1.25,1.85,1.8],.5);S.add(jet.o);const r=rng(12),P=[...Array(N)].map(()=>[r(),r(),r(),r(),r(),r()]);
 const dl=X.dim(V(TX,TY-TR,ZF+1),V(TX,TY+TR,ZF+1),'5.5 m',{w:.16,tick:V(1.1,0,0),size:3.4,off:V(0,4.6,.4)});S.add(dl);
 const tt=at('through'),tu=at('up'),th=at('hundred'),ts=at('so',1);cuts=[tu-.06,ts-.06];
 shot=t=>{studio({dir:[.45,.70,.95]});M.mirY=null;X.MW.t.value=t;const mf=inn(cl((t-.35)/(tt-.05)),1.3);main.forEach(u=>u.value=mf*1.02);const a=ss(t,tt+.1,tt+.55),b=ss(t,tt+.45,tt+1.25),c=ss(t,tt+1.1,tt+1.5);drop.forEach(u=>u.value=a*1.02);cross.forEach(u=>u.value=b*1.02);up.forEach(u=>u.value=c*1.02);
  const lv=13+7.2*ss(t,tt+1.3,DUR+.5);W.set(lv);ship.position.set(0,lv+.06*Math.sin(t*1.5),t>=cuts[0]&&t<cuts[1]?ZF-118:ZF-9);const on=t>=cuts[0]?1:c;
  for(let i=0;i<N;i++){const q=P[i],R=i<900?0:Math.floor(q[0]*q[0]*20),pr=.8+q[1]*.8,u=((t+q[2]*pr)%pr)/pr,an=q[3]*6.283,sp=(.25+u*1.7)*Math.sqrt(q[4]),h=7.5+q[1]*2;jet.p[i*3]=cols[Math.floor(q[5]*5)]+Math.cos(an)*sp;jet.p[i*3+1]=-.2+out(u,1.7)*Math.min(h,lv-.6);jet.p[i*3+2]=Math.min(ZF-.05,rows[R]+Math.sin(an)*sp);jet.a[i]=on*(1-u)*.95}jet.up();
  dl.userData.set(ss(t,at('five')-.05,at('five')+.45)*(t<cuts[0]?1:0));
  if(t<cuts[0]){const u=ss(t,0,tt+.2),w=ss(t,at('wide')+.1,cuts[0]+.9);const p=mv(V(44,17,205),V(37,8,181),u),l=mv(V(3,8,ZF),V(20,4,ZF),u);p.lerp(V(22,5,191),w);l.lerp(V(9,2.5,ZF),w);return{p,l,fov:46,roll:mix(-.03,.0,u),ft:V(20,3,ZF),ap:.18,sh:62,sp:V(6,6,ZF-14),ao:2}}
  if(t<cuts[1]){look({studio:true,dir:[.45,.70,.95],sun:11,hemi:1.7});for(let i=0;i<N;i++)jet.a[i]*=1.9;jet.up();const u=(t-cuts[0])/(cuts[1]-cuts[0]),e=ss(u,0,1);return{p:V(mix(-7,0,e),mix(6.5,11.5,e),mix(ZF-3,ZF-6,e)),l:V(mix(0,0,e),mix(0,-1,e),mix(ZF-26,ZF-50,e)),fov:58,roll:mix(.05,0,e),ft:V(0,0,ZF-30),ap:.06,sh:75,sp:V(0,2,ZF-48),ao:1.5}}
  const u=out((t-cuts[1])/(DUR-cuts[1]),2);return{p:V(mix(-30,-38,u),mix(16,30,u),mix(199,214,u)),l:V(mix(0,1,u),mix(9,12,u),ZF-6),fov:47,roll:mix(.03,0,u),ft:V(0,10,ZF-6),ap:.2,sh:80,sp:V(0,10,ZF-20),ao:2}}}
// ================= s7b: the push disappears when both sides are level
if(SHOT==='s7b'){const F=X.flight();S.add(F.g);const place=model(),ar=[];for(let i=0;i<4;i++){const a=X.arrow();a.rotation.set(0,-Math.PI/2,Math.PI/2);S.add(a);ar.push(a)}
 const c=at('so')-.06,tl=at('level')+.15,tg=at('gates')-.05;cuts=[c];const GX=2*X.CL+1;
 shot=t=>{studio();M.mirY=null;X.MW.t.value=t;const e=ss(t,c+.1,tl),hi=mix(26.1,17.4,e),lo=mix(8.7,17.4,e),d=(hi-lo)/17.4,v=ss(t,c,c+.25)*(1-ss(t,tl-.25,tl+.1));F.W.ch[0].set(8.7);F.W.ch[1].set(lo);F.W.ch[2].set(hi);F.setValve(2,ss(t,c-.1,c+.2)*(1-ss(t,tl,tl+.3)));flow(F,1,-v);F.gates[2].set(ss(t,tg,tg+1.15));
  place(2*X.CL-6.5+9*inn(cl((t-tg-.75)/1.6),1.6),lo,t);const on=ss(t,at('leans')-.55,at('leans')-.1)*ss(d,.02,.12);ar.forEach((a,i)=>{const p=.28*Math.sin(t*5+i*.8);a.visible=on>.01;a.scale.set(.46*on*(.45+.55*d),.42*on,.60*on*(.25+.75*d));a.position.set(GX+7.3*(.25+.75*d)+p*d,12.9+i*mix(1.15,3.1,d),X.D+.7)});
  const u=ss(t,0,c),w=ss(t,c-.2,tl),z=ss(t,tl,DUR+.3);const p=mv(V(GX+16,33,44),V(GX+8,25,47),u),l=mv(V(GX+2,19,0),V(GX+1,17,0),u);p.lerp(V(GX-22,25,58),w);l.lerp(V(GX-2,14,0),w);p.lerp(V(GX-34,32,44),z);l.lerp(V(GX-2,16.5,0),z);return{p,l,fov:41,roll:mix(.03,0,u),ft:V(GX,17,3),ap:.3,sh:70,sp:V(GX-4,13,0),ao:1.6}}}
// ================= s7c: electric locomotives keep the ship centred
if(SHOT==='s7c'){const Lk=X.realLock({UL:8.7,mules:false}),A=X.ship2(1);S.add(A);Lk.setGate(1.5);Lk.up.visible=false;const HW=Lk.HW,TOP=Lk.TOP;
 const SV=[.50,.52,.52],DKK=[.05,.055,.06],YL=[.66,.42,.05],GL=[.02,.03,.04];const mule=()=>{const k=new Kit();k.box(0,.95,0,2.3,.55,9.6,DKK,0,.6);for(const s of[-1,1])for(const z of[-3.7,-2.3,2.3,3.7])k.rod(s*.62,.52,z,s*.95,.52,z,.46,[.16,.13,.11]);k.box(0,1.85,0,2.2,1.3,4.3,SV,0,.4);for(const e of[-1,1]){k.box(0,2.35,e*3.45,2.25,2.3,2.5,SV,0,.4);k.box(0,2.85,e*3.45,2.32,.85,2.0,GL,5,.15);k.box(0,2.85,e*3.5,1.8,.85,2.6,GL,5,.15);k.box(0,3.58,e*3.45,2.45,.16,2.8,DKK,5,.5);k.box(0,1.5,e*4.78,2.2,.35,.12,YL,5,.4)}k.rod(-.8,2.95,0,.8,2.95,0,.62,YL);k.rod(-.95,2.95,0,-.8,2.95,0,.80,DKK);k.rod(.8,2.95,0,.95,2.95,0,.80,DKK);for(const s of[-1,1])for(const z of[-1.7,-.6,.6,1.7])k.box(s*1.12,1.85,z,.05,.8,.7,DKK,5,.6);const o=X.mesh(k);S.add(o);return o};
 const ropeM=new THREE.MeshStandardMaterial({color:new THREE.Color(.10,.095,.09),roughness:.6}),rope=()=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,1,8),ropeM);o.castShadow=true;o.frustumCulled=false;S.add(o);return(a,b)=>{o.position.copy(a).add(b).multiplyScalar(.5);o.scale.y=a.distanceTo(b);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize())}};
 const MU=[];for(const s of[-1,1])for(const [dz,sz] of[[-13,20],[34,48]])MU.push({s,dz,sz,o:mule(),r:rope(),r2:rope()});
 const c=at('with')-.07;cuts=[c];const dl=new THREE.Group(),gm=new THREE.MeshBasicMaterial({color:new THREE.Color(5,3.0,.5),toneMapped:false}),bar=(w,h,d)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),gm);dl.add(m);return m};bar(.62,.07,.07);bar(.05,.7,.07).position.x=-.31;bar(.05,.7,.07).position.x=.31;S.add(dl);
 shot=t=>{const bz=-150-t*2.2;A.position.set(.05*Math.sin(t*1.1),0,bz);M.mirY=0;WU.sp.value=0;WU.bow.value.set(0,bz,0,.7);for(const m of MU){const x=m.s*(HW+4.15),z=bz+m.dz;m.o.position.set(x,TOP+.18,z);const a=V(x-m.s*.3,TOP+3.25,z),dk=m.sz<30?16.2:13.4,hx=m.sz<30?10.5:15.4;m.r(a,V(m.s*hx+A.position.x,dk,bz+m.sz));m.r2(a.clone().add(V(0,-.2,.35)),V(m.s*hx+A.position.x,dk-.25,bz+m.sz+3))}
  if(t<c){dl.visible=false;look({dir:[-.80,.55,.50],cl:.6});const u=ss(t,0,c+.2);return{p:V(mix(-25.5,-13,u),mix(18.4,30,u),bz+mix(-23.5,-42,u)),l:V(mix(-18.5,-2,u),mix(17.6,14.5,u),bz+mix(-8,12,u)),fov:mix(46,52,u),roll:mix(-.03,.01,u),ft:V(-20.9,17,bz-13),ap:.05,sh:mix(40,70,u),sp:V(-6,12,bz+4)}}
  look({dir:[-.30,.90,.42],cl:.6});dl.visible=true;const zz=bz+92;dl.position.set((16.1+.05+HW)/2+.02,13.6,zz-9);const u=out((t-c)/(DUR-c),2);return{p:V(mix(16.6,16.45,u),mix(24,19.6,u),zz-mix(1,4.4,u)),l:V(16.42,mix(11,11.5,u),zz-mix(12,10.6,u)),fov:mix(46,42,u),roll:mix(.10,.0,u),ft:V(16.4,13.6,zz-9),ap:.03,sh:32,sp:V(17,11,zz-12)}}}
// ================= s8b: going down, the same trick backwards (mirrored flight: the ship heads right, as at the end of s8)
if(SHOT==='s8b'){const F=X.flight();F.g.scale.x=-1;S.add(F.g);const place=model(),t1=at('valve')+.05,t2=at('bottom'),t3=at('and',1)-.05,te=at('it')+.05;const ts=at('shut');
 shot=t=>{studio();M.mirY=null;X.MW.t.value=t;const e=cl((t-t2-.1)/(te-t2-.1)),k=e*e*(3-2*e),hi=26.1-8.7*k,lo=8.7+8.7*k;F.W.ch[0].set(8.7);F.W.ch[1].set(lo);F.W.ch[2].set(hi);F.setValve(3,1-ss(t,ts+.05,t1));F.setValve(2,ss(t,t2-.05,t2+.35));flow(F,2,.0);flow(F,1,ss(t,t2,t2+.4)*(1-ss(t,te-.3,te+.1)));place(-2*X.CL-6.5,hi,t);
  const p=kf(t,[[0,0],[at('trick'),0],[ts+.05,1],[t1+.05,1],[t2+.05,2],[t2+.45,2],[t3+.75,3],[DUR+.3,3.35,'o']]),P=[V(-52,45,80),V(-138,13.5,20),V(-95.5,5.2,21),V(-44,38,76)],L=[V(-104,20,0),V(-132,10.2,0),V(-89.3,1.7,0),V(-90,14,0)],E=[V(-52,30,64),V(-94,14,0)];const i=Math.min(2,Math.floor(p)),f=Math.min(1,p-i);let q=mv(P[i],P[i+1],f),l=mv(L[i],L[i+1],f);if(p<1||(p>1&&p<2))q.z+=14*Math.sin(f*3.14);if(p>3){q=mv(P[3],E[0],(p-3)/.35);l=mv(L[3],E[1],(p-3)/.35)}return{p:q,l,fov:41,roll:.012*Math.sin(t*1.3),ft:l.clone().setZ(3),ap:.3,sh:85,sp:V(-104,14,0),ao:1.6}}}
const fast=()=>1;
export {shot,cuts,fast};
