// Loads one scene of a project, shows it, and records it when the address has ?auto=<sub-frames>.
import {Q,film,info,FPS} from './engine.js';import {PROJECT,SHOT,TOTAL,DUR,SEG,WORDS} from './ctx.js';
const m=await import(`/p/${PROJECT}/${SEG.scene}`);if(typeof m.shot!=='function')throw new Error(`${SEG.scene} has no scene for line ${SHOT}`);
Object.assign(window,{TOTAL,DUR,SHOT,WORDS});film(m.shot,m.cuts||[],m.fast||(()=>1));
const ts=(Q.get('t')||'0').split(',').map(Number);renderT(ts[0],2);window.ready=true;info.textContent=`${SHOT} ready · ${TOTAL} frames`;document.title=SHOT+' ready';
if(ts.length>1)await sheet(ts,+(Q.get('n')||6));
if(Q.get('auto')){const L=(Q.get('list')||SHOT).split(','),i=L.indexOf(SHOT);await new Promise(r=>setTimeout(r,400));await record(SHOT,+Q.get('auto'),TOTAL,Q.get('kind')||'preview');if(i>=0&&i<L.length-1){const u=new URL(location.href);u.searchParams.set('shot',L[i+1]);location.href=u.href}else{document.title='ALL DONE';info.textContent='ALL DONE. You can close this tab.'}}
