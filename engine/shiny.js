// The default look: darker colours, shiny surfaces, rounded edges that catch the light. three.js only.
// const b=new B(); b.box(...); b.cyl(...); S.add(b.mesh());  lamps and screens: b.mesh(glow)
import * as THREE from 'three';
import * as WD from './base.js';
import {S,V,mix,ss,rng,look,R,M} from './engine.js';
// surface kinds. Colours are dark linear values, about .01-.6
export const P={steel:1,paint:2,concrete:3,wood:4,iron:5,rubber:6,glass:7,plain:8,chrome:9,skin:20,cloth:21,hair:22,shoe:23,eye:24,vest:25};
const C=(...a)=>a;
export const COL={steel:C(.60,.61,.63),dark:C(.05,.05,.055),concrete:C(.15,.156,.168),slab:C(.235,.235,.24),yellow:C(.62,.31,.014),orange:C(.75,.17,.02),red:C(.47,.016,.010),green:C(.010,.27,.085),blue:C(.016,.075,.21),teal:C(.030,.190,.205),wood:C(.27,.118,.040),white:C(.50,.50,.49)};
export const CLOTH=[[.42,.115,.012],[.030,.085,.20],[.40,.27,.020],[.028,.115,.050],[.36,.36,.35],[.27,.022,.016]];
// ---- light panels: what every shiny part mirrors, like in a photo studio. Written for a camera at +z that looks at the hero in the middle; rim() turns them with the camera.
// one panel: at [x,y,z] in metres, width, height, colour x strength
export const PANELS=[
 {at:[.7,4.6,2.5],w:1.5,h:1.5,c:[32,20,10]},     // key: warm, small and strong, above the hero. Makes the bright spots
 {at:[-3.9,.9,5],w:.45,h:4.6,c:[11,13.5,17]},    // strip: tall and thin beside the camera. Draws the long line along pipes and edges
 {at:[-.2,2.2,-5.5],w:1.6,h:4.2,c:[8,12.5,21]},  // rim: big and cold, behind the hero. Gives the bright edge against a dark background
 {at:[4.1,-3.6,.9],w:3.4,h:.8,c:[1.2,2.1,4]},   // low: weak and cold, from below. Keeps the undersides from going black
 {at:[1.6,1.0,7.5],w:6,h:2.6,c:[1.1,1.2,1.4]}];// front: wide and weak, behind the camera. Bolts and plates that face the viewer mirror it
// own light for one scene: mat.envMap=panels([...PANELS.slice(0,2),{at,w,h,c}]). room: colour below and above, where no panel is
export const panels=(L=PANELS,room=[[.020,.026,.040],[.040,.056,.090]])=>{const s=new THREE.Scene(),a=(g,m)=>{const o=new THREE.Mesh(g,m);s.add(o);return o};a(new THREE.SphereGeometry(60,32,24),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{lo:{value:V(...room[0])},hi:{value:V(...room[1])}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 d;uniform vec3 lo,hi;void main(){gl_FragColor=vec4(mix(lo,hi,clamp(normalize(d).y*.5+.5,0.,1.)),1.);}'}));for(const q of L){const o=a(new THREE.PlaneGeometry(q.w,q.h),new THREE.MeshBasicMaterial({color:new THREE.Color(...q.c),side:THREE.DoubleSide,toneMapped:false}));o.position.set(...q.at);o.lookAt(0,-.2,0)}
 const g=new THREE.PMREMGenerator(R),t=g.fromScene(s,.004,.1,100).texture;s.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});return t};
