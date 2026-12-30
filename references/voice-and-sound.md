# Voice and sound

See [continuous ambience](sound-design.md) for the v2 effect workflow. After replacing takes, update their matching word times and run retime. A line with draftSeconds in script.json uses that duration in seconds only while no audio or aligned times are available.

## Voice
- `channel.json` names the voice. The reference voice is ElevenLabs "Liam - Energetic, Social Media Creator" on eleven_v4, played at 1.12x. The tool does the speed-up (`tempo`) for free, so never pay again just for pace.
- Use the voice service through the user's own connected account or app. If there is none, give the user the voice text to paste, and tell them the file names: `s1.mp3`, `s2.mp3` and so on.
- **Show the exact voice text and the cost first. Voice only after a yes.** One take per line.
- Tags that work: [curious] for questions, [confident] for reveals, [matter of fact] and [thoughtful] for explaining, [warmly] for a close, [upbeat] for lists. [amused] or [impressed] at most once.
- Avoid: [excited], [dramatically], [mischievously], [softly], [whispers], [intrigued]. They sound fake or lose the viewer.
- Write numbers and years as words in the voice text. At most one "..." per line.
- Word times: if the service returns them, save `voice/words.json` as `{"s1":{"words":[{"text":"You","start":0.08,"end":0.16}, ...]}}` with the original times of the file. Without it the tool estimates from the pauses. That is good enough for captions, but check key moments.

## Music
- One steady track with a pulse and the same energy from start to end. No dark "investigation" music. The tool sets the level and lowers it under the voice.
- Where to look first: free libraries such as Pixabay, searched by use ("engineering", "explainer", "technology background"). Offer 3-5 links with length and description, and let the user listen and choose. Skip tracks marked "Content ID Registered" (the shield on Pixabay): YouTube may put a claim on the video. Check the mark again on upload day.
- A music service only if the user wants it. Say the price first. One track, not several.
- For a loop (`"loop": true`), cut the chosen track on the beat: `npm run loop -- <project> <track>`. It finds the tempo, picks bars that fit together and saves a file exactly as long as the video. Do this last, when the voice and the timing are fixed, and again after every change in length.
- Fit the music to the story. The command prints the level of every bar. Put the loud bars under the building part, and quiet bars under the danger and the moment the light goes out: `--bars 8-47,0-2,4-7`. Best start: the bar after a short break in the track, so the last words fall into the break and the first picture lands on the hit.
- Without that command the tool still runs any track in a circle, with a 2 s blend. That is fine for calm music without drums.

## Sound effects
1. Always look for a suitable real recording first. Check supplied files and shared recordings, confirm usage rights and choose the best fit for the action.
2. If no suitable recording is available, use the [offline generator](procedural-sound.md). The World Manual has listened to and approved all 29 current presets for previews and finals. Do not ask for another audition or per-episode approval for these presets.
3. For an effect the presets cannot cover, seek a suitable recording. Get explicit cost approval before using any paid service. The preset approval does not cover new presets, paid generation, narration or music.

Approved presets are `click`, `switch`, `latch`, `lock`, `clang`, `impact`, `thud`, `knock`, `glass`, `step`, `whoosh`, `whip`, `hiss`, `hydraulic`, `brake`, `scrape`, `motor`, `turbine`, `engine`, `rail`, `wind`, `underwater`, `surf`, `rumble`, `rain`, `bubbles`, `splash`, `gravel`, `crackle`.

- Identify generated effects in the preview notes. Keep the normal preview and final approval steps. Replace any effect the user rejects.
- Prepare one version per sound first. Ask before spending credits on another take.
- Prompt for one sound, not a scene: material, action, room. "Heavy steel brake wedges bite a steel rail, harsh screech to a dead stop, close-mic, concrete shaft".
- A service often gives one thin voice or a flat middle. Layer it: copies at other pitches make a group; a rising volume makes a fall.
- Things that move, fail or scare need a sound: the fall, the brake, the light going off, the people.
- Start each file exactly at the hit, and end it with a soft fade: `npm run sound -- <file> <name>`. Give a thin sound weight with a deeper copy (`--pitch 0.7`) or a small room (`--room 0.3`). Measure loudness against the voice, and lower a sound that shares its moment with another.
- One sound per kind of event, not one "metal hit" for everything: a cabin hitting a block, a brake closing on a wheel and a clamp catching a thin rope are three sounds.
- If a file holds several hits, cut them apart (`--skip`, `--len`), or the extra ones clang into the next words.
- When the user rejects a sound, replace it in every scene, not only where they noticed it. Then send one short clip with all the places in a row, numbered, with the voice and without music.
- Move rejected files out of `assets/sfx/` and `assets/music/` into a folder `rejected/`, so nobody picks them again. First check that no other project uses them.
- Two sounds on one moment: keep one leading, or both turn to mud.
- Few and quiet: fewer than 8 in 20 s. Whoosh on a cut or a big move, impact when something heavy lands, click for a valve or a number. Never one on every word, no meme sounds.
- `vol` is about 0.25-0.45 for short recordings. Beds and generated sounds start lower: about 0.06 for a bed, 0.12 for a contact.
- You can't hear. Say so, and ask the user to check with headphones.
