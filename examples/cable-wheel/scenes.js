// The light of the default look on one machine part: paint with clear coat, polished steel, a stranded cable, and four light panels mirrored in all of it. No voice needed.
import * as THREE from 'three';
import {S,V} from '/engine/engine.js';
import {B,P,COL,mat,glow,mood,rim} from '/engine/shiny.js';
import {T0,END} from '/engine/ctx.js';
const TAU=Math.PI*2,R0=.99,N=5,TURN=2*TAU/N,GO=TURN*R0,PITCH=GO/2,DEG=Math.PI/180;// two spoke steps and two cable twists per loop: the last picture runs into the first
const M=(x,y,z,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(1,1,1));
// lathe: profile [radius,height] turned around y. Every straight piece is its own ring, so the edges stay sharp
const lathe=(b,L,c,k)=>{for(let i=1;i<L.length;i++)b.geo(new THREE.LatheGeometry([new THREE.Vector2(...L[i-1]),new THREE.Vector2(...L[i])],160),c,k)};
// ---- the wheel turns around its own y; "turn" lays the axle towards the camera
const turn=new THREE.Group(),wheel=new THREE.Group();turn.rotation.x=90*DEG;turn.add(wheel);S.add(turn);
{const b=new B(),Y=[.74,.27,.012];lathe(b,[[.84,-.19],[.86,-.215],[1.17,-.25],[1.215,-.235],[1.23,-.20],[1.215,-.17],[1.095,-.143]],Y,P.paint);lathe(b,[[1.095,.143],[1.215,.17],[1.23,.20],[1.215,.235],[1.17,.25],[.86,.215],[.84,.19],[.84,-.19]],Y,P.paint);
 lathe(b,[[1.095,-.143],[1.05,-.135],[1.012,-.10],[R0,-.045],[R0,.045],[1.012,.10],[1.05,.135],[1.095,.143]],[.74,.73,.71],P.chrome);
 lathe(b,[[.002,-.27],[.25,-.27],[.285,-.235],[.285,.235],[.25,.27],[.002,.27]],Y,P.paint);
 for(let i=0;i<N;i++){const a=TAU*i/N,q=a+TAU/N/2;b.box(.55*Math.cos(a),0,.55*Math.sin(a),.68,.17,.17,Y,P.paint,-a);b.cyl(1.01*Math.cos(q),.258,1.01*Math.sin(q),.05,.044,.055,[.72,.71,.70],P.chrome,6)}wheel.add(b.mesh())}
// ---- the hanger: two plates with washer and bolt
{const b=new B();for(const s of[1,-1]){b.box(0,1.02,s*.40,.42,2.6,.10,[.012,.090,.098],P.paint);b.cyl(0,0,s*.475,.17,.165,.04,[.72,.71,.70],P.chrome,64,90*DEG);b.cyl(0,0,s*.53,.125,.115,.10,COL.steel,P.steel,6,90*DEG)}S.add(b.mesh())}
// ---- the cable: six strands around each other
class Helix extends THREE.Curve{constructor(a){super();this.a=a}getPoint(u,o=V()){const x=-13+28*u,w=this.a+TAU*x/PITCH;return o.set(x,.098*Math.cos(w),.098*Math.sin(w))}}
const cable=new THREE.Group();S.add(cable);{const b=new B();for(let i=0;i<6;i++)b.geo(new THREE.TubeGeometry(new Helix(TAU*i/6),1300,.056,10),[.58,.58,.58],P.steel);cable.add(b.mesh())}
// ---- lights of a village far below
{const b=new B();for(let k=0;k<34;k++){const x=k*3.77%13-6.5,y=1.9+.42*(k*2.31%11),w=1.1+1.1*(k*.618%1);b.ball(9.4+.73*x,-y,-11+.68*x,.10+.09*(k*.37%1),[w,w*.52,w*.17],P.plain,[1,1,1],2)}S.add(b.mesh(glow))}
export const cuts=[],fast=()=>1.6;
export function shot(t){const u=((T0+t)%END)/END,a=TAU*u;wheel.rotation.y=-TURN*u;cable.position.set(-GO*u,-R0-.152,0);
 const c={p:V(-4.05+.40*Math.sin(a),.22+.16*Math.cos(a),4.35+.18*Math.cos(a)),l:V(-.02,-.12,0),fov:41.5,ft:V(-.42,-.72,.24),ap:.055,sh:3.2,sp:V(0,0,0),ao:.45};
 mood(0,1,{dir:[-.45,.85,1.05],sun:3.4,sunc:[1,.64,.33],shine:2.2});rim(c.l,c.p,.95,1);return c}
