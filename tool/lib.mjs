import {recipes,resolveEffect,synthNamed,validateName} from './effects.mjs'
// Timing, captions, sound mix and video assembly. Needs only Node and ffmpeg.
import {createHash} from 'node:crypto';
import fs from 'node:fs';import path from 'node:path';import {spawn,spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),FPS=30,SR=44100,COVER_FRAMES=10;
const hasAss=b=>{try{const r=spawnSync(b,['-hide_banner','-filters'],{encoding:'utf8'});return r.status===0&&/\bass\b/.test(r.stdout)&&/loudnorm/.test(r.stdout)}catch{return false}};
let FF=null;export async function ffmpeg(){if(FF)return FF;const c=[];if(process.env.FFMPEG)c.push(process.env.FFMPEG);try{c.push((await import('ffmpeg-static')).default)}catch{}c.push('ffmpeg');for(const b of c)if(b&&hasAss(b))return FF=b;throw new Error('No ffmpeg with subtitle support found. Run "npm install" again, or install ffmpeg and set the FFMPEG environment variable to its path.')}
export async function run(args,{input,onLine,cwd}={}){const b=await ffmpeg();return new Promise((ok,no)=>{const p=spawn(b,args,{cwd});const out=[];let err='';p.stdout.on('data',d=>out.push(d));p.stderr.on('data',d=>{const s=d.toString();err=(err+s).slice(-6000);onLine?.(s)});p.on('error',no);p.on('close',c=>c?no(new Error('ffmpeg: '+err.slice(-1500))):ok({out:Buffer.concat(out),err}));if(input)p.stdin.end(input)})}
export const safe=n=>{if(!/^[a-z0-9][a-z0-9_-]{0,60}$/i.test(n||''))throw new Error('Bad project name: use letters, digits, - and _');return n};
export const pdir=n=>{safe(n);for(const d of['projects','examples']){const p=path.join(ROOT,d,n);if(fs.existsSync(path.join(p,'script.json')))return p}throw new Error('Project not found: '+n)};
export const projects=()=>['projects','examples'].flatMap(d=>{const r=path.join(ROOT,d);return fs.existsSync(r)?fs.readdirSync(r).filter(n=>fs.existsSync(path.join(r,n,'script.json'))).map(n=>({name:n,example:d==='examples'})):[]});
const rj=(p,d)=>fs.existsSync(p)?JSON.parse(fs.readFileSync(p,'utf8')):d;
export const channel=()=>rj(path.join(ROOT,'channel.json'),{});
const find=(d,id)=>['.mp3','.wav','.m4a','.ogg'].map(e=>path.join(d,id+e)).find(f=>fs.existsSync(f));
const pcm=async(file,af)=>{const {out}=await run(['-v','error','-i',file,...(af?['-af',af]:[]),'-ac','1','-ar',String(SR),'-f','f32le','-']);return new Float32Array(out.buffer.slice(out.byteOffset,out.byteOffset+out.length))};
const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
// ---- word times for one line, in seconds from the start of its trimmed audio
const estimate=(text,dur,gaps)=>{const ws=text.split(/\s+/).filter(Boolean),len=w=>w.length+1+(/[.?!…]["')]*$/.test(w)?0:/[,;:]$/.test(w)?2:0);const stops=[];ws.forEach((w,i)=>{if(i<ws.length-1&&/[.?!…]["')]*$/.test(w))stops.push(i)});
 let cut=gaps.slice().sort((a,b)=>(b[1]-b[0])-(a[1]-a[0])).slice(0,stops.length).sort((a,b)=>a[0]-b[0]);if(cut.length<stops.length)cut=[];const parts=[];let i0=0,t0=.03;if(cut.length)stops.forEach((s,k)=>{parts.push([i0,s,t0,cut[k][0]]);i0=s+1;t0=cut[k][1]});parts.push([i0,ws.length-1,t0,dur-.05]);
 const out=[];for(const [a,b,s,e] of parts){const tot=ws.slice(a,b+1).reduce((q,w)=>q+len(w),0);let c=0;for(let i=a;i<=b;i++){const l=len(ws[i]);out.push({w:ws[i],a:s+(e-s)*c/tot,b:s+(e-s)*(c+l*.85)/tot});c+=l}}return out};
export async function timing(name,log=()=>{}){const D=pdir(name),S=rj(path.join(D,'script.json')),V=path.join(D,'voice'),B=path.join(D,'build');fs.mkdirSync(B,{recursive:true});const demo=rj(path.join(D,'demo.json'),{});const tempo=S.tempo||channel().voice?.tempo||1,W=rj(path.join(V,'words.json'),null)||rj(path.join(D,'words.json'),{}),segs=[];let t=S.loop?0:COVER_FRAMES/FPS;const ids=new Set();
 for(const [k,L] of S.lines.entries()){if(!/^[a-z0-9_-]+$/i.test(L.id||'')||ids.has(L.id))throw new Error('Each line needs its own simple id: '+L.id);ids.add(L.id);const f=find(V,L.id);let tag=false;const spoken=(f&&W[L.id]?.provisional?[]:W[L.id]?.words||[]).filter(w=>{if(w.text.startsWith('['))tag=true;const keep=!tag;if(w.text.endsWith(']'))tag=false;return keep});let dur,trim=0,words,voiced=!!f;
  if(f){const a=await pcm(f,tempo!==1?`atempo=${tempo}`:null);let i=0,j=a.length-1;const th=.00316;while(i<j&&Math.abs(a[i])<th)i++;while(j>i&&Math.abs(a[j])<th)j--;i=Math.max(0,i-Math.round(.03*SR));j=Math.min(a.length,j+Math.round(.05*SR));const c=a.slice(i,j);trim=i/SR;dur=c.length/SR;fs.writeFileSync(path.join(B,L.id+'.f32'),Buffer.from(c.buffer,c.byteOffset,c.byteLength));
   if(!spoken.length){const h=Math.round(SR*.01),n=Math.floor(c.length/h),r=[];for(let q=0;q<n;q++){let s=0;for(let z=0;z<h;z++)s+=c[q*h+z]**2;r.push(Math.sqrt(s/h))}const t9=[...r].sort((x,y)=>x-y)[Math.floor(n*.9)]*.06,g=[];for(let q=3;q<n-3;q++)if(r[q]<t9){let z=q;while(z<n&&r[z]<t9)z++;if(z-q>=18&&z<n-3)g.push([q*.01,z*.01]);q=z}words=estimate((L.voice||L.text).replace(/\[[^\]]*\]/g,' ').trim(),dur,g)}}
  if(spoken.length){if(!f){trim=Math.max(0,spoken[0].start/tempo-.03);dur=spoken.at(-1).end/tempo-trim+.05}words=spoken.map(w=>({w:w.text,a:Math.max(0,w.start/tempo-trim),b:w.end/tempo-trim}))}
  if(!words && !f && L.draftSeconds==null && demo[L.id]){
   const entry=demo[L.id],tokens=(L.voice||L.text).replace(/\[[^\]]*\]/g,' ').trim().split(/\s+/);
   if(tokens.length!==entry.words.length)throw Error('Refresh or remove demo.json for '+L.id);
   dur=entry.dur;words=tokens.map((w,i)=>({w,a:entry.words[i][0],b:entry.words[i][1]}));
  }
  if(!words){const x=(L.voice||L.text).replace(/\[[^\]]*\]/g,' ').trim();if(L.draftSeconds!=null&&(!Number.isFinite(L.draftSeconds)||L.draftSeconds<=0))throw Error('Invalid draftSeconds for '+L.id);dur=L.draftSeconds??x.length*.058+.3*(x.match(/[.?!]/g)||[]).length+.2;words=estimate(x,dur,[])}
  // caption word times: match caption words to spoken words, fill the rest in between
  const cw=(L.text||'').split(/\s+/).filter(Boolean),A=cw.map(norm),Bn=words.map(w=>norm(w.w)),n=A.length,m=Bn.length,T=Array.from({length:n+1},()=>new Int16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)T[i][j]=A[i]&&A[i]===Bn[j]?T[i+1][j+1]+1:Math.max(T[i+1][j],T[i][j+1]);const ct=Array(n).fill(null);for(let i=0,j=0;i<n&&j<m;)if(A[i]&&A[i]===Bn[j]){ct[i]=words[j].a;i++;j++}else if(T[i+1][j]>=T[i][j+1])i++;else j++;
  if(n&&ct[0]==null)ct[0]=words[0]?.a||.03;for(let i=0;i<n;i++)if(ct[i]==null){let j=i;while(j<n&&ct[j]==null)j++;const a=ct[i-1],b=j<n?ct[j]:Math.max(a+.2,dur-.15);for(let q=i;q<j;q++)ct[q]=a+(b-a)*(q-i+1)/(j-i+1)}
  const pad=k===S.lines.length-1?(S.endPad??(S.loop?.05:.6)):(S.pad??.12);segs.push({id:L.id,start:t,dur,pad,voiced,exact:!!f&&spoken.length>0,scene:L.scene||'scenes.js',words,caption:cw.map((w,i)=>({w,a:ct[i]}))});t+=dur+pad;log(`${L.id}: ${dur.toFixed(2)} s${voiced?'':' (no voice yet, estimated)'}`)}
 const cues=S.lines.map((L,k)=>{const s=segs[k],when=x=>{if(typeof x==='number')return x;const [,ph,off]=/^(.*?)([+-]\d*\.?\d+)?$/.exec(x);if(ph==='end')return s.dur+(+off||0);const low=L.text.toLowerCase(),i=low.indexOf(ph.toLowerCase());if(i<0)throw new Error(`${L.id}: cue "${ph}" is not in the caption text`);const wi=low.slice(0,i).split(/\s+/).filter(Boolean).length;const at=i>0&&!/\s/.test(low[i-1])?wi-1:wi;return Math.max(0,s.caption[Math.min(at,s.caption.length-1)].a+(+off||0))};const T=o=>({...o,at:when(o.at),until:o.until!=null?when(o.until):s.dur+s.pad});return{counters:(L.counters||[]).map(T),stickers:(L.stickers||[]).map(T),chips:(L.chips||[]).map(T),sfx:(L.sfx||[]).map(o=>({...o,at:when(o.at)}))}});
 if(!segs.length)throw Error("Add at least one script line");segs.forEach((s,k)=>{s.f0=Math.round(s.start*FPS);s.f1=Math.round((s.start+s.dur+s.pad)*FPS);if(s.f1<=s.f0)throw Error("Scene too short: "+s.id);Object.assign(s,cues[k])});const tl={project:name,title:S.title,loop:!!S.loop,total:t,frames:segs.at(-1).f1,segments:segs};fs.writeFileSync(path.join(B,'timeline.json'),JSON.stringify(tl));return tl}