export const ENV=panels();
const NT=(()=>{const n=256,r=rng(4242),a=new Float32Array(n*n);for(let i=0;i<n*n;i++)a[i]=r();const d=new Uint16Array(n*n*4),h=THREE.DataUtils.toHalfFloat;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,j=((y+239)%n)*n+(x+37)%n;d[i*4]=h(a[i]);d[i*4+1]=h(a[j]);d[i*4+3]=h(1)}const t=new THREE.DataTexture(d,n,n,THREE.RGBAFormat,THREE.HalfFloatType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return{value:t}})();
const NOISE=`uniform sampler2D nt;
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 u=mod(i.xy+vec2(37.,239.)*i.z,256.)+f.xy;vec2 g=textureLod(nt,(u+.5)/256.,0.).xy;return mix(g.x,g.y,f.z);}
float fbm(vec3 p){return .5*vn(p)+.25*vn(p*2.03+7.1)+.125*vn(p*4.12+21.5)+.0625*vn(p*8.37+50.7)+.03125*vn(p*16.98+110.);}
vec3 bumpN(vec3 N,vec3 vp,float H){vec3 sx=dFdx(vp),sy=dFdy(vp);vec3 r1=cross(sy,N),r2=cross(N,sx);float det=dot(sx,r1);vec3 g=sign(det)*(dFdx(H)*r1+dFdy(H)*r2);return normalize(abs(det)*N-g);}
`;
const FR=`float kd=vK;gR=.5;gM=0.;gH=0.;gC=0.;vec3 D=diffuseColor.rgb,C=D;vec3 A=abs(normalize(vON));vec2 uv=A.y>.62?vP.xz:(A.x>A.z?vP.zy:vP.xy);float fw=max(length(dFdx(uv)),length(dFdy(uv)));float n1=fbm(vP*1.9),n2=fbm(vP*9.);
if(kd<1.5){float br=mix(fbm(vec3(uv.x*70.,uv.y*1.1,1.)),.5,smoothstep(.0015,.010,fw));C=D*(.95+.06*br);gR=.23+.05*br+.06*n1;gM=.88;gH=(br-.5)*.0004;}
else if(kd<2.5){C=D*(.90+.10*n1);gR=.32+.10*n2;gC=1.;gH=(n2-.5)*.0009;}
else if(kd<3.5){float f3=mix(fbm(vP*24.),.5,smoothstep(.006,.03,fw)),f4=mix(fbm(vP*75.),.5,smoothstep(.002,.010,fw));C=D*(.76+.34*n1)*(.86+.28*f3);gR=.40+.26*n2;gH=(f3-.5)*.0040+(f4-.5)*.0014+(n2-.5)*.004;}
else if(kd<4.5){float id=floor(vP.y/.36),f=fract(vP.y/.36);float gr=fbm(vec3(uv.x*1.4+id*7.,uv.y*22.,id)),g2=mix(fbm(vec3(uv.x*4.,uv.y*70.,id)),.5,smoothstep(.002,.012,fw));float fd=smoothstep(.10,.02,fw)*step(A.y,.6);C=D*(.50+.72*gr+.22*g2);float gp=smoothstep(.022,.010,min(f,1.-f))*fd;C*=1.-.65*gp;gR=.30+.16*gr;gC=.6*(1.-gp);gH=(gr-.5)*.0022-gp*.006;}
else if(kd<5.5){C=D*(.82+.30*n1);gR=.26+.16*n2;gM=.72;gH=(n2-.5)*.0016;}
else if(kd<6.5){C=D*(.92+.12*n1);gR=.34;}
else if(kd<7.5){C=D*.8;gR=.05;}
else if(kd<8.5){C=D*(.80+.32*n1);gR=.55;gH=(n2-.5)*.002;}
else if(kd<9.5){C=D;gR=.11+.05*n2;gM=1.;}
else if(kd<20.5){C=D*(.94+.10*n2);gR=.44;gH=(fbm(vP*70.)-.5)*.0010;}
else if(kd<21.5){float fo=fbm(vP*vec3(13.,6.5,13.)),wv=fbm(vP*170.);C=D*(.74+.40*fo)*(.90+.20*wv);gR=.80;gH=(fo-.5)*.030+(wv-.5)*.0010;}
else if(kd<22.5){float st=fbm(vec3(vP.x*120.,vP.y*14.,vP.z*120.));C=D*(.55+.95*st);gR=.52;gH=(st-.5)*.005;}
else if(kd<23.5)gR=.20;else if(kd<24.5)gR=.07;
else{float fo=fbm(vP*vec3(13.,6.5,13.)),u=abs(vP.x),bd=min(abs(u-.108),abs(vP.y-.075));C=D*(.80+.36*fo);gR=.78;gH=(fo-.5)*.024;if(bd<.034)C=vec3(.92,.70,.06)*(.90+.2*n2);if(bd<.015){C=vec3(.62,.67,.64);gR=.30;}if(abs(bd-.030)<.0016)C*=.55;}
// wear: specks and pits, rust on iron, chips in the paint. Fades out with distance
if(wr>.0&&(kd<2.5||(kd>4.5&&kd<5.5))){float nr=1.-smoothstep(.0012,.016,fw),sp=mix(.5,vn(vP*470.),nr),pt=mix(.5,vn(vP*107.),1.-smoothstep(.006,.05,fw)),st=fbm(vP*vec3(17.,2.9,17.)+3.);C*=mix(1.,.86+.22*st+.12*sp,wr);if(kd>4.5){float ru=smoothstep(.56,.74,.50*st+.29*pt+.21*sp);C=mix(C,vec3(.19,.064,.019),ru*.80*wr);gM*=1.-.6*ru*wr;gR+=.14*pt*wr;gH+=wr*(.00034*(sp-.5)*nr+.0010*(pt-.5)*nr);}else{float ch=smoothstep(.70,.86,.67*pt+.33*sp)*nr;gR+=.05*pt*wr;gC*=1.-ch*wr;C=mix(C,kd<1.5?C*.72:vec3(.36,.34,.30),ch*.45*wr);gH+=wr*.00008*(sp-.5)*nr;}}
gH*=1./(1.+fw*10.);diffuseColor.rgb=C;`;
// 0 = new from the factory, 1 = used for years. mood(d,power,{wear:.3}) changes it for a scene
export const WEAR={value:.7};
export const mat=(()=>{const m=new THREE.MeshPhysicalMaterial({vertexColors:true,side:THREE.DoubleSide,shadowSide:THREE.DoubleSide,envMap:ENV,clearcoat:1,clearcoatRoughness:.06});m.envMapIntensity=.5;m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nt:NT,hzC:WD.hz.col,hzD:WD.hz.D,wr:WEAR});
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float kd;varying float vK;varying vec3 vP,vON,vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kd;vP=position;vON=normal;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvW=(modelMatrix*wq).xyz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vK;varying vec3 vP,vON,vW;uniform vec3 hzC;uniform float hzD,wr;float gR,gM,gH,gC;'+NOISE).replace('#include <color_fragment>','#include <color_fragment>\n{'+FR+'}').replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gM;').replace('#include <normal_fragment_maps>','normal=bumpN(normal,-vViewPosition,gH);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat=gC;')// clear coat on paint and wood only
 // floors and table tops get little from the panels, or they mirror the cold one behind the hero and turn pale blue
 .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n{float upw=smoothstep(.80,.97,inverseTransformDirection(normal,viewMatrix).y),q=mix(1.,mix(.10,.45,metalnessFactor),upw);radiance*=q;clearcoatRadiance*=q;iblIrradiance*=mix(1.,.18,upw);}').replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.rgb=mix(gl_FragColor.rgb,hzC,1.-exp(-length(vW-cameraPosition)/hzD));')};m.customProgramCacheKey=()=>'shiny4';return m})();
