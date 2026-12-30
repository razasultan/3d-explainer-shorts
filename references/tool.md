# Tool

See [v2 production commands](production-quality.md) for recording, contact sheets, timing, verification, backups and recovery.

## Commands
| Job | Command |
|---|---|
| Install and check | `npm install`, `npm run check` |
| Studio at http://localhost:4600 | `npm start` |
| New project | `npm run new -- <name>` |
| Update timing after any text or voice change | `npm run timing -- <name>` |
| Preview video | `npm run preview -- <name>` |
| Final video | `npm run final -- <name>` |
| Cut music to an endless loop, on the beat | `npm run loop -- <name> <track>` |
| List offline effects | `npm run synth -- --list` |
| Audition a local recipe | `npm run synth -- <name> <effect>` |
| Make a raw sound ready to use | `npm run sound -- <file> <sound-name>` |

The buttons in the studio do the same. Files: `projects/<name>/build/preview.mp4` and `final.mp4`. If a player has the old file open on Windows, the new one is saved as `preview-<number>.mp4` or `final-<number>.mp4`; use the newest.

**Loop options:** `--bpm 110` if the found tempo is wrong. `--start 8` starts with that bar. `--bars 8-47,0-2,4-7` sets the order yourself (the first bar is 0; the command says how many bars the video needs). `--name` sets the file name. The result lies in `assets/music/<name>-loop.wav`. A speed change above 1.5% can be heard: take another track or add a little pause.

**Sound options:** `--len 1.2` length in seconds, `--skip 0.5` starts later in the file, `--pitch 0.7` deeper (and longer), `--room 0.3` a small hard room. The result lies in `assets/sfx/<sound-name>.wav`. An older file of the same name is kept as `.before.bak`.

## Scene pages (the studio must be running)
- Look: `http://localhost:4600/web/shot.html?project=<name>&shot=s1&ss=0.4&t=0,2,4&n=4` (`ss` size, `t` seconds, `n` quality)
- Record previews: `...shot.html?project=<name>&shot=s1&ss=0.5&auto=5&kind=preview&list=s1,s2,s3`
- Record full quality: `...shot.html?project=<name>&shot=s1&auto=12&kind=full&list=s1,s2,s3`

The page records the scenes one after another, and its title becomes "ALL DONE". Any browser tool can open these links. Without one, ask the user to press "2. Record previews" or "4. Record full quality" in the studio.

## script.json
```json
{
 "title": "How Do You Lift a Ship 26 Metres Without a Pump?",
 "music": "my-track.mp3",
 "loop": true,
 "lines": [
  { "id": "s1",
    "text": "You have to lift a ship 26 metres. And you can't use a single pump.",
    "voice": "[curious] You have to lift a ship twenty-six metres. [confident] And you can't use a single pump.",
    "scene": "scenes.js",
    "counters": [{ "at": "26", "until": "And you", "to": 26, "suffix": " m", "kicker": "TO LIFT" }],
    "stickers": [{ "at": "single pump", "text": "NO PUMPS", "accent": "NO" }],
    "chips":    [{ "at": "And you", "text": "1914" }],
    "sfx":      [{ "name": "whoosh", "at": "And you-0.1", "vol": 0.28 }] }
 ]
}
```
A counter runs up from 0. For a speed or a temperature give it a close start (`"from": 45, "to": 50`), or a wrong number flashes for a moment.
- `text` is what the captions show. `voice` is what is spoken: numbers in words, plus the voice tags.
- `at` and `until` are words from `text`, with an optional shift in seconds (`"dam+0.3"`). `"end"` also works.
- Counter options: `from`, `prefix`, `suffix`, `decimals`, `len`. All labels: `y` moves them up or down.
- `loop`: the video starts again without a gap. No still cover at the start, 0.05 s after the last word, music in a circle. Recommended. Upload the cover separately.
- Cover without `loop`: `projects/<name>/cover.jpg` becomes the first 10 frames.
- Music lies in `assets/music/` or in the project folder. Sounds lie in `assets/sfx/` or `projects/<name>/sfx/`.
- After a change in text or voice, clips that no longer fit are marked "too old". Record only those again.
