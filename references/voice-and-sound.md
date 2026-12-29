# Voice and sound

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
- For a loop (`"loop": true`) the tool runs the music in a circle without a fade. It is smoothest when a whole number of bars is as long as the video: length = bars x 240 / bpm.
- The user supplies it, or a music service makes one track after the user agreed to the price. Check that it may be used on YouTube, and avoid tracks registered with Content ID.

## Sound effects
- Order of choice: a real recording that fits (Pixabay and similar, check the licence); a sound made by a service such as ElevenLabs for exact events (a brake on steel, a falling cabin, a gasp); a neutral whoosh. No cheap synthetic "cinematic" hits.
- One version per sound first, not four. Ask for the price once, then for more only if the user doesn't like it.
- Prompt for one sound, not a scene: material, action, room. "Heavy steel brake wedges bite a steel rail, harsh screech to a dead stop, close-mic, concrete shaft".
- A service often gives one thin voice or a flat middle. Layer it: copies at other pitches make a group; a rising volume makes a fall.
- Things that move, fail or scare need a sound: the fall, the brake, the light going off, the people.
- Start each file exactly at the hit, and end it with a soft fade. Measure loudness against the voice, and lower a sound that shares its moment with another.
- Two sounds on one moment: keep one leading, or both turn to mud.
- Few and quiet: fewer than 8 in 20 s. Whoosh on a cut or a big move, impact when something heavy lands, click for a valve or a number. Never one on every word, no meme sounds.
- `vol` is about 0.25-0.45.
- You can't hear. Say so, and ask the user to check with headphones.