export const glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});// lamps, screens. Colours 2-9
// ---- parts builder: everything that moves together goes into one B
const m4=()=>new THREE.Matrix4(),rot=(x,y,z,rx,ry,rz)=>m4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')),V(1,1,1));
export class B{constructor(){this.p=[];this.n=[];this.c=[];this.k=[]}
 geo(g,c,k=P.plain,M4){g=g.index?g.toNonIndexed():g;if(M4)g.applyMatrix4(M4);const p=g.attributes.position.array,n=g.attributes.normal.array;for(let i=0;i<p.length;i++){this.p.push(p[i]);this.n.push(n[i])}for(let i=0;i<p.length/3;i++){this.c.push(c[0],c[1],c[2]);this.k.push(k)}return this}
 // box with rounded edges: centre, size, colour, kind, turn
 box(x,y,z,w,h,d,c,k=P.plain,ry=0,rx=0,rz=0){const m=Math.min(w,h,d),q=m<.010?0:Math.min(.014,m*.30);let g;if(!q)g=new THREE.BoxGeometry(w,h,d);else{const s=new THREE.Shape(),X=w/2-q,Y=h/2-q;s.moveTo(-X,-Y);s.lineTo(X,-Y);s.lineTo(X,Y);s.lineTo(-X,Y);s.closePath();g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*q),bevelEnabled:true,bevelSize:q,bevelThickness:q,bevelSegments:3});g.translate(0,0,-(d-2*q)/2)}return this.geo(g,c,k,rot(x,y,z,rx,ry,rz))}
 cyl(x,y,z,r0,r1,h,c,k=P.steel,n=28,rx=0,ry=0,rz=0){return this.geo(new THREE.CylinderGeometry(r1,r0,h,n),c,k,rot(x,y,z,rx,ry,rz))}
 ball(x,y,z,r,c,k=P.paint,s=[1,1,1],d=4){return this.geo(new THREE.IcosahedronGeometry(r,d),c,k,m4().makeScale(...s).setPosition(x,y,z))}
 bar(a,b,t,c,k=P.steel){const d=b.clone().sub(a),L=d.length();return this.geo(new THREE.CylinderGeometry(t/2,t/2,L,16),c,k,m4().compose(a.clone().lerp(b,.5),new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.divideScalar(L)),V(1,1,1)))}
 mesh(m=mat){const g=new THREE.BufferGeometry(),F=(a,n)=>new THREE.Float32BufferAttribute(a,n);g.setAttribute('position',F(this.p,3));g.setAttribute('normal',F(this.n,3));g.setAttribute('color',F(this.c,3));g.setAttribute('kd',F(this.k,1));const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=m!==glow;o.frustumCulled=false;return o}}