// Same-length takes can move a cue. Invalidate the whole path on timing edits.
export function stamp(D,tl,id){
 const hash=createHash('sha256').update(JSON.stringify(tl.segments.map(s=>[s.id,s.f0,s.f1,s.words,s.scene])));
 const scene=tl.segments.find(s=>s.id===id)?.scene;
 if(scene && path.resolve(D,scene).startsWith(D+path.sep) && fs.existsSync(path.join(D,scene)))
   hash.update(fs.readFileSync(path.join(D,scene)));
 return hash.digest('hex')
}
export const frameCount=s=>s.f1-s.f0;
export const status=name=>{const D=pdir(name),S=rj(path.join(D,'script.json')),tl=rj(path.join(D,'build','timeline.json'),null),info=rj(path.join(D,'clips','clips.json'),{});const B=path.join(D,'build'),newest=k=>(fs.existsSync(B)?fs.readdirSync(B):[]).filter(n=>new RegExp('^'+k+'(-\\d+)?\\.mp4$').test(n)).map(n=>({file:n,at:fs.statSync(path.join(B,n)).mtimeMs})).sort((a,b)=>b.at-a.at)[0]||null;return{name,title:S.title,total:tl?.total,lines:S.lines.map(L=>{const s=tl?.segments.find(x=>x.id===L.id),need=s?frameCount(s):0,c=info[L.id];return{id:L.id,text:L.text,voice:!!find(path.join(D,'voice'),L.id),dur:s?.dur,clip:c?{kind:c.kind,stale:!s||!fs.existsSync(path.join(D,"clips",L.id+".mp4"))||c.stamp!==stamp(D,tl,L.id)||c.frames!==need}:null}}),cover:!!cover(D),preview:newest('preview'),final:newest('final')}};
const cover=D=>['cover.jpg','cover.png','cover.jpeg','cover.webp'].map(f=>path.join(D,f)).find(f=>fs.existsSync(f));
// ---- clips from the browser
export async function clip(name,id,kind,part,frames,body){const D=pdir(name);if(!rj(path.join(D,'script.json')).lines.some(l=>l.id===id))throw new Error('Unknown line '+id);const C=path.join(D,'clips'),J=path.join(D,'build','jpg_'+id);fs.mkdirSync(C,{recursive:true});const out=path.join(C,id+'.mp4');
 if(['h264','end'].includes(part)&&fs.existsSync(out)){
  const archive=path.join(C,'history');fs.mkdirSync(archive,{recursive:true});
  fs.copyFileSync(out,path.join(archive,id+'-'+Date.now()+'.mp4'),fs.constants.COPYFILE_EXCL)
 }
 if(part==='start'){fs.rmSync(J,{recursive:true,force:true});fs.mkdirSync(J,{recursive:true});return{ok:true}}
 if(/^\d+$/.test(part)){fs.writeFileSync(path.join(J,part.padStart(5,'0')+'.jpg'),body);return{ok:true}}
 if(part==='h264'){const h=path.join(C,id+'.h264');fs.writeFileSync(h,body);await run(['-v','error','-y','-r',String(FPS),'-f','h264','-i',h,'-c:v','copy',out]);fs.rmSync(h)}
 else if(part==='end'){await run(['-v','error','-y','-framerate',String(FPS),'-i',path.join(J,'%05d.jpg'),'-c:v','libx264','-crf','12','-preset','veryfast','-pix_fmt','yuv420p',out]);fs.rmSync(J,{recursive:true,force:true})}else throw new Error('bad part');
 const p=path.join(C,'clips.json'),j=rj(p,{});j[id]={stamp:stamp(D,rj(path.join(D,'build','timeline.json')),id),kind:kind==='full'?'full':'preview',frames:+frames,at:Date.now()};fs.writeFileSync(p,JSON.stringify(j,null,1));return{ok:true,id}}
