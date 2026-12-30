---
name: 3d-explainer-shorts
description: Create or revise a vertical 3D explainer Short from a topic using a local Three.js studio. Use for scripts, fact checks, approval sheets, animated explainers, narration sync, captions, offline procedural sound effects, MP4 delivery and publishing copy.
---

# 3D Explainer Shorts v2

Build a 60–90 second vertical Short unless the user specifies another duration. Put the viewer in charge of a real problem. Each solution exposes the next constraint. Default to one continuous shot with a seamless replay, dark reflective surfaces and people who react. The camera stays close to the parts (1.5-3 m), never stops, leans a little and has its points on spoken words. Adapt to the user's brief.

Read the task and existing approvals before starting. Resume at the requested stage. Ask for the topic only when a new episode has none. Approval to prepare stills does not authorize animation. A paid take requires approval of its own cost. Respect the user's chosen stopping point even when later tools are available.

## Setup

Work in a writable copy of the kit. Use Node 18 or newer, Chrome or Edge with 3D graphics and FFmpeg with subtitles. Run `npm install`, `npm run check` and start `npm start` in the background. See [SETUP.md](SETUP.md) for problems. If channel.json still says My Channel, ask once or use the channel name already supplied. No shell is needed to draft text.

Before the first episode, sample [the ship reference](examples/lift-a-ship/finished-short.mp4) and read its script.json and scenes.js. **Start from [close-camera](examples/close-camera/scenes.js):** the default camera, detail level, clothes and hands in one small scene. Study [power-cut](examples/power-cut/scenes.js) for people and [cable-wheel](examples/cable-wheel/scenes.js) for surfaces. For moving subjects, mechanisms or a continuous loop, study [the train handoff](examples/runaway-train/CLAUDE.md), its sheet and its scene code. Learn from the methods. Write original words and models.

Read [production commands](references/production-quality.md) for the automated route. Use [the studio](references/tool.md) for manual recording and project file formats. Keep project names and story assumptions out of shared modules.

## Workflow

1. **Research and script.** Read [story](references/story.md). Check each factual number against a reliable live source. Keep a linked fact list and soften or omit unsupported claims. Plan about 10–11 lines with a picture, an action and a spoken cue for each.
   **Approval 1.** Show the exact script, tagged voice text, fact list and any voice cost. Wait for approval.
2. **Project and narration.** Create the project once. Read [voice and sound](references/voice-and-sound.md). If authorized, use one take per ID in voice/ and save real word alignment in voice/words.json when available. Otherwise proceed with provisional timing. Run retime. Never retry a paid request to recover a missing file. Check its status and retrieve the original take.
3. **Stills.** Read [look and camera](references/look-and-camera.md), [engine](references/engine.md) and [visual inspection](references/visual-inspection.md). Pose a key moment per line. Set still cues and two full-size choices in review.json. Generate and inspect the numbered sheet and full-size PNGs. Fix weak compositions.
   **Approval 2.** Show the sheet and two stills. Wait for approval before animating.
4. **Motion and sound.** Follow [camera choreography](references/camera-choreography.md), [continuity](references/scene-continuity.md), [character performance](references/character-animation.md) and [sound design](references/sound-design.md) as applicable. Mark critical events and cuts in review.json. Inspect every line at intervals of 0.75 seconds or less and frame by frame around marked actions. Check contact, facial reactions, occlusion and continuity. Correct defects and inspect again, at least two rounds, until a round finds nothing. Record nothing before that.
   Always prefer suitable, licensed real recordings. For The World Manual, all 29 current [offline presets](references/procedural-sound.md) are approved for preview and final use when a recording is unavailable. Skip repeat approval for those presets. Follow [voice and sound](references/voice-and-sound.md) for other effects and paid services.
5. **Preview.** After new audio, retime, recheck all affected poses, refit sound and rerun caption checks. Record preview clips and assemble the half-size MP4. Run verify against the export. Inspect its pages, captions, labels and transitions. Watch the loop test three times with sound. Use [the quality checklist](references/quality-check.md). Repair and rebuild any affected part before showing it.
   **Approval 3.** Share the preview and cover prompt. State missing audio or any listening limitation. Wait for preview approval.
6. **Full quality.** After approval, record the full clips. Keep the approved preview. Recheck changed material and time-sensitive facts.
   **Approval 4.** Only on the user's explicit request assemble the final video. Verify the actual final export, inspect every report and repeat the loop test. Deliver the local file and disclose any remaining exceptions.
7. **Publishing.** Use [publish](references/publish.md) for ready-to-paste copy. The user publishes the video.

## Boundaries

- Use the kit's Three.js code for 3D. No AI video clips. Use neutral language, fictional people, no real-person likeness, copied characters, flags or logos.
- Do not ask for, handle or store passwords or API keys. Get approval for anything that costs credits or money. Use cleared audio and respect supplied music choices.
- Back up working files. Never delete user files or upload project media. Local rendering retries are limited to one per failed scene. After a second failure, diagnose the cause.
- Report measured progress and specific unresolved problems in the user's language. Never claim to have watched, heard or verified something you could not inspect.
