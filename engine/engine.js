// Renderer (three.js only): every film frame = n sub-frames with jittered time, lens, sun and pixel; contact shadows; mirror water.
import * as THREE from 'three';
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js';
import * as WD from './base.js';
import {U as KU} from './kit.js';
export const Q=new URLSearchParams(location.search),SS=+(Q.get('ss')||1),W=Math.round(1080*SS/2)*2,H=Math.round(1920*SS/2)*2,FPS=30,info=document.getElementById('i');
// defaults for look(): waterline height for wet/algae weathering (wl) and canal-wall darkness (cao). A set at a waterline can change them.
export const DEF={cao:0,wl:-1000};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z),mix=(a,b,k)=>a+(b-a)*k,cl=x=>Math.min(1,Math.max(0,x)),ss=(x,a,b)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},out=(x,p=3)=>1-Math.pow(1-cl(x),p),inn=(x,p=3)=>Math.pow(cl(x),p),mv=(a,b,k)=>a.clone().lerp(b,k),rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// keyframes: kf(t,[[t0,v0],[t1,v1,'o'|'i'|'s'|'l'],...]) - easing belongs to the arriving key
export const kf=(t,A)=>{if(t<=A[0][0])return A[0][1];for(let i=1;i<A.length;i++)if(t<A[i][0]){let u=(t-A[i-1][0])/(A[i][0]-A[i-1][0]);const e=A[i][2]||'s';u=e=='o'?out(u,3):e=='O'?out(u,4.5):e=='i'?inn(u,2.6):e=='l'?u:u*u*(3-2*u);return mix(A[i-1][1],A[i][1],u)}return A[A.length-1][1]};
export const R=new THREE.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});R.setPixelRatio(1);R.setSize(W,H,false);document.body.appendChild(R.domElement);
R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;R.autoClear=false;
const HF=THREE.HalfFloatType,rtS=new THREE.WebGLRenderTarget(W,H,{type:HF});rtS.depthTexture=new THREE.DepthTexture(W,H,THREE.UnsignedIntType);
const rtM=new THREE.WebGLRenderTarget(W>>1,H>>1,{type:HF}),rtA=new THREE.WebGLRenderTarget(W,H,{type:THREE.FloatType,depthBuffer:false});R.getContext().getExtension('EXT_float_blend');
const sky=await new RGBELoader().loadAsync('/assets/sky.hdr');sky.mapping=THREE.EquirectangularReflectionMapping;sky.minFilter=THREE.LinearFilter;sky.wrapS=THREE.RepeatWrapping;
export const S=new THREE.Scene();S.environment=new THREE.PMREMGenerator(R).fromEquirectangular(sky).texture;
const s0=V(.5508,.4523,.7014).normalize(),SU=WD.skyU(sky);SU.cl.value=.55;SU.rot={value:0};SU.stu={value:0};export const skyU=SU;
const dome=new THREE.Mesh(new THREE.SphereGeometry(9000,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:SU,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}',fragmentShader:'varying vec3 d;uniform float rot,stu;'+WD.NOISE+WD.SKY+'void main(){vec3 e=normalize(d);vec3 st=mix(vec3(.030,.075,.105),vec3(.105,.235,.300),exp(-pow((e.y+.10)*2.1,2.)));if(stu>.99){gl_FragColor=vec4(st,1.);return;}float c=cos(rot),s=sin(rot);e.xz=vec2(c*e.x+s*e.z,-s*e.x+c*e.z);gl_FragColor=vec4(mix(min(skyC(e),vec3(9.)),st,stu),1.);}'}));dome.frustumCulled=false;dome.renderOrder=-10;S.add(dome);
export const sun=new THREE.DirectionalLight(new THREE.Color(1,.79,.53),27),hemi=new THREE.HemisphereLight(new THREE.Color(.55,.72,1),new THREE.Color(.42,.38,.28),1.9);S.add(sun,sun.target,hemi);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.0004;
const sunD=V(0,1,0);export const setSun=(x,z,el)=>{sunD.set(x,0,z).normalize().multiplyScalar(Math.cos(el)).setY(Math.sin(el));const az=Math.atan2(sunD.z,sunD.x)-Math.atan2(s0.z,s0.x);S.environmentRotation.set(0,-az,0);SU.rot.value=az};
const sunAt=(p,ext,jx,jy)=>{const a=V(-sunD.z,0,sunD.x).normalize(),b=V().crossVectors(sunD,a),d=sunD.clone().addScaledVector(a,jx*.011).addScaledVector(b,jy*.011).normalize();sun.target.position.copy(p);sun.position.copy(p).addScaledVector(d,ext*3);sun.target.updateMatrixWorld();sun.updateMatrixWorld();const c=sun.shadow.camera;if(c.userData.e!==ext){c.left=c.bottom=-ext;c.right=c.top=ext;c.near=.5;c.far=ext*7;c.updateProjectionMatrix();c.userData.e=ext;sun.shadow.normalBias=ext/1500}};
// looks: real = daylight lock world, studio = dark blue model stage
export const G={exp:1};
export const look=o=>{const st=o.studio?1:0;SU.stu.value=st;SU.cl.value=o.cl??.55;SU.storm.value=o.storm||0;KU.cao.value=o.cao??(st?0:DEF.cao);KU.wl.value=o.wl??(st?-1000:DEF.wl);WD.hz.D.value=o.hz??(st?1e7:2600);WD.hz.col.value.set(...(o.hzc||(o.storm?[.46,.54,.60]:[2.35,2.45,2.45])));S.environmentIntensity=o.env??(st?.34:.62);sun.intensity=o.sun??(st?22:27);sun.color.set(...(o.sunc||(st?[1,.86,.68]:[1,.79,.53])));hemi.intensity=o.hemi??(st?1.5:1.9);G.exp=o.exp??(st?.46:.40);setSun(...(o.dir||[.40,.78,.62]))};
// ---- mirror water
const wv=[];{const r=rng(17);for(let i=0;i<26;i++){const L=7.5*Math.pow(.862,i)+.09,a=r()*6.283,k=6.283/L;wv.push(new THREE.Vector4(Math.cos(a)*k,Math.sin(a)*k,.0032*L*(.5+r()),r()*6.28))}}
export const WU={mir:{value:rtM.texture},vp:{value:new THREE.Matrix4()},wv:{value:wv},t:{value:0},cam:{value:V()},lf:{value:[new THREE.Vector4(900,900,901,900),new THREE.Vector4(900,900,901,900)]},sp:{value:0},hit:{value:999},hc:{value:new THREE.Vector2()},hzC:WD.hz.col,hzD:WD.hz.D,rain:{value:0},wallx:{value:-1},shade:{value:.42},wA:{value:1},bodyA:{value:new THREE.Color(.055,.090,.050)},bodyB:{value:new THREE.Color(.105,.150,.080)},bow:{value:new THREE.Vector4(0,999,0,0)}};
export const waterMat=(mirror=true)=>new THREE.ShaderMaterial({uniforms:{...WU,...Object.fromEntries(Object.entries(SU)),useM:{value:mirror?1:0}},vertexShader:'varying vec3 p;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}',fragmentShader:`varying vec3 p;uniform sampler2D mir;uniform mat4 vp;uniform vec4 wv[26],lf[2],bow;uniform float t,sp,hit,hzD,rain,wallx,shade,useM,rot,wA;uniform vec2 hc;uniform vec3 cam,hzC,bodyA,bodyB;${WD.NOISE}${WD.SKY}
 float seg(vec2 a,vec4 l,out float u){vec2 b=l.zw-l.xy;u=clamp(dot(a-l.xy,b)/dot(b,b),0.,1.);return length(a-l.xy-b*u);}
 void main(){vec3 Vv=cam-p;float D=length(Vv);Vv/=D;float px=D*.0006/max(abs(Vv.y),.05);vec2 g=vec2(0.);float hh=0.;vec2 q=p.xz;vec2 wp=q+1.2*vec2(fbm(vec3(q*.22,t*.12)),fbm(vec3(q.yx*.22+7.,t*.12)));
 for(int i=0;i<26;i++){vec4 a=wv[i];float k=length(a.xy),f=exp(-pow(k*px*.28,2.)),ph=dot(a.xy,wp)+sqrt(9.81*k)*t*.8+a.w;g+=a.xy*a.z*cos(ph)*f;hh+=a.z*sin(ph)*f;}
 float calm=.55+1.1*fbm(vec3(q*.10,3.));g*=calm*wA;float fo=0.,ed=0.;
 for(int i=0;i<2;i++){float u;float d=seg(q,lf[i],u);vec2 dr=normalize(q-(lf[i].xy+(lf[i].zw-lf[i].xy)*u)+1e-4);float A=sp*u*u;g+=dr*(.16*A*exp(-d*.42)*cos(d*3.1-t*7.)+.10*A*exp(-d*.16)*cos(d*1.25-t*3.6));float lace=fbm(vec3(q*1.5+dr*t*.35,t*.5)),l2=fbm(vec3(q*5.5,t*.9));fo+=smoothstep(.30,.66,lace*.72+l2*.42)*(exp(-d*.75)*A*1.35+exp(-d*2.6)*(.22+.5*A));ed=max(ed,exp(-d*1.4));}
 float th=t-hit;if(th>0.){float d=length(q-hc);vec2 dr=normalize(q-hc+1e-4);float e=exp(-th*.8);g+=dr*.24*e*exp(-pow((d-th*5.5)*.55,2.))*cos((d-th*5.5)*3.);fo+=e*exp(-d*.42)*smoothstep(.34,.62,fbm(vec3(q*1.9,t*1.1)))*1.4;}
 float wa=wallx-abs(q.x);if(abs(q.x)<wallx+.3&&q.y<14.)fo+=exp(-max(wa,0.)*3.5)*smoothstep(.42,.7,fbm(vec3(q*2.4,t*.4)))*.7;
 if(bow.w>0.){vec2 r=q-bow.xy;float bz=r.y;float hw=16.6*(1.-pow(1.-clamp(bz/60.,0.,1.),2.2));float dd=abs(r.x)-hw;if(bz>-6.&&bz<290.){float n=fbm(vec3(q*vec2(.9,.35),t*.8)),f=exp(-max(dd,0.)*mix(.55,.30,clamp(bz/90.,0.,1.)))*step(-.4,dd);fo+=bow.w*f*smoothstep(.38,.62,n)*1.2;g.x+=sign(r.x)*bow.w*.22*exp(-abs(dd-3.-bz*.05)*.5)*cos(dd*1.9-t*4.);}}
 if(rain>0.)for(int k=0;k<4;k++){float s=mix(1.2,4.2,float(k)/3.);vec2 c=q*s+float(k)*17.3;vec2 id=floor(c);float r=h31(vec3(id,float(k)));float cyc=fract(t*1.35+r);vec2 o=fract(c)-.5-(vec2(h31(vec3(id,3.)),h31(vec3(id,9.)))-.5)*.5;float d=length(o);float w=(d-cyc*.42)*26.;g+=normalize(o+1e-4)*sin(w)*exp(-w*w*.12)*(1.-cyc)*.55*rain*exp(-px*s*2.5);fo+=rain*smoothstep(.06,.0,d)*step(cyc,.12)*exp(-px*s*3.);}
 vec3 N=normalize(vec3(-g.x,1.,-g.y));float nv=max(dot(N,Vv),0.),F=.022+.978*pow(1.-nv,5.);vec3 re;if(useM>.5){vec4 c=vp*vec4(p+vec3(N.x,0.,N.z)*min(D*.11,3.2),1.);re=texture2D(mir,clamp(c.xy/c.w*.5+.5,.002,.998)).rgb;}else{vec3 e=reflect(-Vv,N);e.y=abs(e.y);float c=cos(rot),s=sin(rot);e.xz=vec2(c*e.x+s*e.z,-s*e.x+c*e.z);re=skyB(e);}
 float sh=abs(q.x)<wallx+.3&&q.y<14.?shade:1.;vec3 body=mix(bodyA,bodyB,clamp(.5+hh*4.+fbm(vec3(q*.3,t*.1))-.5,0.,1.))*2.0*sh*mix(1.,.35,storm);body*=mix(1.,.6,ed);
 vec3 co=mix(body,re,F);fo=clamp(fo,0.,1.);co=mix(co,vec3(1.75,1.78,1.65)*mix(sh,1.,.35)*1.15*mix(1.,.35,storm)*(.6+.6*fbm(vec3(q*9.,t))),fo*.86);
 co=mix(co,hzC,1.-exp(-D/hzD));gl_FragColor=vec4(co,1.);}`});
export const M={mirY:null,water:[],hide:[]};
// ---- camera, sub-frames, contact shadows, film finish
const cam=new THREE.PerspectiveCamera(45,W/H,.15,14000),mc=new THREE.PerspectiveCamera(45,W/H,.15,14000);export {cam};
const qs=new THREE.Scene(),qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const acc=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{c:{value:rtS.texture},d:{value:rtS.depthTexture},nf:{value:new THREE.Vector2(.15,14000)},tn:{value:new THREE.Vector2()},k:{value:1},sd:{value:0},ao:{value:1},sc:{value:1}},vertexShader:VS,fragmentShader:`varying vec2 u;uniform sampler2D c,d;uniform vec2 nf,tn;uniform float k,sd,ao,sc;
 float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 float lz(vec2 q){float z=texture2D(d,q).x;return nf.x*nf.y/(nf.y-z*(nf.y-nf.x));}
 vec3 P(vec2 q){float z=lz(q);return vec3((q*2.-1.)*tn*z,-z);}
 void main(){vec3 p=P(u);float a=1.;if(-p.z<420.*sc){vec2 e=1./vec2(textureSize(d,0));vec3 px1=P(u+vec2(e.x,0.))-p,px2=p-P(u-vec2(e.x,0.)),py1=P(u+vec2(0.,e.y))-p,py2=p-P(u-vec2(0.,e.y));vec3 N=normalize(cross(abs(px1.z)<abs(px2.z)?px1:px2,abs(py1.z)<abs(py2.z)?py1:py2));float oc=0.;float r0=hs(gl_FragCoord.xy*.71+sd),r1=hs(gl_FragCoord.yx*.37+sd*1.7);
 for(int i=0;i<8;i++){float f=float(i),Rr=(i<4?.22:1.7)*sc;float an=(f+r0)*2.4+r1*6.28,r=Rr*sqrt(fract(r1+f*.618)+.03);vec2 o=vec2(cos(an),sin(an))*r/(-p.z)/tn*.5;vec3 v=P(u+o)-p;float l=length(v);oc+=max(dot(v,N)/max(l,1e-4)-.12,0.)*smoothstep(Rr*2.2,Rr*.6,l);}
 a=clamp(1.-oc/8.*2.6,0.,1.);a=mix(1.,a,ao);}
 gl_FragColor=vec4(min(texture2D(c,u).rgb,vec3(24.))*a*k,k);}`});