// point lamp without a shadow, for rooms and faces
export const lamp=(p,c=[1,.84,.62],I=9,d=8,k=1.6)=>{const l=new THREE.PointLight(new THREE.Color(...c),I,d,k);l.position.copy(p);S.add(l);return l};
// ---- day (1), dusk (.5), night (0), and power (1 = lamps on). Call it inside shot(t). It sets sky, sun and mirror strength. o.shine: 1 normal, 2-3 for close-ups of metal and paint
const v3=(a,b,k)=>a.map((x,i)=>mix(x,b[i],k)),v33=(L,d)=>d>.5?v3(L[1],L[0],(d-.5)*2):v3(L[2],L[1],d*2),SK={top:{value:V()},mid:{value:V()},hor:{value:V()},cd:{value:V()}};let dome=null;
export function mood(d=1,power=1,o={}){const m=(a,b,c)=>d>.5?mix(b,a,(d-.5)*2):mix(c,b,d*2);
 if(!dome){dome=new THREE.Mesh(new THREE.SphereGeometry(5000,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:SK,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',fragmentShader:'varying vec3 d;uniform vec3 top,mid,hor,cd;'+WD.NOISE+'void main(){vec3 e=normalize(d);float y=max(e.y,0.);vec3 c=mix(hor,mid,smoothstep(.0,.20,y));c=mix(c,top,smoothstep(.15,.75,y));vec2 q=e.xz/(y+.14);float n=fbm(vec3(q*1.1,3.)),n2=fbm(vec3(q*3.3,9.));float k=smoothstep(.50,.72,n*.75+n2*.30)*smoothstep(.03,.16,y);c=mix(c,cd*(.65+.6*n2),k*.75);c*=mix(1.,.42,smoothstep(.0,.38,-e.y));gl_FragColor=vec4(c,1.);}'}));dome.frustumCulled=false;dome.renderOrder=-9;S.add(dome)}
 look({dir:[m(.50,.72,-.45),m(.62,.26,.62),m(.80,.62,.70)],cl:0,cao:0,wl:-1000,hz:m(1500,900,600),hzc:v33([[1.35,1.60,1.75],[.95,.52,.36],[.030,.040,.062]],d),hemi:m(.86,.52,.22),sun:m(18,9.5,1.9),sunc:v33([[1,.86,.66],[1,.55,.28],[.60,.74,1]],d),env:m(.24,.17,.05),exp:m(.345,.440,.585),...o});
 SK.top.value.set(...v33([[.085,.27,.78],[.060,.10,.32],[.005,.009,.024]],d));SK.mid.value.set(...v33([[.40,.80,1.30],[.50,.31,.42],[.014,.022,.046]],d));SK.hor.value.set(...v33([[1.45,1.70,1.85],[1.75,.72,.34],[.050,.060,.088]],d));SK.cd.value.set(...v33([[2.4,2.4,2.35],[1.35,.62,.46],[.030,.036,.055]],d));
 WEAR.value=o.wear??.7;mat.envMapIntensity=m(.62,.54,.46)*mix(.62,1,power)*(o.shine??1);M.mirY=null}
// turns the light panels with the camera, and moves a cool and a soft lamp along, so that the hero keeps an edge of light at night: call rim(c.l,c.p,d) in shot(t)
let L1=null,L2=null;export const rim=(l,p,d=0,power=1)=>{mat.envMapRotation.y=Math.atan2(p.x-l.x,p.z-l.z);if(!L1){L1=lamp(V(),[.62,.78,1],0,16,1.4);L2=lamp(V(),[.38,.62,1],0,14,1.5)}const D=Math.min(1.6,Math.max(1,l.distanceTo(p)/7));L1.position.copy(l).lerp(p,.45).add(V(1.2,1,0));L1.intensity=(1-d)*(power<.5?4:7)*D;L2.position.copy(l).add(V(-2.1,2.2,1.5));L2.intensity=(1-d*.75)*6.5*D};
// sparks: thin streaks along their flight. at(i)->[x,y,z,radius,vx,vy,vz] or null; take the speed relative to what the camera follows
export const streaks=(n,c=[9,4.6,1.2])=>{const o=new THREE.InstancedMesh(new THREE.CapsuleGeometry(1,2,3,6),new THREE.MeshBasicMaterial({color:new THREE.Color(...c),toneMapped:false}),n),m=m4(),q=new THREE.Quaternion(),a=V(),b=V(),u=V(0,1,0);o.frustumCulled=false;o.set=at=>{for(let i=0;i<n;i++){const s=at(i);if(!s||s[3]<1e-4)m.makeScale(1e-6,1e-6,1e-6);else{b.set(s[4],s[5],s[6]);const L=b.length();m.compose(a.set(s[0],s[1],s[2]),q.setFromUnitVectors(u,b.divideScalar(L||1)),V(s[3],Math.max(s[3],L*.0065),s[3]))}o.setMatrixAt(i,m)}o.instanceMatrix.needsUpdate=true};return o};
// repeatable random number 0-1 for particle i, property k
export const H=(i,k=0)=>{const s=Math.sin((i*1.37+k*17.31)*127.1+11.7)*43758.5453;return s-Math.floor(s)};
