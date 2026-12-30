// The camera and the detail level for every Short, in one small room: one endless path close to the parts, wear on metal and paint, work clothes, a hand that holds.
import * as THREE from 'three';
import {S,V,mix,ss} from '/engine/engine.js';
import {B,P,COL,glow,lamp,mood,rim,streaks,H} from '/engine/shiny.js';
import {bolt,bolts,boltCircle,turnedPart,ring,hose,spring,plate,arc,drops,halo,label,gauge,lever,TONE} from '/engine/detail.js';
import {actor,calm,blend} from '/engine/people.js';
import {dress,hold} from '/engine/clothes.js';
import {path} from '/engine/path.js';
import {T0,END,when} from '/engine/ctx.js';
const pull=when('s2','pull'),bite=when('s2','bites'),slow=when('s2','down'),go=when('s2','go'),TEAL=[.017,.166,.183],WX=-.9,WY=1.05,R=.55;
const g=(x,y,z,p=S)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);return o};
// ---- the room
{const b=new B(),e=new B();b.box(0,-.06,0,9,.12,6,COL.slab,P.concrete);b.box(0,1.8,-1.7,9,3.6,.14,[.03,.05,.062],P.iron);for(let i=-5;i<=5;i++){b.box(i*.8,1.8,-1.60,.09,3.6,.10,TONE.dark,P.iron);bolts(b,[i*.8,.3,-1.545],[i*.8,3.1,-1.545],9,.018,'z')}
 for(const y of[.55,.72,2.55])hose(b,[[-4,y,-1.42],[0,y,-1.42],[4,y,-1.42]],y>2?.07:.045,{c:y>2?COL.orange:TONE.gun,k:y>2?P.paint:P.steel});for(let i=-4;i<=4;i++)for(const y of[.55,.72])turnedPart(b,[i*.95,y,-1.42],'x',[[.062,.062,.05,0,TONE.brass,P.iron,8]]);
 for(const x of[-1.7,.2,2.1]){b.box(x,2.98,-.5,.56,.08,.26,TONE.dark,P.iron);e.box(x,2.93,-.5,.48,.02,.18,[10,5.6,2.4]);halo(S,[x,2.90,-.5],1.5,[1,.55,.22],.55)}
 S.add(b.mesh());const m=e.mesh(glow);m.castShadow=m.receiveShadow=false;S.add(m)}
const warm=lamp(V(-1.7,2.6,-.2),[1,.55,.24],7,5),warm2=lamp(V(1.6,2.5,.2),[1,.62,.32],5,4.5),cold=lamp(V(-2.2,1.1,1.6),[.38,.68,1],5,5),fire=lamp(V(-.36,.95,.2),[1,.36,.06],0,1.6);
// ---- the wheel, all in one builder because it turns as one piece
const wheel=g(WX,WY,0);{const b=new B();turnedPart(b,[0,0,0],'z',[[R,R,.15,0,COL.steel,P.steel,110],[R+.03,R+.03,.028,-.08,TONE.gun,P.iron,110],[R-.03,R-.03,.03,.075,TONE.gun,P.iron,110],[.13,.12,.10,.12,TONE.dark,P.iron,48],[.085,.085,.08,.20,COL.steel,P.steel,48],[.05,.05,.05,.26,TONE.brass,P.steel,40]]);
 for(const[r,w,c]of[[.50,.008,COL.steel],[.43,.012,TONE.gun],[.21,.012,TONE.gun]])ring(b,[0,0,.092],r,w,c);for(let i=0;i<6;i++){const a=i*1.0472;b.box(Math.cos(a)*.315,Math.sin(a)*.315,.10,.23,.075,.035,TEAL,P.paint,0,0,a);bolt(b,[Math.cos(a)*.39,Math.sin(a)*.39,.118],.014,'z')}boltCircle(b,[0,0,.17],.095,8,.013);wheel.add(b.mesh())}
