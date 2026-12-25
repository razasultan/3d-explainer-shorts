# 3D Explainer Shorts

Give an AI tool one topic and get a finished vertical 3D explainer video: script, three.js scenes, captions, sound, final MP4 and upload text. Works with Claude, Codex and similar tools that can run commands in a folder.


This folder makes finished 3D explainer Shorts. You give an AI one topic, and it does the rest with you: script, 3D scenes, captions, sound, final video and upload text.

## What you need
- A Windows, Mac or Linux computer, and Chrome or Edge
- Node.js, the LTS version: https://nodejs.org
- An AI that can work in a folder on your computer: Claude, Codex, Cursor or similar
- A voice: your own recording, or a voice service such as ElevenLabs
- Music you are allowed to publish. None is included.

## How to start
1. Download or clone this repository.
2. Open the folder in your AI tool.
3. Send one message:

> Read SKILL.md and make a Short about: **how a lighthouse was moved without breaking it**

Change the topic to yours. That's all.

The AI stops three times for your OK: the script, the preview and the final video. It never uploads anything.

## See it first
- `examples/lift-a-ship/finished-short.mp4` is a finished Short made this way.
- To open the studio yourself: double-click `Start-Windows.bat`, or run `./start.sh` on Mac and Linux.

## Good to know
- Recording needs the computer awake and the recording tab open. On a laptop without a graphics card, a 113 s video took about 50 minutes at full quality.
- A new subject needs new 3D models, which the AI writes as code. That's the biggest part of the work.

## More
- `SKILL.md`: the full workflow the AI follows
- `references/`: story, look, engine, voice and checking rules
- `LICENSES.md`: what is included and who made it
