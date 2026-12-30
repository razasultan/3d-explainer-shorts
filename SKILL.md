---
name: 3d-explainer-shorts
description: Makes a complete vertical 3D explainer video (YouTube Short, Reel, TikTok) from one topic - script, voice text, three.js scenes, captions, sound, final MP4 and publish text. Use for realistic 3D "how does it work" videos.
---

# 3D Explainer Shorts

One input: **a topic**. Output: a finished 9:16 video, 60-90 s, in which "you" must solve a real problem step by step inside a realistic 3D world.

**Default look for every new Short:** dark, shiny, sharp, with people who react (`references/look-and-camera.md`, examples `examples/power-cut/` and `examples/cable-wheel/`). **Default form:** one endless shot that loops.

The bar for story and pace is `examples/lift-a-ship/finished-short.mp4`. Its script and scene code are in the same folder. Watch or sample the video, and read `script.json` and `scenes.js`, before making the first one.

## Setup (do this yourself, once)
Help for problems: `SETUP.md`.
The kit must sit in a normal folder on the user's computer. If you are reading this from an installed skill, copy the whole folder to a place the user can open, and work there.
1. Needs Node 18 or newer, and Chrome or Edge with 3D graphics.
2. Run `npm install`, then `npm run check`. Fix what it reports.
3. Start `npm start` in the background. The studio is http://localhost:4600.
4. If `channel.json` still says "My Channel", ask for the channel name once and save it.

If you cannot run commands on a computer, say so. You can still do steps 1-3 below as text.

## Workflow
Stop at the four marked approvals. Do everything else without asking.

1. **Research and story.** Read `references/story.md`. Check every number against a good source and keep a short fact list. Write 10-11 lines plus the picture for each.
   **Approval 1:** show the script, the voice text with its tags, the fact list, and what the voice will cost.
2. **Project.** `npm run new -- <name>`. Put the lines into `projects/<name>/script.json` (format in `references/tool.md`).
3. **Voice.** Read `references/voice-and-sound.md`. Never voice before approval 1. One file per line: `projects/<name>/voice/<id>.mp3`, plus `voice/words.json` if the service gives word times. Without a voice yet, keep going: the tool estimates the timing.
4. **Stills sheet.** Read `references/look-and-camera.md` and `references/engine.md`. Build one still per scene, at its key moment, and put all of them on a single sheet in story order, numbered. Add two stills at full size, so the user can judge the sharpness. Look at it yourself first and fix weak framing. No animation yet.
   **Approval 2:** show the sheet. The user says which pictures to change. Fix those and show the sheet again until the user agrees.
5. **Scenes and sounds.** Animate the approved pictures in `projects/<name>/scenes.js`. Clean raw sounds with `npm run sound`; cut the music to the video with `npm run loop`. Check stills of every scene, at 3 or more moments, before recording.
6. **Preview.** Record half-size previews, build the preview video, and look at frames of the finished file (`references/quality-check.md`). Fix what is wrong.
   **Approval 3:** the user watches the preview in the studio. Say that you cannot hear, so they must check voice and music. Give them the cover prompt.
7. **Full quality.** After approval, record all scenes at full quality.
8. **Final video.** **Approval 4: only when the user asks for it.** Then check the finished file.
9. **Publish text.** Write it from `references/publish.md`. The user uploads the video. You never do.

## Rules that always hold
- Facts first. If a claim has no good source, soften it or cut it. Recheck anything time-sensitive on the day of the final video.
- Neutral tone. No sides in conflicts or politics.
- No invented or AI-made likeness of a real person. No logos, no copied characters, no flags on covers.
- Learn from other videos' methods. Never copy their wording, shots or models.
- Ask before anything that costs money or credits. Never ask for, type, copy or store API keys or passwords.
- Use only music and sounds the user may publish.
- Everything 3D is three.js code in this kit. No AI video clips for scenes.
- Keep a copy before changing a file that already works. Never delete the user's files.
- Reply in the user's language, in plain words. Give times from measured speed, not guesses.
