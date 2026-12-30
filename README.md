# 3D Explainer Shorts v2

[Production commands](references/production-quality.md)  /  [Claude's train walkthrough](examples/runaway-train/CLAUDE.md)  /  [The finished train Short](https://youtube.com/shorts/yqdOMd7awng) (public from 1 January 2027)  /  [Still sheet](examples/runaway-train/sheet.jpg)

**Offline sound effects.** Run `npm run synth -- --demo` to audition the built-in generator. Use any of 29 presets directly in script.json or [write a layered recipe](references/procedural-sound.md). The train example now synthesizes all ten of its effects locally. No samples or service account are required. Always prefer suitable, licensed real recordings. The World Manual has approved all 29 current presets as fallbacks for previews and finals.

V2 adds camera paths, moving-subject tracking, timing maps, headless recording, caption checks and export review. The studio still works in a normal browser. Run npm install again after upgrading. Existing clips without v2 timing signatures need a fresh recording. Keep your previous master and original projects.

Give an AI tool **one topic** and make a finished vertical 3D explainer video with it: script, three.js scenes, captions, sound, final MP4 and upload text. Works with Claude Code, Codex and similar tools that can run commands in a folder.

**Example:** [examples/lift-a-ship/finished-short.mp4](examples/lift-a-ship/finished-short.mp4), "How do you lift a ship 26 metres without a pump?"

## What you need
- **Node.js** (LTS), and **Chrome or Edge**
- **An AI tool** that works in a folder on your computer
- **A voice:** your own recording, or a service such as ElevenLabs
- **Music** you are allowed to publish. None is included.

three.js and ffmpeg are installed for you.

## Quick start
1. Install Node.js from https://nodejs.org (LTS version).
2. Press **Code → Download ZIP** and unzip it, or clone this repository.
3. Windows: double-click `Start-Windows.bat`. Mac and Linux: run `sh start.sh`. The studio opens at http://localhost:4600.
4. Open the folder in your AI tool and send:

> Read SKILL.md and make a Short about: **how a lighthouse was moved without breaking it**

Full guide with every tool, step by step, and fixes for common problems: **[SETUP.md](SETUP.md)**

## How it works
| Step | Who |
|---|---|
| Facts, script and voice text | AI, then **your OK** |
| Voice | you, or your voice service |
| 3D scenes and preview | AI, then **your OK** |
| Full-quality recording | your computer |
| Final video | when **you ask** for it |
| Title, description, tags | AI |
| Upload | always you |

## The look
Every new video starts with the same look: darker colours, shiny steel, paint and wood, and people with faces who react to what happens. The last picture runs into the first, so the Short repeats without a gap. The light is set up like in a photo studio and follows the camera, so metal and paint always catch it. The camera is one smooth path that stays close to the parts and never stops. Small examples: `examples/close-camera/` (start here), `examples/power-cut/` (people) and `examples/cable-wheel/` (metal and paint).

## It checks itself
Before recording, the AI looks at every scene in small steps and corrects what is wrong. After building, `npm run verify` looks for frozen or black pictures, jumps between clips, a visible loop, silence and captions too close to the edge. You get the preview after that.

## Good to know
- A new subject needs new 3D models, which the AI writes as code. The result depends on how good your AI tool is.
- On a laptop without a graphics card, a 113 s video took about 50 minutes to record at full quality.
- This is a young project. If something fails, open an issue with the exact message.

## Inside
- `SKILL.md`: the workflow the AI follows
- `references/`: story, look and camera, engine, voice, checks, publishing
- `engine/`, `tool/`, `web/`: 3D engine, video tool and studio
- `template/`: the starting point for a new video

## Licence
Code and instructions: [MIT](LICENSE). The example video and the font have their own terms, see [LICENSES.md](LICENSES.md).
