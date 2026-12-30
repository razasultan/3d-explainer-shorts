// The camera path: one smooth curve through many points. It never stops, stays close, leans into turns and closes into a loop.
// const cam=path([{at:0,p:[1,2,3],l:[0,1,0]},{at:when('s1','lever'),p:[...],l:[...],fov:44},...],{hits:[[when('s2','stops'),.6]]});
// in shot(t): const T=(T0+t)%END, c=cam(T);   export const fast=t=>cam.fast(T0+t);
// Point: at (second in the whole video), p camera, l look-at. Optional: fov, roll (radians; left out = leans by itself), ap lens blur, sh, ao, ft focus,
//        on = the thing the point travels with: an Object3D, or T => [x,y,z]. Then p and l are measured from it.
import * as THREE from 'three';
import {V,mix,cl} from './engine.js';
import {END} from './ctx.js';
const N=['px','py','pz','lx','ly','lz','fx','fy','fz','fov','roll','ap','sh','ao'],Z=V();
const where=(on,T)=>!on?Z:typeof on==='function'?V(...on(T)):on.position;
export function path(points,{end=END,loop=true,drift=1,hits=[]}={}){
 const K=points.map(o=>{const p=V(...o.p),l=V(...o.l),d=p.distanceTo(l),f=o.ft?V(...o.ft):l;return{T:o.at,on:o.on,d,v:[p.x,p.y,p.z,l.x,l.y,l.z,f.x,f.y,f.z,o.fov??50,o.roll??NaN,o.ap??Math.min(.03,.006+.0025*d),o.sh??Math.max(1.8,d*1.35),o.ao??Math.min(1,.05+.04*d)]}}).sort((a,b)=>a.T-b.T);
 if(K.length<3)throw new Error('path() needs at least 3 points');
 K.forEach((k,i)=>{const n=K[i+1];if(n&&n.T-k.T<.12)throw new Error(`path(): two points are almost at the same time (${k.T.toFixed(2)} s and ${n.T.toFixed(2)} s)`);if(k.T<0||k.T>end)throw new Error(`path(): a point at ${k.T.toFixed(2)} s is outside the video (0 to ${end.toFixed(2)} s)`)});
 const n=K.length,key=i=>{const r=Math.floor(i/n),k=K[i-r*n];return loop?{k,T:k.T+r*end}:{k:K[Math.min(n-1,Math.max(0,i))],T:K[Math.min(n-1,Math.max(0,i))].T+(i<0?i:i>=n?i-n+1:0)}};
 // the values of point q as seen from the thing that point b travels with, at time T
 const seen=(q,b,T)=>{if(q.on===b.on)return q.v;const s=where(q.on,T).clone().sub(where(b.on,T)),v=q.v.slice();for(let j=0;j<9;j++)v[j]+=s.getComponent(j%3);return v};
 // lean: against the side on which the target passes, at most 5 degrees
 for(let i=0;i<n;i++)if(isNaN(K[i].v[10])){const a=key(i-1),b=key(i),c=key(i+1),A=seen(a.k,b.k,b.T),C=seen(c.k,b.k,b.T),f=V(b.k.v[3]-b.k.v[0],0,b.k.v[5]-b.k.v[2]).normalize(),m=((C[0]-A[0])*-f.z+(C[2]-A[2])*f.x)/Math.max(.5,b.k.d);b.k.v[10]=Math.max(-.09,Math.min(.09,-m*.10))||.02}
 // slope at point b. Zero at a turning point, so the curve never swings past a point
 const slope=(a,b,c)=>{const A=seen(a.k,b.k,b.T),C=seen(c.k,b.k,b.T);return b.k.v.map((x,j)=>{const m=(x-A[j])/(b.T-a.T),q=(C[j]-x)/(c.T-b.T);return m*q>0?2*m*q/(m+q):0})};
 const M=Array.from({length:n},(_,i)=>slope(key(i-1),key(i),key(i+1)));
 if(!loop){M[0].fill(0);M[n-1].fill(0)}
 const at=T=>{if(loop)T=((T%end)+end)%end;else T=Math.min(K[n-1].T,Math.max(K[0].T,T));let i=n-1;if(loop&&T<K[0].T)i=-1;else for(i=0;i<n-1&&K[i+1].T<=T;i++);if(!loop)i=Math.min(i,n-2);
  const b=key(i),c=key(i+1),h=c.T-b.T,u=cl((T-b.T)/h),e=u*u*(3-2*u),mb=M[((i%n)+n)%n],mc=M[(((i+1)%n)+n)%n],s=V().lerpVectors(where(b.k.on,T),where(c.k.on,T),e);
  const v=N.map((_,j)=>mix(b.k.v[j],c.k.v[j],e)+h*u*(1-u)*((1-u)*mb[j]-u*mc[j])+(j<9?s.getComponent(j%3):0));return v};
 const cam=T=>{const v=at(T),w=6.283185/end,p=V(v[0],v[1],v[2]),l=V(v[3],v[4],v[5]),d=p.distanceTo(l),a=.005*d*drift,r=k=>Math.max(1,Math.round(k*end));
  // a hand never holds a camera quite still. Whole numbers of turns, so that the loop closes
  p.x+=a*Math.sin(T*w*r(.17));p.y+=a*.7*Math.sin(T*w*r(.13)+1);p.z+=a*Math.sin(T*w*r(.11)+2);
  let q=0;for(const[t0,k=1]of hits)if(T>t0&&T<t0+2)q+=k*Math.sin((T-t0)*49)*Math.exp(-8*(T-t0));p.y+=.006*d*q;
  return{p,l,fov:v[9],roll:v[10]+.010*q,ft:V(v[6],v[7],v[8]),ap:Math.max(.001,v[11]),sh:Math.max(.5,v[12]),sp:l.clone(),ao:Math.max(.03,v[13])}};
 // more sub-frames where the camera is quick
 cam.fast=T=>{const a=at(T-.017),b=at(T+.017),g=(i)=>Math.hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2]),s=(g(0)+g(3))/Math.max(.3,Math.hypot(b[0]-b[3],b[1]-b[4],b[2]-b[5]));return s>.16?2.4:s>.07?1.9:s>.03?1.4:1};
 // what to look at before animating: console, or window.PATH
 const gap=K.map((k,i)=>(i<n-1?K[i+1].T:(loop?K[0].T+end:k.T))-k.T),ds=K.map(k=>k.d).sort((a,b)=>a-b);
 cam.report={points:n,longestGap:+Math.max(...gap).toFixed(2),medianDistance:+ds[n>>1].toFixed(2),closerThan3m:Math.round(100*ds.filter(x=>x<3).length/n)+'%'};window.PATH=cam.report;
 K.forEach((k,i)=>{if(gap[i]>2.6)console.warn(`camera path: ${gap[i].toFixed(1)} s without a new point after ${k.T.toFixed(1)} s`)});
 return cam}