const fin=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:{a:{value:rtA.texture},t:{value:0},rain:{value:0},toneMappingExposure:{value:.4}},vertexShader:VS,fragmentShader:`varying vec2 u;uniform sampler2D a;uniform float t,rain;
${THREE.ShaderChunk.tonemapping_pars_fragment}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(a,u).rgb;vec2 e=1./vec2(textureSize(a,0));vec3 bl=vec3(0.),ne=(texture2D(a,u+vec2(e.x,0.)).rgb+texture2D(a,u-vec2(e.x,0.)).rgb+texture2D(a,u+vec2(0.,e.y)).rgb+texture2D(a,u-vec2(0.,e.y)).rgb)*.25;c=max(c+(c-ne)*.35,0.);
 float br=hs(gl_FragCoord.xy*.37)*6.2832;for(int i=0;i<64;i++){float r=sqrt((float(i)+.5)/64.)*.045,g=float(i)*2.4+br;vec3 z=texture2D(a,u+vec2(cos(g)*1.78,sin(g))*r).rgb;float l=dot(z,vec3(.3,.5,.2));bl+=min(z*max(l-2.6,0.)/max(l,.01),vec3(4.));}c+=bl/64.*.16;
 if(rain>0.){for(int i=0;i<5;i++){float k=float(i),sc=mix(20.,90.,k/4.);vec2 q=u*vec2(sc,sc*.13);q.x+=q.y*.55+k*7.3;q.y+=t*(8.+k*2.2);vec2 id=floor(q);float rr=hs(id+k*13.);vec2 fr=fract(q);float st=step(.72,rr)*smoothstep(.09,.0,abs(fr.x-.5))*smoothstep(0.,.35,fr.y)*smoothstep(1.,.5,fr.y);c+=st*rain*vec3(.24,.27,.29)*(1.25-.2*k);}}
 vec2 v=u-.5;c*=1.-dot(v,v)*.55;c*=vec3(1.03,1.,.965);c=AgXToneMapping(c);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.22),0.);
 c=mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));c=mix(c,c*c*(3.-2.*c),.42);c+=vec3(-.004,.0,.010)*(1.-l*3.)*step(l,.33);c+=(hs(gl_FragCoord.xy+fract(t)*91.)-.5)*.014;gl_FragColor=vec4(c,1.);}`});
