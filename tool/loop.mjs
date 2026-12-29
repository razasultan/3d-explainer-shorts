// Cuts any steady track into an endless loop, on the beat, exactly as long as the video.
// npm run loop -- <project> <track> [--bpm 110] [--bars 8-47,0-2,4-7] [--start 8] [--name my-loop]
import fs from 'node:fs';import path from 'node:path';import {ROOT,FPS,run,timing} from './lib.mjs';
const SR=48000,HOP=480;                                       // 10 ms steps for finding the beat
const db=x=>20*Math.log10(Math.max(x,1e-9)),median=a=>{const b=[...a].sort((p,q)=>p-q);return b[b.length>>1]};
// ---- small FFT
function fft(re,im){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}}
 for(let l=2;l<=n;l<<=1){const a=-2*Math.PI/l,h=l>>1;for(let k=0;k<h;k++){const c=Math.cos(a*k),s=Math.sin(a*k);for(let i=k;i<n;i+=l){const j=i+h,x=re[j]*c-im[j]*s,y=re[j]*s+im[j]*c;re[j]=re[i]-x;im[j]=im[i]-y;re[i]+=x;im[i]+=y}}}}
const NF=4096,WIN=Float64Array.from({length:NF},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/NF));
function spectrum(m,at){const re=new Float64Array(NF),im=new Float64Array(NF);for(let i=0;i<NF;i++)re[i]=(m[at+i]||0)*WIN[i];fft(re,im);const o=new Float64Array(NF/2);for(let i=0;i<o.length;i++)o[i]=Math.hypot(re[i],im[i]);return o}
// ---- where the sound gets louder, in three bands
function onsets(m){const n=Math.floor(m.length/HOP),o=new Float32Array(n),low=new Float32Array(n);let a=0,b=0,p=[0,0,0];const ka=1-Math.exp(-2*Math.PI*150/SR),kb=1-Math.exp(-2*Math.PI*2500/SR);
 for(let i=0;i<n;i++){const e=[0,0,0];for(let j=i*HOP;j<(i+1)*HOP;j++){a+=(m[j]-a)*ka;b+=(m[j]-b)*kb;e[0]+=a*a;e[1]+=(b-a)**2;e[2]+=(m[j]-b)**2}
  e.forEach((v,k)=>{const l=Math.log(1e-3+Math.sqrt(v/HOP)),d=i?Math.max(0,l-p[k]):0;o[i]+=d;if(!k)low[i]=d;p[k]=l})}return{all:o,low}}
// how well the hits fall on a grid of T seconds: strength and offset
function fold(o,T){const N=40,h=new Float64Array(N);for(let i=0;i<o.length;i++)h[Math.floor(((i*HOP/SR)%T)/T*N)%N]+=o[i];let best=0,k=0,sum=0;for(let i=0;i<N;i++){const v=h[i]+.5*(h[(i+1)%N]+h[(i+N-1)%N]);sum+=h[i];if(v>best){best=v;k=i}}return{score:best/sum,off:k/N*T}}
function tempo(o,given){const mean=o.reduce((a,b)=>a+b,0)/o.length,z=o.map(v=>v-mean),ac=L=>{let s=0;const i0=Math.floor(L),f=L-i0;for(let i=0;i+i0+1<z.length;i++)s+=z[i]*(z[i+i0]*(1-f)+z[i+i0+1]*f);return s/(z.length-L)};let bpm=given;
 if(!bpm){let best=-1e9;for(let b=70;b<=170;b+=.5){const L=60/b*SR/HOP,s=(ac(L)+.7*ac(2*L)+.9*ac(4*L)+.5*ac(8*L))*Math.exp(-.5*(Math.log2(b/112)/.6)**2);if(s>best){best=s;bpm=b}}}
 // fine search: a wrong tempo blurs the grid over the whole track
 let best=-1,r=bpm;for(let b=bpm*(given?.998:.988);b<=bpm*(given?1.002:1.012);b+=.01){const s=fold(o,60/b).score;if(s>best){best=s;r=b}}
 const near=Math.round(r);if(Math.abs(near-r)<.06&&fold(o,60/near).score>best*.9)r=near;return r}
