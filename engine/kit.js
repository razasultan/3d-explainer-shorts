// Part kit: every part is a box that knows its own size, so one shader can bevel, wear and dirty each edge. three.js only.
import * as THREE from 'three';
import {NOISE,hz} from './base.js';
// kinds: 7 ship hull, 8 container, 10 studio plastic/paint, 11 earth section; 0 painted plate, 1 riveted strap (long axis x), 2 riveted strap (long axis y), 3 concrete, 4 timber, 5 plain paint, 6 grass
export const PITCH=.17,ROW=.105,RV=.034;
export class Kit{constructor(){this.p=[];this.n=[];this.l=[];this.h=[];this.c=[];this.m=[];this.rv=[]}
 box(x,y,z,w,h,d,c,kind=0,rough=.55,metal=.0){const H=[w/2,h/2,d/2];for(let a=0;a<3;a++)for(const s of[-1,1]){const u=(a+1)%3,v=(a+2)%3,q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]];if(s<0)q.reverse();for(const [i,j] of q){const L=[0,0,0];L[a]=s*H[a];L[u]=i*H[u];L[v]=j*H[v];this.p.push(L[0]+x,L[1]+y,L[2]+z);this.l.push(...L);this.h.push(...H);const N=[0,0,0];N[a]=s;this.n.push(...N);this.c.push(...c);this.m.push(kind,rough,metal,((x*7.13+y*3.7+z*1.9)%1+1)%1)}}
  if(kind===1||kind===2){const Lg=(kind===1?w:h)/2-.06,n=Math.floor(Lg/PITCH);for(let k=-n;k<=n;k++)for(const r of[-ROW,ROW])for(const f of (this.both?[1,-1]:[1]))this.rv.push(kind===1?[x+k*PITCH,y+r,z+f*d/2,f]:[x+r,y+k*PITCH,z+f*d/2,f])}return this}
 rod(x0,y0,z0,x1,y1,z1,t,c,rough=.45){const dx=Math.abs(x1-x0),dy=Math.abs(y1-y0),dz=Math.abs(z1-z0);return this.box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,Math.max(dx,t),Math.max(dy,t),Math.max(dz,t),c,5,rough)}
 geo(){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',F(this.p,3));g.setAttribute('normal',F(this.n,3));g.setAttribute('lp',F(this.l,3));g.setAttribute('hd',F(this.h,3));g.setAttribute('color',F(this.c,3));g.setAttribute('mt',F(this.m,4));g.computeBoundingSphere();return g}}
export const U={mud:{value:-999},wl:{value:-1000},wet:{value:8.6},time:{value:0},cao:{value:0}};
const patch=(m,rivet)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{hzC:hz.col,hzD:hz.D,wl:U.wl,wet:U.wet,time:U.time,cao:U.cao,mud:U.mud});
 s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
 attribute vec3 lp,hd;attribute vec4 mt;varying vec3 vL,vH,wP,lN,sP;varying vec4 vM;varying mat3 nM;`).replace('#include <begin_vertex>',`#include <begin_vertex>
 ${rivet?'vL=position;vH=vec3(1.);vM=vec4(9.,.42,0.,0.);':'vL=lp;vH=hd;vM=mt;'}lN=normal;nM=normalMatrix;`).replace('#include <project_vertex>',`#include <project_vertex>
 vec4 wq=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wq=instanceMatrix*wq;
 #endif
 sP=wq.xyz;wP=(modelMatrix*wq).xyz;`);
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vL,vH,wP,lN,sP;varying vec4 vM;varying mat3 nM;uniform vec3 hzC;uniform float hzD,wl,wet,time,cao,mud;${NOISE}
 float gR,gM,gH,gAO;`).replace('#include <color_fragment>',`#include <color_fragment>
 float kd=vM.x;gR=vM.y;gM=vM.z;gH=0.;gAO=1.;vec3 C=diffuseColor.rgb;vec3 e3=vH-abs(vL);
 float a1=min(e3.x,min(e3.y,e3.z)),a3=max(e3.x,max(e3.y,e3.z)),dE=e3.x+e3.y+e3.z-a1-a3;float px=max(fwidth(dE),.0004);
 vec3 q=sP+vM.w*13.;float n0=fbm(q*.35),n1=fbm(q*1.9),n2=fbm(q*9.),n3=vn(q*46.);float yy=wP.y-wl;
 float drip=fbm(vec3(q.x*3.1,q.y*.16,q.z*3.1)),drip2=fbm(vec3(q.x*11.,q.y*.45,q.z*11.));
 if(kd<2.5){ // painted steel
  C*=.72+.62*n0;C=mix(C,C*vec3(1.25,1.18,1.05)+.012,smoothstep(.5,.75,n1)*.6);
  float ru=smoothstep(.56,.74,n1*.55+drip*.55+n2*.12-.02);vec3 rc=mix(vec3(.105,.045,.024),vec3(.27,.115,.048),n2);
  if(kd>.5){vec2 g=kd<1.5?vL.xy:vL.yx;vec2 c=vec2(mod(g.x+${(PITCH/2).toFixed(4)},${PITCH})-${(PITCH/2).toFixed(4)},abs(g.y)-${ROW});float d=length(c);float ring=smoothstep(.034,.040,d)*smoothstep(.075,.040,d);gAO*=1.-.62*ring*step(.5,abs(lN.z));ru=max(ru,smoothstep(.09,.03,d)*smoothstep(.42,.62,n2+.25*n1)*.75);}
  float chip=smoothstep(.63,.68,n2*.7+n1*.45)*smoothstep(.40,.55,n0);C=mix(C,rc,clamp(max(ru*.85,chip),0.,1.));gR=mix(gR,.88,max(ru,chip)*.8);gH-=chip*.0012;
  float sc=0.;for(int i=0;i<3;i++){float f=float(i);vec2 s2=vec2(sP.x+sP.z,sP.y)*mat2(cos(.5+f*1.3),-sin(.5+f*1.3),sin(.5+f*1.3),cos(.5+f*1.3))*vec2(1.1,17.+f*6.);vec2 id=floor(s2);float r=h31(vec3(id,f+vM.w));sc=max(sc,step(.955,r)*smoothstep(.10,.03,abs(fract(s2.y)-.5))*smoothstep(0.,.1,fract(s2.x))*smoothstep(.55,.2,fract(s2.x)));}
  C=mix(C,vec3(.40,.38,.35),sc*.55);
  float w=max(.011+.022*smoothstep(.35,.7,n1)+.010*n2,min(px*1.3,.09));float wear=smoothstep(w,w*.45,dE)*smoothstep(.16,.42,n1+.35*n2);float under=smoothstep(w*3.6,w*1.2,dE)*(1.-wear);
  C*=1.-.50*under;C=mix(C,mix(vec3(.50,.455,.40),vec3(.62,.60,.57),n2),wear*.90);gR=mix(gR,.36,wear);gM=mix(gM,.55,wear);
  gH+=(n1-.5)*.010+(n0-.5)*.05+n3*.0004;}
 else if(kd<3.5){ // concrete
  vec2 sf=abs(lN.x)>.5?vL.zy:abs(lN.y)>.5?vL.xz:vL.xy;C*=.70+.60*n0;C*=.86+.28*n2;float bd=abs(lN.y)>.5?0.:1.;float by=mod(sP.y,.62);float jn=smoothstep(.022,.006,min(by,.62-by))*bd;float pj=smoothstep(.05,.02,abs(mod(sP.z+sP.x*.0+3.,9.)-4.5))*bd;
  gH-=jn*.012+pj*.03;C*=1.-.38*jn-.5*pj;C*=mix(1.,.45,smoothstep(.46,.72,drip)*bd);C=mix(C,vec3(.60,.57,.50),smoothstep(.60,.74,drip2)*.35*bd);float pit=smoothstep(.70,.78,fbm(q*5.5));gH-=pit*.012;C*=1.-.4*pit;
  float w=.05+.10*n1;float ch=smoothstep(w,w*.5,dE);C=mix(C,vec3(.52,.49,.43),ch*.5);C*=1.-.35*smoothstep(w*3.,w,dE)*(1.-ch);gH+=(n1-.5)*.03+(n2-.5)*.012;}
 else if(kd<4.5){vec3 g=vec3(vL.x*.8,vL.y*14.,vL.z*14.);float gr=fbm(g+vM.w*31.);C*=.45+1.1*gr;C*=1.-.6*smoothstep(.58,.70,fbm(g*vec3(.6,.5,.5)+3.));gH+=gr*.012;float w=.03+.03*n1;C*=.55+.75*n1;C=mix(C,vec3(.17,.155,.13),smoothstep(.45,.7,n0+.25*gr)*.55);float ck=smoothstep(.60,.66,fbm(vec3(sP.x*.55,sP.y*24.,sP.z*24.)));C*=1.-.75*ck;gH-=ck*.02;C=mix(C,vec3(.22,.18,.13),smoothstep(w,w*.4,dE)*.55*n2*1.6);C*=1.-.75*smoothstep(.045,.03,length(vec2(mod(vL.x+1.1,2.2)-1.1,vL.y)))*step(.5,abs(lN.z));}
 else if(kd<5.5){C*=.78+.4*n1;C=mix(C,vec3(.20,.08,.03),smoothstep(.62,.72,n2*.6+n1*.5)*.8);}
 else if(kd<6.5){C=mix(vec3(.050,.095,.018),vec3(.13,.17,.045),fbm(wP*.09))*(.5+.9*fbm(wP*1.7));gH+=fbm(wP*2.)*.15;C=mix(vec3(.25,.165,.095)*(.6+.8*n1),C,smoothstep(mud-.5,mud+.5,wP.y+n1*.6));C=mix(vec3(.17,.105,.060)*(.5+.9*n1),C,smoothstep(.30,.62,lN.y));}
 else if(kd<7.5){ // ship hull: welded plates, boot top, streaks
  float hy=sP.y;float sy=min(mod(hy+.4,2.55),2.55-mod(hy+.4,2.55)),sx=min(mod(sP.z,8.6),8.6-mod(sP.z,8.6));float lw=max(.028,length(vec2(dFdx(sP.z),dFdy(sP.z)))*.9);float sm=max(smoothstep(lw,lw*.3,sy),smoothstep(lw,lw*.3,sx));
  float bt=smoothstep(1.55,1.45,hy);C=mix(C,vec3(.27,.045,.030),bt);C=mix(C,vec3(.60,.59,.55),smoothstep(1.45,1.5,hy)*smoothstep(1.86,1.80,hy));C*=.80+.36*n0+.10*n2;C*=1.-.30*sm;gH-=sm*.006;
  float dent=fbm(vec3(sP.z*.42,hy*.42,vL.x));gH+=(dent-.5)*.05;float rs=smoothstep(.66,.86,fbm(vec3(sP.z*1.3,hy*.07,3.))*.75+n1*.35);C=mix(C,vec3(.20,.080,.032),rs*.62);C=mix(C,vec3(.34,.33,.30),smoothstep(.62,.80,drip2)*.22);C=mix(C,vec3(.06,.075,.03),smoothstep(.9,.0,hy)*.55);gR=mix(.46,.85,rs);}
 else if(kd<8.5){ // container: ribs, frame, rust, lashing gear
  vec3 a=abs(lN);float w=a.z>.5?vL.x:vL.z;float inF=smoothstep(.12,.16,a.z>.5?min(e3.x,e3.y):a.x>.5?min(e3.z,e3.y):min(e3.x,e3.z));float fade=exp(-length(wP-cameraPosition)*.004);float rb=sin((a.y>.5?vL.x:w)*22.4);gH+=inF*.035*smoothstep(-.5,.5,rb)*fade;C*=1.-inF*.26*smoothstep(.1,-.9,rb)*mix(.35,1.,fade);C*=.74+.5*n0;float ru=smoothstep(.60,.72,n1*.7+drip*.4);C=mix(C,vec3(.19,.075,.032),ru*.7);C*=mix(.72,1.,inF);C=mix(C,C*1.5+.03,smoothstep(.05,.015,dE)*.5);gR=.55;}
 else if(kd>9.5&&kd<10.5){C*=.90+.2*n1;gH+=n3*.0003;float w=max(.02,px*1.4);C=mix(C,C*1.35+.05,smoothstep(w,w*.4,dE)*.6);}
 else if(kd>10.5){ // earth section
  float y=sP.y+3.*fbm(vec3(sP.xz*.05,1.));float ly=fbm(vec3(y*.42,sP.x*.02,7.));vec3 A=mix(vec3(.20,.105,.052),vec3(.36,.235,.135),ly);A=mix(A,vec3(.15,.115,.095),smoothstep(.55,.62,fbm(vec3(sP.x*.03,y*.23,2.))));float st=smoothstep(.60,.66,fbm(q*vec3(.55,.8,.55)+4.));A=mix(A,vec3(.27,.235,.19)*(.6+.8*n2),st*.7);C=A*(.7+.6*n1)*.58;gH+=(n1-.5)*.22+st*.10;gR=.95;}
 else {float up=smoothstep(.15,.85,vL.z);C*=.7+.5*n0;C=mix(C*.42,C,up);C=mix(C,vec3(.24,.095,.035),smoothstep(.44,.62,n1)*.7);C=mix(C,vec3(.50,.46,.41),smoothstep(.80,1.,vL.z)*smoothstep(.35,.55,n1)*.75);gAO*=mix(.55,1.,up);}
 // waterline: dark wet band, algae, bright tide line
 if(kd<4.6||(kd>8.6&&kd<9.5)){float jag=(drip-.5)*2.2+(n1-.5)*.9;float wt=smoothstep(wet+.35+jag,wet-.5+jag,yy);C*=mix(1.,.50,wt);gR=mix(gR,.24+.25*n2,wt*.85);float al=smoothstep(2.6+jag*1.5,.25,yy);C=mix(C,mix(vec3(.030,.052,.014),vec3(.085,.115,.030),n2),al*.80*(kd>8.6?.6:1.));C=mix(C,vec3(.42,.38,.30),smoothstep(.16,.0,abs(yy-wet-.45-jag*.9))*.38*step(.35,n2));C*=mix(.45,1.,smoothstep(-.02,.22,yy+n2*.12));}
 diffuseColor.rgb=C;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(gR+(vn(sP*21.)-.5)*.16,.08,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;')
 .replace('#include <normal_fragment_maps>',`if(kd<5.6||(kd>7.5&&kd<8.5)||(kd>9.5&&kd<10.5)){float bv=min(kd>2.5&&kd<3.5?.07:.016,.35*min(vH.x,min(vH.y,vH.z)));bv=max(bv,px*.8);vec3 k=smoothstep(vec3(bv),vec3(0.),e3)*sign(vL);vec3 bn=normalize(lN+k*(1.-abs(lN))*.95);normal=normalize(nM*bn);}
 normal=bumpN(normal,-vViewPosition,gH);`)
 .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 float ch=abs(wP.x)<17.3?mix(.30,1.,smoothstep(-3.,17.,wP.y)):1.;ch=mix(1.,ch,cao);reflectedLight.indirectDiffuse*=ch*gAO;reflectedLight.indirectSpecular*=ch*gAO;reflectedLight.directDiffuse*=mix(1.,gAO,.7);reflectedLight.directSpecular*=gAO;`)
 .replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,hzC,1.-exp(-length(wP-cameraPosition)/hzD));')};return m};