// ---- captions and labels as an ASS subtitle file
const col=h=>{const x=h.replace('#','');return`&H${x.slice(4,6)}${x.slice(2,4)}${x.slice(0,2)}&`.toUpperCase()},cs=f=>{const c=Math.max(0,Math.floor(f*100/FPS+1e-6));return`${Math.floor(c/360000)}:${String(Math.floor(c/6000)%60).padStart(2,'0')}:${String(Math.floor(c/100)%60).padStart(2,'0')}.${String(c%100).padStart(2,'0')}`},esc=s=>s.replace(/\\/g,'').replace(/[{}]/g,'').replace(/\n/g,' ');
// libass sizes fonts by line height, so 1.27 gives the same size as CSS pixels
const fz=n=>Math.round(n*1.27);const box=(w,h,r)=>{const k=r*.45;return`m ${r} 0 l ${w-r} 0 b ${w-k} 0 ${w} ${k} ${w} ${r} l ${w} ${h-r} b ${w} ${h-k} ${w-k} ${h} ${w-r} ${h} l ${r} ${h} b ${k} ${h} 0 ${h-k} 0 ${h-r} l 0 ${r} b 0 ${k} ${k} 0 ${r} 0`.replace(/-?\d+\.\d+/g,n=>Math.round(n))};
export function captions(name){const D=pdir(name),tl=rj(path.join(D,'build','timeline.json')),C=channel(),K={text:'#FFFFFF',accent:'#FFB52E',card:'#12233A',...(C.colors||{})},cy=C.captionTop||1440,size=C.captionSize||84,E=[],ev=(l,a,b,t)=>{if(b>a)E.push(`Dialogue: ${l},${cs(a)},${cs(b)},T,,0,0,0,,${t}`)},wd=(s,z)=>[...s].reduce((q,c)=>q+(/[ilI.,:'’!|]/.test(c)?.32:/[MWmw%]/.test(c)?.9:/\s/.test(c)?.3:/[A-Z0-9]/.test(c)?.68:.58),0)*z;
 for(const s of tl.segments){const F=t=>s.f0+Math.round(t*FPS);
  let cur=[];const ch=[];s.caption.forEach((w,i)=>{const L=[...cur,w].map(x=>x.w).join(' ');if(cur.length&&(cur.length>=3||L.length>19)){ch.push(cur);cur=[]}cur.push(w);if(/[.,;:?!…]["”’)]?$/.test(w.w)){ch.push(cur);cur=[]}});if(cur.length)ch.push(cur);
  ch.forEach((c,i)=>{const end=i<ch.length-1?F(ch[i+1][0].a):Math.min(s.f1,F(s.dur)+3),up=c.map(x=>esc(x.w.toUpperCase())),w=wd(up.join(' '),size),fs_=Math.round(size*Math.min(1,960/w));c.forEach((x,j)=>{const a=F(x.a),b=j<c.length-1?F(c[j+1].a):end;ev(5,a,b,`{\\an8\\pos(540,${cy})\\fs${fz(fs_)}\\bord${Math.max(3,Math.round(fs_/13))}\\shad3\\3c&H000000&\\4c&H000000&\\4a&H70&${j?'':'\\fscx86\\fscy86\\t(0,120,\\fscx100\\fscy100)'}}`+up.map((u,q)=>`{\\1c${col(q===j?K.accent:K.text)}}${u}`).join(' '))})});
  for(const o of s.counters){const a=F(o.at),b=Math.min(s.f1,F(o.until)),n=Math.round((o.len||.9)*FPS),fmt=v=>`${o.prefix||''}${o.decimals?v.toFixed(o.decimals):Math.round(v).toLocaleString('en-US')}${o.suffix||''}`,y=o.y||270,w=Math.round(Math.max(wd(fmt(o.to),104),wd(o.kicker||'',36))+84),h=o.kicker?190:150,x0=540-w/2,y0=y-h/2;ev(2,a,b,`{\\an7\\pos(${x0},${y0})\\p1\\bord0\\shad0\\1c${col(K.card)}\\1a&H14&\\fad(90,0)}${box(w,h,22)}`);ev(2,a,b,`{\\an7\\pos(${x0+22},${y0+h-9})\\p1\\bord0\\shad0\\1c${col(K.accent)}\\fad(90,0)}m 0 0 l ${w-44} 0 l ${w-44} 6 l 0 6`);if(o.kicker)ev(3,a,b,`{\\an8\\pos(540,${y0+12})\\fs${fz(36)}\\bord0\\shad0\\1c&HD8D8D8&\\fad(90,0)}${esc(o.kicker)}`);
   let last=null,st=a;for(let f=a;f<=b;f++){const u=Math.min(1,(f-a)/n),v=fmt((o.from||0)+(o.to-(o.from||0))*(1-(1-u)**3));if(v!==last||f===b){if(last!==null)ev(3,st,f,`{\\an2\\pos(540,${y0+h-6})\\fs${fz(104)}\\bord0\\shad0\\1c${col(K.text)}}${esc(last)}`);last=v;st=f}}}
  for(const o of s.stickers){const a=F(o.at),b=Math.min(s.f1,F(o.until)),z=o.size||104,t=esc(o.text),w=Math.round(wd(t,z)+90),h=Math.round(z*1.5),y=o.y||280;ev(2,a,b,`{\\an5\\pos(540,${y})\\frz2\\p1\\bord5\\3c&HFFFFFF&\\shad0\\1c&H141414&\\fscx70\\fscy70\\t(0,110,\\fscx104\\fscy104)\\t(110,190,\\fscx100\\fscy100)}${box(w,h,18)}`);const acc=o.accent&&t.includes(o.accent)?t.replace(o.accent,`{\\1c${col(K.accent)}}${o.accent}{\\1c${col(K.text)}}`):t;ev(3,a,b,`{\\an5\\pos(540,${y})\\frz2\\fs${fz(z)}\\bord0\\shad0\\1c${col(K.text)}\\fscx70\\fscy70\\t(0,110,\\fscx104\\fscy104)\\t(110,190,\\fscx100\\fscy100)}${acc}`)}
  for(const o of s.chips){const a=F(o.at),b=Math.min(s.f1,F(o.until)),z=o.size||58,t=esc(o.text),w=Math.round(wd(t,z)+64),h=Math.round(z*1.6),y=o.y||280;ev(2,a,b,`{\\an5\\pos(540,${y})\\p1\\bord0\\shad0\\1c${col(K.card)}\\1a&H14&\\fad(100,0)}${box(w,h,8)}`);ev(2,a,b,`{\\an5\\pos(${540-w/2+5},${y})\\p1\\bord0\\shad0\\1c${col(o.color||K.accent)}\\fad(100,0)}m 0 0 l 8 0 l 8 ${h} l 0 ${h}`);ev(3,a,b,`{\\an5\\pos(544,${y})\\fs${fz(z)}\\bord0\\shad0\\1c${col(K.text)}\\fad(100,0)}${t}`)}}
 const out=`[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\nScaledBorderAndShadow: yes\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: T,Space Grotesk,84,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,5,2,8,40,40,40,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n${E.join('\n')}\n`;fs.writeFileSync(path.join(D,'build','labels.ass'),out)}
// ---- sound: voice leads, music ducks under it, effects are sparse
const rms=a=>{let s=0,n=0;for(let i=0;i<a.length;i+=7)if(Math.abs(a[i])>.01){s+=a[i]*a[i];n++}return n?Math.sqrt(s/n):0};
// music for an endless video: exactly n samples, its end blends into the part just before its start, so there is no fade and no gap
function circle(a,n){if(Math.abs(a.length-n)<SR*.02){const o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=a[i%a.length];return o} // already a finished loop (npm run loop)
 const X=Math.min(SR*2,Math.floor(a.length/4)),h=Math.PI/2;let src=a;while(src.length<n+X){const o=new Float32Array(src.length+a.length-X);o.set(src);for(let i=0;i<X;i++){const u=i/X,j=src.length-X+i;o[j]=src[j]*Math.cos(u*h)+a[i]*Math.sin(u*h)}o.set(a.subarray(X),src.length);src=o}const o=src.slice(X,X+n);for(let i=0;i<X;i++){const u=i/X,j=n-X+i;o[j]=o[j]*Math.cos(u*h)+src[i]*Math.sin(u*h)}return o}
export async function mix(name,log=()=>{}){const D=pdir(name),S=rj(path.join(D,'script.json')),tl=rj(path.join(D,'build','timeline.json')),N=Math.round(tl.frames/FPS*SR),o=new Float32Array(N),talk=new Float32Array(N);let vr=0,vn=0;const add=(a,t,g)=>{const s=Math.round(t*SR);for(let i=0;i<a.length&&s+i<N;i++)if(s+i>=0)o[s+i]+=a[i]*g};
 for(const s of tl.segments){const f=path.join(D,'build',s.id+'.f32');if(s.voiced&&fs.existsSync(f)){const b=fs.readFileSync(f),a=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));const t=s.f0/FPS;add(a,t,1);vr+=rms(a);vn++}const a=Math.round((s.f0/FPS+.02)*SR),b=Math.min(N,Math.round((s.f0/FPS+s.dur)*SR));talk.fill(1,a,b)}vr=vn?vr/vn:.1;
 const book=recipes(D), sounds=new Map()
 for(const s of tl.segments)for(const x of s.sfx){
   const id=validateName(x.name)
   if(!sounds.has(id)){
     const source=resolveEffect(id,book,find(path.join(D,'sfx'),id),find(path.join(ROOT,'assets/sfx'),id))
     const data=source.file?await pcm(source.file):synthNamed(id,source.recipe,N/SR)
     if(!source.file)log('Local synthesis: '+id)
     let peak=.001
     for(const v of data)peak=Math.max(peak,Math.abs(v))
     sounds.set(id,{data,peak})
   }
   const {data,peak}=sounds.get(id)
   add(data,s.f0/FPS+x.at,(x.vol??.3)*.8/peak)
 }
 const mf=S.music&&[path.join(D,S.music),path.join(ROOT,'assets/music',S.music)].find(f=>fs.existsSync(f));if(mf){const a=tl.loop?circle(await pcm(mf),N):await pcm(mf),r=rms(a)||.1,hi=vr*10**(-10/20)/r,lo=vr*10**(-17/20)/r;let g=hi;const k=1-Math.exp(-1/(SR*.18));for(let i=0;i<N;i++){g+=((talk[i]?lo:hi)-g)*k;const fd=tl.loop?1:Math.min(1,i/(SR*.1),(N-i)/(SR*.35));o[i]+=a[i%a.length]*g*fd}}else log(S.music?'Music file not found: '+S.music:'No music set.');
 const raw=path.join(D,'build','mix.f32'),wav=path.join(D,'build','mix.wav');fs.writeFileSync(raw,Buffer.from(o.buffer));const src=['-f','f32le','-ar',String(SR),'-ac','1','-i',raw];let q=0;for(const v of o)q=Math.max(q,Math.abs(v));if(q<1e-4){await run(['-v','error','-y',...src,'-ac','2',wav]);return}
 const {err}=await run(['-hide_banner','-nostats',...src,'-af','loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json','-f','null','-']),m=JSON.parse(err.slice(err.lastIndexOf('{'),err.lastIndexOf('}')+1));await run(['-v','error','-y',...src,'-af',`loudnorm=I=-14:TP=-1.5:LRA=11:linear=true:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}`,'-ac','2','-ar','48000',wav])}
// ---- the whole video
export async function render(name,kind='preview',log=()=>{}){const D=pdir(name),tl=await timing(name),st=status(name),full=kind==='final';if(!full){
 const missing=st.lines.filter(l=>!l.clip||l.clip.stale);
 if(missing.length)throw Error('Record preview clips before assembly: '+missing.map(l=>l.id).join(', '))
 }
 if(full){const bad=st.lines.filter(l=>!l.voice||!l.clip||l.clip.kind!=='full'||l.clip.stale);if(bad.length)throw new Error('Not ready for the final video. These lines still need a voice or an up-to-date full-quality clip: '+bad.map(l=>l.id).join(', '))}
 log('Captions');captions(name);log('Sound');await mix(name,log);const [w,h]=full?[1080,1920]:[540,960],inp=[],fl=[],cv=cover(D),f0=tl.segments[0].f0;const V=`scale=${w}:${h}:force_original_aspect_ratio=increase:flags=lanczos,crop=${w}:${h},setsar=1,format=yuv420p`;let k=0;
 const first=path.join(D,'clips',tl.segments[0].id+'.mp4');if(cv)inp.push('-loop','1','-framerate',String(FPS),'-t','2','-i',cv);else if(fs.existsSync(first))inp.push('-i',first);else inp.push('-f','lavfi','-i',`color=0x12233A:s=${w}x${h}:r=${FPS}`);if(f0===0){inp.length=0;k=0}else{fl.push(cv||!fs.existsSync(first)?`[0:v]${V},fps=${FPS},trim=end_frame=${f0},setpts=PTS-STARTPTS[v0]`:`[0:v]${V},trim=end_frame=1,tpad=stop_mode=clone:stop=${f0},trim=end_frame=${f0},setpts=PTS-STARTPTS[v0]`);k=1}
 for(const s of tl.segments){const n=frameCount(s),c=path.join(D,'clips',s.id+'.mp4');if(fs.existsSync(c))inp.push('-i',c);else inp.push('-f','lavfi','-t',String(n/FPS+1),'-i',`color=0x12233A:s=${w}x${h}:r=${FPS}`);fl.push(`[${k}:v]${V},tpad=stop_mode=clone:stop=${n},trim=end_frame=${n},setpts=PTS-STARTPTS[v${k}]`);k++}
 const cwd=path.join(D,'build'),fd=path.relative(cwd,path.join(ROOT,'assets/fonts')).replace(/\\/g,'/');fl.push([...Array(k)].map((_,i)=>`[v${i}]`).join('')+`concat=n=${k}:v=1:a=0,ass=labels.ass:fontsdir=${fd}[v]`);const out=full?'final.mp4':'preview.mp4';log(full?'Rendering the final video':'Building the preview');
 await run(['-hide_banner','-y',...inp,'-i','mix.wav','-filter_complex',fl.join(';'),'-map','[v]','-map',`${k}:a`,'-r',String(FPS),'-c:v','libx264','-profile:v','high','-crf',full?'14':'24','-preset',full?'medium':'ultrafast','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-t',String(tl.frames/FPS),'tmp_'+out],{cwd,onLine:s=>{const m=/frame=\s*(\d+)/.exec(s);if(m)log(`Frame ${m[1]} of ${tl.frames}`)}});const done=await replace(cwd,'tmp_'+out,out);log('Done: '+path.relative(ROOT,done));return done}
// Preserve prior versions. A locked player can keep its old file open.
async function replace(d,from,to){
 const src=path.join(d,from),dst=path.join(d,to);
 const version=to.replace('.mp4','-'+Date.now()+'.mp4');
 if(fs.existsSync(dst)){
  const archive=path.join(d,'history');fs.mkdirSync(archive,{recursive:true});
  try{fs.copyFileSync(dst,path.join(archive,version),fs.constants.COPYFILE_EXCL)}
  catch(e){if(!['EBUSY','EPERM','EACCES'].includes(e.code))throw e;fs.renameSync(src,path.join(d,version));return version}
 }
 try{fs.renameSync(src,dst);return to}
 catch(e){if(!['EBUSY','EPERM','EACCES'].includes(e.code))throw e;fs.renameSync(src,path.join(d,version));return version}
}
