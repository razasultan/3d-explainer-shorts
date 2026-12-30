// Verify local dependencies without downloading assets.
import fs from 'node:fs';import path from 'node:path';import {ROOT,ffmpeg} from './lib.mjs';let bad=0;const line=(ok,t)=>{console.log((ok?'OK       ':'PROBLEM  ')+t);if(!ok)bad++};
line(+process.versions.node.split('.')[0]>=18,'Node '+process.versions.node+' (18 or newer needed)');line(fs.existsSync(path.join(ROOT,'node_modules/three/build/three.module.js')),'three.js installed');try{line(true,'ffmpeg: '+await ffmpeg())}catch(e){line(false,e.message)}
const {synthesize}=await import('./synthesis.mjs');line(synthesize('click').length>0,'Local sound synthesis')
console.log(bad?'\nFix the problems above, then run "npm run check" again.':'\nEverything is ready. Run "npm start".');process.exit(bad?1:0);
