// Everything a scene needs to know about its line: SHOT (line id), DUR (seconds), TOTAL (frames), at('word', n) = second at which the nth such word is spoken.
const Q=new URLSearchParams(location.search);export const PROJECT=Q.get('project'),SHOT=Q.get('shot');
const tl=await (await fetch(`/p/${PROJECT}/build/timeline.json?${Date.now()}`)).json();
export const SEG=tl.segments.find(s=>s.id===SHOT);if(!SEG)throw new Error('No line "'+SHOT+'" in the timeline. Run "Update timing" first.');
export const DUR=SEG.dur+SEG.pad,TOTAL=Math.round(DUR*30)+4;
const clean=s=>s.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu,'');export const WORDS=SEG.words.map(x=>({w:clean(x.w),a:x.a,b:x.b}));
export const at=(w,n=0)=>{const m=WORDS.filter(x=>x.w===clean(w));if(!m[n])throw new Error(`Word "${w}" (no. ${n}) is not spoken in line ${SHOT}. Spoken: ${WORDS.map(x=>x.w).join(' ')}`);return m[n].a};
