# Quality check

Follow [production commands](production-quality.md) and [visual inspection](visual-inspection.md). Before a recording, review the samples every 0.75 seconds, and all frames around each marked event. Repeat after changing voice files or camera timing. Keep the report and compare the affected frames after repairs.

## Stills
- [ ] The user has approved the stills sheet (one picture per scene) before any animation

Before recording, also check:
- [ ] The strange thing is in frame 1
- [ ] Something moves in every shot; no shot starts still
- [ ] The key event lands on its word
- [ ] The hero is large and sharp; nothing blocks the camera
- [ ] Nothing passes through walls, floats or pops in
- [ ] Neighbouring scenes differ in layout and camera
- [ ] Default look: darker colours, shiny steel and paint, no big flat pale surface
- [ ] The hero has a bright line along its edges and stands out from the background; no black side, no pale blue floor
- [ ] People: pupils visible also with wide eyes, no hand or elbow through a wall or a face, clothes closed at the waist, nobody frozen
- [ ] The model is right: directions of force, order of steps, sizes next to each other

## Preview, after building
Take a frame every 2 s, plus each label and each cut, and look at them.
- [ ] Captions are readable and cover nothing important
- [ ] One label at a time; numbers match the voice
- [ ] Last frame leads into the first: play the last 3 s and the first 3 s three times in a row, picture and sound
- [ ] The music file is as long as the video (cut it again with `npm run loop` after a change in length)
- [ ] Every rejected sound is gone from all scenes
- [ ] Length 60-90 s, or a good reason for more

## Final file
- [ ] 1080x1920, 30 fps, length equals the timeline
- [ ] No black frames: `ffmpeg -i final.mp4 -vf blackdetect -an -f null -`
- [ ] No unexpected silence: `-af silencedetect=n=-50dB:d=1`
- [ ] Loudness about -14 LUFS, true peak below -1 dB: `-af ebur128=peak=true`
- [ ] Time-sensitive facts rechecked today
- [ ] The user has listened once with sound