// ---- frame, brake shoe and its cylinder
const shoe=g(WX,WY,0);{const b=new B();for(const s of[-1,1]){b.box(WX+s*.36,.40,-.20,.12,.92,.12,TEAL,P.paint,0,0,s*.36);bolts(b,[WX+s*.50,.10,-.13],[WX+s*.42,.34,-.13],3,.02,'z')}b.box(WX,.05,-.12,1.5,.10,.42,TEAL,P.paint);bolts(b,[WX-.66,.10,.02],[WX+.66,.10,.02],8,.022);b.box(WX,WY,-.20,.30,.30,.12,TONE.gun,P.iron);
 b.box(.02,1.05,-.02,.20,.30,.22,TONE.gun,P.iron);bolts(b,[-.05,.94,.10],[.09,.94,.10],2,.018,'z');bolts(b,[-.05,1.16,.10],[.09,1.16,.10],2,.018,'z');b.box(.02,.50,-.06,.13,.86,.13,TEAL,P.paint);spring(b,[-.07,1.05,.02],[-.22,1.05,.02],.052,.008,6);S.add(b.mesh());
 const c=new B();arc(c,R+.004,R+.036,0,.42,.01,.13,[.10,.06,.04],P.concrete);arc(c,R+.036,R+.085,0,.40,.01,.17,COL.red,P.paint);c.box(R+.12,0,.01,.09,.15,.15,COL.red,P.paint);turnedPart(c,[R+.20,0,.01],'x',[[.026,.026,.22,0,COL.steel,P.steel]]);bolt(c,[R+.12,0,.086],.034,'z');for(const a of[-.27,.27])bolt(c,[Math.cos(a)*(R+.061),Math.sin(a)*(R+.061),.096],.015,'z');shoe.add(c.mesh())}
const hot=glow.clone(),edge=new B();arc(edge,R+.001,R+.006,0,.41,.012,.132,[12,2.2,.18],P.plain);const line=edge.mesh(hot);line.castShadow=false;shoe.add(line);const shine=halo(S,[-.34,.92,.10],.62,[1,.24,.03],0);
// ---- the desk with lever and gauge
const DX=.72;{const b=new B();b.box(DX,.48,.16,.62,.92,.36,TEAL,P.paint);b.box(DX,.955,.16,.68,.045,.42,TONE.dark,P.iron);b.box(DX,.984,.16,.20,.016,.34,TONE.gun,P.iron);b.box(DX,.994,.16,.062,.010,.30,TONE.black,P.rubber);for(let i=0;i<7;i++)b.box(DX-.075,.994,.04+i*.04,i%3?.026:.044,.004,.006,i?COL.white:COL.orange,P.paint);bolts(b,[DX-.31,.98,-.02],[DX-.31,.98,.34],4,.013);bolts(b,[DX+.31,.98,-.02],[DX+.31,.98,.34],4,.013);bolts(b,[DX-.27,.86,.342],[DX+.27,.86,.342],6,.014,'z');
 hose(b,[[DX-.28,.55,.30],[DX-.44,.42,.36],[.22,.40,.34],[.10,.62,.24],[.05,.86,.11]],.026,{fit:true});hose(b,[[DX+.33,.70,.06],[DX+.40,.80,.10],[DX+.42,.90,.11]],.014,{c:TONE.brass,k:P.steel});b.box(DX+.42,1.03,.105,.24,.24,.05,TONE.dark,P.iron);drops(b,[DX,.62,.342],.58,.60,170,.0032);S.add(b.mesh());label(S,[DX,.72,.3445],.26,.062,'BRAKE')}