export const partMat=()=>patch(new THREE.MeshStandardMaterial({vertexColors:true}),false);
export const rivetMat=c=>patch(new THREE.MeshStandardMaterial({color:c}),true);
export function rivets(list,mat){const g=new THREE.SphereGeometry(1,9,4,0,6.2832,0,1.5708);g.rotateX(Math.PI/2);g.scale(1,1,.72);const im=new THREE.InstancedMesh(g,mat,list.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),q2=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI),s=new THREE.Vector3(RV,RV,RV);list.forEach((r,i)=>{M.compose(new THREE.Vector3(r[0],r[1],r[2]-.001*r[3]),r[3]<0?q2:q,s);im.setMatrixAt(i,M)});im.frustumCulled=false;im.receiveShadow=true;im.castShadow=true;return im}
// ---- one gate leaf: x 0 (hinge) .. LW (meeting post), y Y0..Y1, downstream face at z=0
export const LW=19.8,Y0=-9,Y1=13.4,TH=2.13;
export function leaf(mat,rmat){const k=new Kit();k.both=true;const P=[.085,.108,.112],S=[.070,.090,.094],YL=[.62,.36,.03];
 k.box(LW/2,(Y0+Y1)/2,-TH/2,LW-.1,Y1-Y0,TH-.14,[.03,.035,.035],0,.7);
 const nx=6,ny=8,cw=(LW-1.1)/nx,ch=(Y1-Y0)/ny;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const lap=(i+j)%2?.026:0,f=.86+.28*(((i*37+j*61)%17)/17);k.box(.55+cw*(i+.5),Y0+ch*(j+.5),-TH/2,cw-.02,ch-.02,TH-.05+lap,P.map(c=>c*f),0,.5)}
 for(let j=0;j<=ny;j++)k.box(LW/2,Y0+ch*j+(j==0?.2:j==ny?-.2:0),-TH/2,LW-.95,.36,TH+.05,S,1,.5);
 for(let i=1;i<nx;i++)for(let j=0;j<ny;j++)k.box(.55+cw*i,Y0+ch*(j+.5),-TH/2,.34,ch-.38,TH+.045,S,2,.5);
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)k.box(.55+cw*(i+.5),Y0+ch*(j+.5),-TH/2,.13,ch-.40,TH+.10,S,0,.5); // stiffener ribs
 // hinge and meeting posts
 k.box(.28,(Y0+Y1)/2,-TH/2,.5,Y1-Y0,TH+.20,S,0,.5);k.box(LW-.30,(Y0+Y1)/2,-TH/2,.56,Y1-Y0,TH+.20,S,0,.5);for(let j=0;j<ny;j++)k.box(LW-.30,Y0+ch*(j+.5),-TH/2,.42,ch-.5,TH+.26,P,2,.5);k.box(LW-.015,(Y0+Y1)/2,-TH/2,.09,Y1-Y0,.62,[.40,.38,.34],0,.28,.7);
 // timber fenders near the water, on steel brackets
 for(const y of[1.05,2.35,3.65]){for(let i=0;i<4;i++)k.box(1.0+4.55*(i+.5),y,.27,4.5,.42,.34,[.098,.078,.056],4,.9);for(let i=0;i<9;i++)k.box(1.3+2.2*i,y,.09,.26,.62,.14,S,0,.5)}
 // ladder
 for(const x of[15.05,15.55])k.rod(x,Y0,.22,x,Y1+1,.22,.055,YL);for(let y=Y0+.2;y<Y1;y+=.32)k.rod(15.05,y,.22,15.55,y,.22,.035,YL);for(let y=Y0+1;y<Y1;y+=2.6)for(const x of[15.05,15.55])k.box(x,y,.12,.07,.09,.22,YL,5);
 // inspection covers with bolts
 for(const [x,y] of[[5.6,8.95],[12.0,8.95],[5.6,6.1]]){k.box(x,y,.045,.78,.95,.07,S,0,.45);k.box(x,y,.09,.56,.72,.05,P,0,.45);for(let a=0;a<14;a++){const t=a/14*6.283;k.rv.push([x+Math.sign(Math.cos(t))*Math.min(.33,Math.abs(Math.cos(t))*.46),y+Math.sign(Math.sin(t))*Math.min(.42,Math.abs(Math.sin(t))*.58),.08,1])}}
 // walkway and rails
 k.box(LW/2,Y1+.10,-TH/2+.1,LW,.16,TH+.7,[.24,.25,.25],0,.6);k.box(LW/2,Y1+.24,.40,LW,.14,.05,YL,5);
 for(const z of[.38,-TH-.15]){for(let x=.2;x<LW;x+=1.76)k.rod(x,Y1+.15,z,x,Y1+1.25,z,.055,YL);for(const h of[.62,1.22])k.rod(.1,Y1+h,z,LW-.1,Y1+h,z,.05,YL)}
 const g=new THREE.Group(),m=new THREE.Mesh(k.geo(),mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;g.add(m,rivets(k.rv,rmat));
 return g}
// foot marks painted on the plate
export function marks(flip){const c=document.createElement('canvas');c.width=256;c.height=2048;const x=c.getContext('2d');x.fillStyle='#fff';x.font='bold 118px Arial';x.textAlign='right';for(let i=0;i<14;i++){const y=2048-90-i*146;x.fillText(String(i*3),170,y+42);x.fillRect(188,y-6,60,12)}x.globalCompositeOperation='destination-out';let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<5200;i++){x.globalAlpha=r();x.beginPath();x.arc(r()*256,r()*2048,r()*r()*9,0,7);x.fill()}
 const t=new THREE.CanvasTexture(c);t.anisotropy=8;if(flip){t.wrapS=THREE.RepeatWrapping;t.repeat.x=-1}const m=new THREE.Mesh(new THREE.PlaneGeometry(1.5,12),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.8,color:new THREE.Color(.62,.60,.54),polygonOffset:true,polygonOffsetFactor:-2}));m.position.set(17.62,6.2,.052);m.receiveShadow=true;return m}
