// Everything a scene needs to know about its line: SHOT (line id), DUR (seconds), TOTAL (frames), at('word', n) = second at which the nth such word is spoken.
const Q=new URLSearchParams(location.search);export const PROJECT=Q.get('project'),SHOT=Q.get('shot');
const tl=await (await fetch(`/p/${PROJECT}/build/timeline.json?${Date.now()}`)).json();
export const SEG=tl.segments.find(s=>s.id===SHOT);if(!SEG)throw new Error('No line "'+SHOT+'" in the timeline. Run "Update timing" first.');
export const DUR=SEG.dur+SEG.pad,TOTAL=SEG.f1-SEG.f0;
const clean=s=>s.toLowerCase().replace(/[^\p{L}\p{N}'-]/gu,'');export const WORDS=SEG.words.map(x=>({w:clean(x.w),a:x.a,b:x.b}));
export const at=(w,n=0)=>{const m=WORDS.filter(x=>x.w===clean(w));if(!m[n])throw new Error(`Word "${w}" (no. ${n}) is not spoken in line ${SHOT}. Spoken: ${WORDS.map(x=>x.w).join(' ')}`);return m[n].a};
// One endless shot over all lines: T0 = second at which this line starts in the whole video, END = length of the video, when('s3','motor',0) = second of a word in the whole video.
// Let the world and the camera depend on (T0+t)%END only; then every clip continues the one before it and the last one runs into the first.
export const T0=(SEG.f0-tl.segments[0].f0)/30,END=(tl.frames-tl.segments[0].f0)/30;
export const when=(line,w,n=0)=>{const s=tl.segments.find(x=>x.id===line);if(!s)throw new Error('No line '+line);const m=s.words.filter(x=>clean(x.w)===clean(w));if(!m[n])throw new Error(`Word "${w}" (no. ${n}) is not spoken in line ${line}`);return (s.f0-tl.segments[0].f0)/30+m[n].a};

export const timeline=tl;