const P=process.argv.slice(2),opt={};const pos=[];for(let i=0;i<P.length;i++)P[i].startsWith('--')?opt[P[i].slice(2)]=P[++i]:pos.push(P[i]);
try{const [name,track]=pos;if(!name||!track)throw new Error('Use: npm run loop -- <project> <track> [--bpm 110] [--bars 8-47,0-2,4-7] [--start 8]');
 const file=[track,path.join(ROOT,'assets/music',track)].find(f=>fs.existsSync(f));if(!file)throw new Error('Track not found: '+track);
 const tl=await timing(name),len=tl.frames/FPS,L=Math.round(len*SR);if(!tl.loop)console.log('NOTE: "loop": true is not set in script.json, so the video itself does not loop.');
 const {out}=await run(['-v','error','-i',file,'-ac','2','-ar',String(SR),'-f','f32le','-']),x=new Float32Array(out.buffer.slice(out.byteOffset,out.byteOffset+out.length)),n=x.length/2,m=new Float32Array(n);for(let i=0;i<n;i++)m[i]=(x[2*i]+x[2*i+1])/2;
 const {all,low}=onsets(m),bpm=tempo(all,+opt.bpm||0),beat=60/bpm,bar=4*beat,b0=fold(all,beat).off;
 // first beat of the bar: the one where the level changes most and the bass hits
 const rms=(a,b)=>{let s=0;a=Math.max(0,Math.round(a*SR));b=Math.min(n,Math.round(b*SR));for(let i=a;i<b;i++)s+=m[i]*m[i];return Math.sqrt(s/Math.max(1,b-a))};const ph=[0,1,2,3].map(k=>{const t0=b0+k*beat,jumps=[];let s=0,c=0;for(let t=t0+bar;t+bar<n/SR;t+=bar,c++){jumps.push(Math.abs(db(rms(t,t+bar))-db(rms(t-bar,t))));const i=Math.round(t*SR/HOP);s+=Math.max(low[i-1]||0,low[i]||0,low[i+1]||0)}jumps.sort((a,b)=>b-a);const q=Math.max(3,Math.round(c/12));return{t0,j:jumps.slice(0,q).reduce((a,b)=>a+b,0)/q,s:s/c}}),mj=Math.max(...ph.map(p=>p.j),1),ms=Math.max(...ph.map(p=>p.s),1e-6);let o=ph.reduce((a,p)=>p.j/mj+.25*p.s/ms>a.j/mj+.25*a.s/ms?p:a).t0;
 while(o-bar>-.02)o-=bar;const M=Math.floor((n/SR-o+.02)/bar),N=Math.round(len/bar),stretch=len/(N*bar),lev=Array.from({length:M},(_,k)=>db(rms(o+k*bar,o+(k+1)*bar)));
 console.log(`${bpm.toFixed(2)} bpm, first bar at ${o.toFixed(3)} s, ${M} bars. The video needs ${N} bars (${len.toFixed(3)} s), so the speed changes by ${((1/stretch-1)*100).toFixed(2)}%.`);if(Math.abs(stretch-1)>.015)console.log('NOTE: that change can be heard. Another track, or a slightly longer pause in the video, fits better.');
 console.log('Level of each bar (dB): '+lev.map((v,k)=>(k%8?'':`[${k}] `)+v.toFixed(0)).join(' '));
 // ---- which bars, in which order
 let bars=[];if(opt.bars){for(const p of opt.bars.split(',')){const [a,b]=p.split('-').map(Number);for(let k=a;k<=(b??a);k++)bars.push(k)}if(bars.some(k=>!(k>=0&&k<M)))throw new Error(`Bars go from 0 to ${M-1}`);if(bars.length!==N)throw new Error(`--bars gives ${bars.length} bars, the video needs ${N}`)}
 else{const mid=median(lev),ok=lev.map(v=>v>mid-14),F=lev.map((_,k)=>{const c=new Float64Array(48),b=new Float64Array(96);for(let q=0;q<16;q++){const s=spectrum(m,Math.round((o+(k+q/16)*bar)*SR)),h=q>>2;for(let i=5;i<NF/2;i++){const f=i*SR/NF;if(f<2000)c[h*12+((Math.round(12*Math.log2(f/440))%12)+12)%12]+=s[i];b[(q>>1)*12+Math.min(11,Math.floor(Math.log2(f/50)*1.4))]+=s[i]**2}}const l=Math.hypot(...c)||1;return{c:c.map(v=>v/l),b:b.map(v=>Math.log10(1e-3+v))}});
  const diff=(p,q)=>{if(p<0||q<0||p>=M||q>=M)return .6;let d=0,e=0;for(let i=0;i<48;i++)d+=F[p].c[i]*F[q].c[i];for(let i=0;i<96;i++)e+=Math.abs(F[p].b[i]-F[q].b[i]);return 1-d+e/96/2};
  const D=Array.from({length:M},(_,p)=>Array.from({length:M},(_,q)=>diff(p,q))),jump=(q,p)=>p===q+1?0:.25+(D[q+1]?.[p]??.6)+(p?D[q][p-1]:.6);   // from bar q to bar p
  let best=null;for(let s=0;s<M;s++){if(!ok[s]||(opt.start!=null&&s!==+opt.start))continue;let c=new Array(M).fill(1e9);c[s]=0;const back=[];for(let t=1;t<N;t++){const d=new Array(M).fill(1e9),w=new Array(M).fill(-1);for(let p=0;p<M;p++)if(ok[p])for(let q=0;q<M;q++){if(c[q]>=1e9)continue;const v=c[q]+jump(q,p);if(v<d[p]){d[p]=v;w[p]=q}}back.push(w);c=d}
   for(let e=0;e<M;e++){const v=c[e]+jump(e,s);if(v<1e8&&(!best||v<best.v-1e-9)){const r=[e];for(let t=back.length-1;t>=0;t--)r.unshift(back[t][r[0]]);best={v,bars:r}}}}
  if(!best)throw new Error('This track is too short or too uneven. Choose the bars yourself with --bars.');bars=best.bars}
 const pieces=[];bars.forEach(k=>{const p=pieces.at(-1);p&&p[1]===k-1?p[1]=k:pieces.push([k,k])});
 // ---- build: every bar in place, 12 ms blend before each jump, loud and quiet parts brought closer together
 const at=k=>Math.round((o+k*bar)*SR),X=Math.round(.012*SR),around=lev.map((_,k)=>median(lev.slice(Math.max(0,k-3),k+4))),ref=median(bars.map(k=>around[k])),gain=k=>10**(Math.max(-3,Math.min(3,(ref-around[k])*.4))/20);
 const y=[];const total=bars.reduce((s,k)=>s+at(k+1)-at(k),0),z=new Float32Array(total*2);let w=0;bars.forEach((k,i)=>{const nx=bars[(i+1)%N],a=at(k),c=at(k+1)-a,g=gain(k),gn=gain(nx),cut=nx!==k+1;for(let j=0;j<c;j++){const u=(j-(c-X))/X;for(let h=0;h<2;h++){let v=(x[2*(a+j)+h]||0)*g;if(u>0){const q=cut?(x[2*(at(nx)-c+j)+h]||0)*gn:(x[2*(a+j)+h]||0)*gn;v=cut?v*Math.cos(u*Math.PI/2)+q*Math.sin(u*Math.PI/2):v*(1-u)+q*u}z[2*(w+j)+h]=v}}w+=c});
 const r=new Float32Array(L*2),R=total/L;let pk=0;for(let i=0;i<L;i++){const t=i*R,i1=Math.floor(t),f=t-i1;for(let h=0;h<2;h++){const G=d=>z[2*((i1+d+total)%total)+h],a=G(-1),b=G(0),c=G(1),d=G(2);const v=b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));r[2*i+h]=v;pk=Math.max(pk,Math.abs(v))}}
 const g=.89/pk,buf=Buffer.alloc(L*4);for(let i=0;i<L*2;i++)buf.writeInt16LE(Math.round(r[i]*g*32767),i*2);const file2=path.join(ROOT,'assets/music',(opt.name||name+'-loop')+'.wav');if(fs.existsSync(file2))fs.copyFileSync(file2,file2.replace(/\.wav$/,'.before.bak'));
 await run(['-v','error','-y','-f','s16le','-ar',String(SR),'-ac','2','-i','-',file2],{input:buf});
 console.log(`Bars used: ${pieces.map(p=>p[0]===p[1]?p[0]:p.join('-')).join(',')}`);let t=0;for(const p of pieces)for(let k=p[0];k<=p[1];k+=8){const e=Math.min(p[1],k+7);console.log(`  ${(t*len/N).toFixed(1).padStart(6)} s  bars ${k}-${e}, ${median(lev.slice(k,e+1)).toFixed(0)} dB`);t+=e-k+1}
 let step=0;for(let i=1;i<L;i++)step+=Math.abs(r[2*i]-r[2*i-2]);console.log(`Join: step ${Math.abs(r[0]-r[2*L-2]).toFixed(4)}, usual step ${(step/L).toFixed(4)}`);
 console.log(`Saved ${path.relative(ROOT,file2)} (${(L/SR).toFixed(3)} s). Set "music": "${path.basename(file2)}" in script.json.`)}catch(e){console.error('Problem: '+e.message);process.exit(1)}
