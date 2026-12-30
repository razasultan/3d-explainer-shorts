// Work clothes and hands that really hold things.
// const a=dress(actor({c,i}),{vest:true,cap:[r,g,b],gloves:true,radio:true});  const h=hold(a,'l',lever.grip);
// in shot(t): pose.hl=h.at(k) with k 0-1 (0 = arm down, 1 = hand on the grip), then a.set(pose)
import * as THREE from 'three';
import {V,cl} from './engine.js';
import {B,P,COL} from './shiny.js';
import {hose} from './detail.js';
const LEATHER=[.145,.088,.042],kd=o=>o.geometry.attributes.kd,col=o=>o.geometry.attributes.color;
const recolour=(o,c,k)=>{const a=col(o),q=kd(o);for(let i=0;i<a.count;i++){a.setXYZ(i,...c);if(k)q.setX(i,k)}a.needsUpdate=q.needsUpdate=true};
export function dress(a,{vest=false,cap=null,helmet=null,gloves=false,radio=false}={}){const{chest,torso,head,skull,hands}=a.parts;
 if(vest){const q=kd(torso);for(let i=0;i<q.count;i++)if(q.getX(i)===P.cloth)q.setX(i,P.vest);q.needsUpdate=true;const b=new B();b.box(0,.262,.1235,.010,.50,.010,[.009,.013,.018],P.rubber);b.box(0,.262,.1295,.004,.49,.002,COL.steel,P.steel);b.box(.098,.215,.122,.112,.088,.012,[.03,.045,.06],P.cloth);b.box(.098,.250,.130,.118,.030,.008,[.022,.034,.046],P.cloth);chest.add(b.mesh())}
 if(radio){const b=new B();b.box(-.104,.352,.127,.066,.094,.035,[.009,.013,.018],P.rubber);for(let j=0;j<6;j++)b.box(-.104,.336+j*.008,.1455,.046,.003,.003,[.10,.13,.145],P.iron);b.cyl(-.126,.425,.125,.004,.004,.07,[.01,.01,.012],P.rubber,10);hose(b,[[-.132,.31,.13],[-.150,.21,.116],[-.128,.115,.126],[-.10,.012,.09]],.0045);chest.add(b.mesh())}
 const hat=cap||helmet;if(hat){const h=skull.geometry.attributes.position,q=kd(skull);for(let i=0;i<h.count;i++)if(q.getX(i)===P.hair&&h.getZ(i)>.035&&h.getY(i)>.0)h.setXYZ(i,h.getX(i)*.86,Math.max(.058,h.getY(i)),h.getZ(i)*.80);else if(q.getX(i)===P.hair&&h.getY(i)>.045){const u=cl((h.getY(i)-.045)/.03);h.setXYZ(i,h.getX(i)*(1-.12*u),.045+(h.getY(i)-.045)*.55,-.012+(h.getZ(i)+.012)*(1-.12*u))}h.needsUpdate=true;
  const b=new B(),k=helmet?P.paint:P.cloth,dk=hat.map(x=>x*.6),g=new THREE.SphereGeometry(1,48,20,0,6.28319,0,1.5708),M=(x,y,z,sx,sy,sz)=>new THREE.Matrix4().makeScale(sx,sy,sz).setPosition(x,y,z);b.geo(g.clone(),hat,k,M(0,.056,-.012,.101,helmet?.108:.092,.116));
  if(helmet){b.geo(new THREE.CylinderGeometry(1,1.03,.006,56),hat,k,M(0,.054,-.002,.112,1,.136));for(const x of[-.03,0,.03])b.geo(new THREE.TorusGeometry(1,.05,8,30,3.1416),hat,k,new THREE.Matrix4().makeRotationY(1.5708).premultiply(M(x,.058,-.012,.10,.108,.112)))}
  else{b.geo(new THREE.CylinderGeometry(1,1,.007,48),hat,k,M(0,.058,.064,.086,1,.098));b.ball(0,.148,-.012,.008,dk,k);for(let i=0;i<6;i++){const t=i*1.0472,p=[];for(let j=0;j<=12;j++){const v=j*.128;p.push([.1015*Math.cos(t)*Math.cos(v),.058+.0925*Math.sin(v),-.012+.1165*Math.sin(t)*Math.cos(v)])}hose(b,p,.0010,{c:dk,k})}b.geo(new THREE.TorusGeometry(1,.022,8,48),dk,k,new THREE.Matrix4().makeRotationX(1.5708).premultiply(M(0,.062,-.012,.101,.12,.116)))}
  head.add(b.mesh())}
 if(gloves)hands.forEach(h=>recolour(h,LEATHER,P.cloth));a.gloves=gloves;return a}
// a closed hand around a round grip that lies along x
const fist=c=>{const b=new B(),d=c.map(x=>x*.85);b.ball(0,.034,-.016,.050,c,P.cloth,[1.05,.62,1.0]);b.ball(0,.014,-.052,.041,c,P.cloth,[1.02,.86,1.10]);for(let j=0;j<4;j++){const x=(j-1.5)*.0235;hose(b,[[x,.042,-.004],[x,.038,.026],[x,.014,.043],[x,-.013,.040],[x,-.025,.024]],.0122,{c,k:P.cloth});b.ball(x,-.024,.026,.0118,d,P.cloth)}hose(b,[[.031,.034,-.026],[.054,.012,-.030],[.060,-.024,-.026],[.052,-.038,-.004]],.0155,{c,k:P.cloth});b.ball(.052,-.038,-.004,.0155,d,P.cloth);return b.mesh()};
export function hold(a,side,grip){const j=side==='r'?1:0,q=j?1:-1,h=a.parts.hands[j],o=fist(a.gloves?LEATHER:[col(h).getX(0),col(h).getY(0),col(h).getZ(0)]),w=V(),n=V();o.visible=false;o.scale.x=q>0?1:-1;o.material=o.material;grip.add(o);let told=false;
 return{fist:o,at(k,rest=[q*.262,.80,.075]){grip.updateWorldMatrix(true,false);a.g.updateWorldMatrix(true,false);w.setFromMatrixPosition(grip.matrixWorld);a.g.worldToLocal(w);n.set(q*.17,1.40,0).sub(w);const far=n.length();n.normalize();
  if(far>.60&&k>.9&&!told){told=true;console.warn(`hold(): the ${j?'right':'left'} hand cannot reach the grip (${far.toFixed(2)} m from the shoulder, 0.60 m is the most). Move the person closer.`)}
  const u=cl(k);o.visible=u>.93;h.visible=!o.visible;const T=[w.x+n.x*.066,w.y+n.y*.066+.012,w.z+n.z*.066-.012];return T.map((x,i)=>rest[i]+(x-rest[i])*u+(i===1?.10*Math.sin(u*3.1416)*.4:0))}}}