const arm=lever(S,[DX,.99,.16],COL.red),dial=gauge(S,[DX+.42,1.03,.133],.092);
// ---- the person
const man=dress(actor({c:[.021,.096,.139],i:0,hair:0}),{vest:true,cap:[.02,.036,.055],gloves:true,radio:true});man.g.position.set(DX+.19,0,-.27);man.g.rotation.y=-.04;S.add(man.g);const left=hold(man,'l',arm.grip);
const sparks=streaks(230,[13,4.2,.5]);S.add(sparks);
// ---- the turning, added up once so that it ends where it began
const force=T=>ss(T,bite-.12,bite+.10)*(1-ss(T,go-.10,go+.25)),speed=T=>9.5*(1-.86*ss(T,bite,slow+.3)*(1-ss(T,go,END-.05)));const TB=[0];for(let i=1;i<=1200;i++)TB.push(TB[i-1]+speed((i-.5)*END/1200)*END/1200);const fix=Math.round(TB[1200]/1.0472)*1.0472/TB[1200],turn=T=>{const x=T/END*1200,i=Math.min(1199,Math.floor(x));return-mix(TB[i],TB[i+1],x-i)*fix};
// ---- the camera: a point about every second, most of them tied to a word
const cam=path([
 {at:0,p:[-.18,1.42,1.30],l:[-.86,1.08,.08],fov:52},
 {at:when('s1','wheel'),p:[-1.52,.78,1.02],l:[-.92,1.02,.10],fov:50},
 {at:when('s1','red')-.10,p:[.02,1.30,1.10],l:[.62,1.17,.14],fov:50},
 {at:when('s1','lever')+.10,p:[.40,1.36,.86],l:[DX,1.15,.18],fov:46},
 {at:when('s1','person'),p:[.46,1.60,.84],l:[.89,1.49,-.20],fov:50},
 {at:when('s1','stop'),p:[.98,1.70,.66],l:[.88,1.55,-.20],fov:46},
 {at:pull+.12,p:[.52,1.46,.92],l:[.76,1.28,.02],fov:52},
 {at:pull+.85,p:[.36,1.30,1.16],l:[.10,1.12,.06],fov:54},
 {at:bite,p:[-.06,1.12,.88],l:[-.33,1.04,.06],fov:47},
 {at:when('s2','sparks')+.25,p:[-.02,.86,.62],l:[-.36,.99,.06],fov:45},
 {at:when('s2','wheel')+.1,p:[-.52,.62,1.10],l:[-.72,1.00,.05],fov:52},
 {at:slow,p:[-1.32,1.50,1.16],l:[-.84,1.06,.06],fov:50},
 {at:go,p:[.36,1.70,1.06],l:[.78,1.36,-.02],fov:50},
 {at:when('s2','starts'),p:[.62,1.62,1.52],l:[.10,1.22,0],fov:52}],{hits:[[bite,.7]]});
export const cuts=[],fast=t=>cam.fast((T0+t)%END);
export function shot(t){const T=(T0+t)%END,c=cam(T),f=force(T),k=ss(T,pull-.85,pull-.18)*(1-ss(T,go,go+.45)),w=turn(T),v=speed(T);mood(.10,1,{exp:.60,hz:60,hzc:[.03,.045,.065],shine:1.25});
 wheel.rotation.z=w;shoe.position.x=WX+.016*(1-f);arm.rotation.x=mix(.46,-.36,ss(T,pull-.06,bite)*(1-ss(T,go,go+.3)));dial.set(.12+.66*f+.02*Math.sin(T*31)*f);
 const q=calm(0,T),e={o:.12+.22*f,t:.5*f,w:.25+.35*k,b:.25+.60*f,bl:q.e.bl,lk:[-.22*k*(1-ss(T,go,go+.4)),-.10*k]};man.set({...q,rx:.05+.10*k-.06*f,tw:.10*k,sh:.7*k,cr:.04*f,head:[.10+.10*k-.05*f,-.36*ss(T,bite,bite+.4)*(1-ss(T,go,go+.4))+.06*Math.sin(T*1.9),.03*Math.sin(T*3.1)],hl:left.at(k),hr:[.24,.86,.14],e});
 hot.color.setScalar(Math.max(.002,f*(.75+.25*Math.sin(T*47))));shine.material.opacity=.95*f;fire.intensity=3.4*f*(.8+.2*Math.sin(T*39));
 sparks.set(i=>{const n=.34+.2*H(i,3),u=((T/n+H(i,1))%1),a=T-u*n,p=force(a)*Math.min(1,speed(a)/6);if(H(i,7)>p||a<0)return null;const x=u*n,vx=-.25+.75*H(i,2),vy=-1.9-2.2*H(i,4),vz=.5*H(i,5);return[-.352+vx*x,.86+.26*(H(i,6)-.5)+vy*x-4.9*x*x,.05+.08*H(i,8)+vz*x,.0026*(1-u),vx,vy-9.8*x,vz]});
 rim(c.l,c.p,.1,1);return c}
