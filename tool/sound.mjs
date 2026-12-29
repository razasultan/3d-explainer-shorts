// Makes a raw sound ready for a scene: starts exactly on the hit, ends softly, has a sensible level.
// npm run sound -- <file> <name> [--len 1.2] [--pitch 0.8] [--room 0.3] [--skip 0.5]
import fs from 'node:fs';import path from 'node:path';import {ROOT,run} from './lib.mjs';
const SR=48000,P=process.argv.slice(2),opt={},pos=[];for(let i=0;i<P.length;i++)P[i].startsWith('--')?opt[P[i].slice(2)]=+P[++i]:pos.push(P[i]);const db=x=>20*Math.log10(Math.max(x,1e-9));
try{const [file,name]=pos;if(!file||!/^[a-z0-9_-]+$/i.test(name||''))throw new Error('Use: npm run sound -- <file> <name> [--len 1.2] [--pitch 0.8] [--room 0.3] [--skip 0.5]');if(!fs.existsSync(file))throw new Error('File not found: '+file);if(Object.values(opt).some(v=>!Number.isFinite(v)))throw new Error('Every option needs a number');
 const pitch=opt.pitch||1,af=['aresample='+SR,'highpass=f=40',...(pitch!==1?[`asetrate=${Math.round(SR*pitch)}`,'aresample='+SR]:[])].join(',');
 const {out}=await run(['-v','error',...(opt.skip?['-ss',String(opt.skip)]:[]),'-i',file,'-af',af,'-ac','2','-ar',String(SR),'-f','f32le','-']),x=new Float32Array(out.buffer.slice(out.byteOffset,out.byteOffset+out.length)),n=x.length/2;let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));if(pk<1e-4)throw new Error('This file is silent');
 // the hit: first moment above a fifth of the loudest one, minus 5 ms
 let i0=0;while(Math.max(Math.abs(x[2*i0]),Math.abs(x[2*i0+1]))<pk*.2)i0++;i0=Math.max(0,i0-Math.round(.005*SR));
 let end=n;while(end>i0+1&&Math.max(Math.abs(x[2*end-2]),Math.abs(x[2*end-1]))<pk*.004)end--;const room=opt.room||0,tail=room?Math.round(.5*SR):0,L=Math.min(opt.len?Math.round(opt.len*SR):end-i0+tail,Math.round(20*SR)),y=new Float32Array(L*2);
 for(let i=0;i<L&&i0+i<n;i++)for(let h=0;h<2;h++)y[2*i+h]=x[2*(i0+i)+h]/pk;
 // a small hard room: many short echoes that die away in half a second
 if(room){const d=Float32Array.from(y);let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;for(let h=0;h<2;h++)for(let e=0;e<220;e++){const t=.007+.45*rnd()**1.6,q=Math.round(t*SR),g=(rnd()<.5?-1:1)*room*.32*Math.exp(-t*7);for(let i=q;i<L;i++)y[2*i+h]+=d[2*(i-q)+h]*g}}
 const fi=Math.round(.002*SR),fo=Math.min(Math.round(.25*SR),L>>1);let q=0;for(let i=0;i<L;i++){const g=Math.min(1,i/fi)*Math.min(1,(L-i)/fo)**1.5;for(let h=0;h<2;h++){y[2*i+h]*=g;q=Math.max(q,Math.abs(y[2*i+h]))}}
 const buf=Buffer.alloc(L*4);let loud=0,first=0;for(let i=0;i<L*2;i++){y[i]*=.82/q;buf.writeInt16LE(Math.round(y[i]*32767),i*2)}for(let a=0;a+4800<=L;a+=1200){let e=0;for(let i=a*2;i<(a+4800)*2;i++)e+=y[i]**2;loud=Math.max(loud,Math.sqrt(e/9600))}
 while(first<L&&Math.abs(y[2*first])<.2)first++;const to=path.join(ROOT,'assets/sfx',name+'.wav');if(fs.existsSync(to))fs.copyFileSync(to,to.replace(/\.wav$/,'.before.bak'));await run(['-v','error','-y','-f','s16le','-ar',String(SR),'-ac','2','-i','-',to],{input:buf});
 console.log(`Saved assets/sfx/${name}.wav: ${(L/SR).toFixed(2)} s, hit after ${(first/SR*1000).toFixed(0)} ms, loudest tenth of a second ${db(loud).toFixed(1)} dB.`);if(db(loud)<-20)console.log('NOTE: thin sound (one short peak). A deeper copy with --pitch 0.7 or a little --room 0.3 gives it weight.')}catch(e){console.error('Problem: '+e.message);process.exit(1)}