const hal=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r},clip=[new THREE.Plane(V(0,1,0),0)];
// shot(t) updates the world and returns {p,l,fov,roll,ft(focus point),ap(lens),sh(shadow half size),sp(shadow centre),ao(contact shadow scale),rain}
// cuts: list of cut times inside the clip, so blur never mixes two shots
const px1=new Float32Array(4);
export const film=(shot,cuts=[],fast=()=>1)=>{const lim=(t,tt)=>{for(const c of cuts){if(t<c)tt=Math.min(tt,c-1e-4);else tt=Math.max(tt,c)}return Math.max(0,tt)};
 window.NF=(t,n)=>Math.round(n*fast(t));
 window.renderT=(t,n=16)=>{R.setRenderTarget(rtA);R.setClearColor(0,0);R.clear();let rn=0;
 for(let i=0;i<n;i++){const tt=lim(t,t+((i+.5)/n-.5)*.55/FPS),c=shot(tt);rn=c.rain||0;WU.t.value=tt+20;KU.time.value=tt;SU.ct.value=tt;
  const f=c.l.clone().sub(c.p).normalize(),rt=V().crossVectors(f,Math.abs(f.y)>.995?V(0,0,-1):V(0,1,0)).normalize(),up=V().crossVectors(rt,f),fd=Math.max(.5,(c.ft||c.l).clone().sub(c.p).dot(f)),an=hal(i+1,2)*6.2832,rr=Math.sqrt(hal(i+1,3))*(c.ap??.05);
  cam.fov=c.fov;cam.position.copy(c.p).addScaledVector(rt,Math.cos(an)*rr).addScaledVector(up,Math.sin(an)*rr);cam.up.copy(up).applyAxisAngle(f,c.roll||0);const tg=c.p.clone().addScaledVector(f,fd);cam.lookAt(tg);cam.setViewOffset(W,H,hal(i+1,5)-.5,hal(i+1,7)-.5,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  sunAt(c.sp||c.l,c.sh||60,(hal(i+1,11)-.5)*2,(hal(i+1,13)-.5)*2);R.shadowMap.needsUpdate=true;WU.cam.value.copy(cam.position);
  if(M.mirY!=null){const y=M.mirY;mc.fov=c.fov;mc.position.copy(cam.position);mc.position.y=2*y-mc.position.y;const f2=f.clone();f2.y*=-1;mc.up.set(0,1,0);if(Math.abs(f2.y)>.995)mc.up.set(0,0,-1);mc.lookAt(mc.position.clone().addScaledVector(V(tg.x-cam.position.x,-(tg.y-cam.position.y),tg.z-cam.position.z),1));mc.updateProjectionMatrix();mc.updateMatrixWorld();WU.vp.value.multiplyMatrices(mc.projectionMatrix,mc.matrixWorldInverse);
   const hid=[...M.water,...M.hide].filter(o=>o.visible);hid.forEach(o=>o.visible=false);clip[0].constant=.02-y;R.clippingPlanes=clip;R.setRenderTarget(rtM);R.setClearColor(0,1);R.clear();R.render(S,mc);R.clippingPlanes=[];hid.forEach(o=>o.visible=true)}
  R.setRenderTarget(rtS);R.setClearColor(0,1);R.clear();R.render(S,cam);
  acc.uniforms.k.value=1/n;acc.uniforms.sd.value=i*1.37+(t*30%7);acc.uniforms.sc.value=c.ao??1;acc.uniforms.tn.value.set(Math.tan(c.fov*Math.PI/360)*W/H,Math.tan(c.fov*Math.PI/360));quad.material=acc;R.setRenderTarget(rtA);R.render(qs,qc);
  // wait for the GPU every 2 sub-frames: one long batch (24 sub-frames in s11) makes Windows reset the graphics driver
  if(i%2)R.getContext().readPixels(0,0,1,1,6408,5126,px1)}
 quad.material=fin;fin.uniforms.t.value=t;fin.uniforms.rain.value=rn;fin.uniforms.toneMappingExposure.value=G.exp;R.setRenderTarget(null);R.render(qs,qc)};
 const flush=()=>{const b=new Uint8Array(4);R.getContext().readPixels(0,0,1,1,6408,5121,b)};
 window.sheet=async(ts,n=6)=>{const c0=R.domElement;let o=document.getElementById('sh');if(!o){o=document.createElement('canvas');o.id='sh';o.style.cssText='position:fixed;left:0;top:0;height:auto;z-index:9';document.body.appendChild(o)}const cw=Math.floor(Math.min(innerWidth/ts.length,innerHeight*9/16)),ch=Math.round(cw*16/9);o.width=cw*ts.length;o.height=ch;const x=o.getContext('2d'),t0=performance.now();for(let i=0;i<ts.length;i++){renderT(ts[i],n);flush();x.drawImage(c0,i*cw,0,cw,ch);await new Promise(r=>setTimeout(r))}return Math.round((performance.now()-t0)/ts.length)+' ms each'};
 // MessageChannel instead of setTimeout: Chrome slows timers in background tabs to 1 per second
 const ch_=new MessageChannel(),wait_=[];ch_.port1.onmessage=()=>wait_.shift()?.();const tick=()=>new Promise(r=>{wait_.push(r);ch_.port2.postMessage(0)});
 // record every frame and send the clip to the local tool. H.264 straight from the graphics chip where the browser can, JPEG frames otherwise (ffmpeg joins them).
 window.record=async(id,n,TOTAL,kind='preview')=>{const P=Q.get('project'),cfg={codec:'avc1.640033',width:W,height:H,bitrate:Math.round(42e6*Math.max(.12,W*H/2073600)),framerate:FPS,avc:{format:'annexb'},latencyMode:'quality'};
  const post=async(q,body)=>{const r=await fetch('/api/clip?project='+encodeURIComponent(P)+'&id='+id+'&kind='+kind+q,{method:'POST',headers:{'content-type':'application/octet-stream'},body});if(!r.ok)throw new Error(await r.text());return r.json()};
  let h264=false;try{h264=typeof VideoEncoder!=='undefined'&&(await VideoEncoder.isConfigSupported(cfg)).supported}catch{}
  const cs=[];let err=null,en=null;if(h264){en=new VideoEncoder({output:c=>{const b=new Uint8Array(c.byteLength);c.copyTo(b);cs.push(b)},error:e=>err=e});en.configure(cfg)}else await post('&part=start',new Blob([]));
  const t0=performance.now();let wf=-1,wt=performance.now();
  // watchdog: no finished frame for 90 s means the graphics driver was reset; reload and record this scene again
  const wd=setInterval(()=>{if(window.done)return;const f=window.prog?.f||0;if(f!==wf){wf=f;wt=performance.now()}else if(f>0&&performance.now()-wt>90000)location.reload()},2000);
  for(let f=0;f<TOTAL;f++){if(err)throw err;renderT(f/FPS,NF(f/FPS,n));
   if(en){const v=new VideoFrame(R.domElement,{timestamp:Math.round(f*1e6/FPS),duration:33333});en.encode(v,{keyFrame:f%30==0});v.close();while(en.encodeQueueSize>2)await tick()}
   else await post('&part='+f,await new Promise(r=>R.domElement.toBlob(r,'image/jpeg',.95)));
   window.prog={f:f+1,n:TOTAL,ms:Math.round((performance.now()-t0)/(f+1))};info.textContent=`${id} ${prog.f}/${prog.n} · ${prog.ms} ms per frame`;document.title=`${id} ${prog.f}/${prog.n}`;await tick()}
  if(en){await en.flush();window.done=await post('&part=h264&frames='+TOTAL,new Blob(cs))}else window.done=await post('&part=end&frames='+TOTAL,new Blob([]));clearInterval(wd);return window.done}};
