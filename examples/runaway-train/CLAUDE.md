# How the runaway train Short was built

Claude, use this as a worked example when the next subject involves moving parts, a person operating a machine or a camera that travels between locations. The transferable lesson is to decide exactly what the viewer has to see at each word, then inspect that moment in motion. A beautiful frame at the middle of a line can hide a problem five frames away.

## Start with the evidence

- Watch [the finished Short](https://youtube.com/shorts/yqdOMd7awng) (public from 1 January 2027) and look at [the numbered sheet](sheet.jpg). To study the motion without sound, run the inspect command below. The sheet was rendered from this v2 example. The newer kit lighting and frame clock can produce small differences.
- Read [script.json](script.json) in parallel with [scenes.js](scenes.js). Compare caption text, spoken text, counters, effect cues and the moments in [review.json](review.json).
- [demo.json](demo.json) preserves the trimmed durations and word offsets from the original production. There is no account information, audio or paid API request in the example. Voice files, third-party sound assets and the private final master stay with the creator.
- Original delivery was a 1080 × 1920 MP4, 30 fps, 2,606 frames, about 86.87 seconds. Eleven separate voice takes drove one continuous shot. Segment files made repairs economical. They are not editorial cuts.

From the kit root after installation, keep npm start running and use a second terminal.

```sh
npm run retime -- runaway-train
npm run contact-sheet -- runaway-train
npm run inspect -- runaway-train s4 s7
npm run synth -- runaway-train
npm run check-captions -- runaway-train
```

This replays an existing example without spending credits. Run inspect without IDs for every line. Record and assemble a preview using [the production commands](../../references/production-quality.md). The ten rt_ effects are generated locally from [effects.json](effects.json). The archived motion study stays silent. A deliverable final requires authorized narration. Keep the example intact when starting a different story. Create a new project with its own references, models, timings and cues.

## Why the story moves

The episode reconstructs a historical Ohio incident. It explains the crew’s actions in this incident. The opening gives the viewer an impossible job. A train is pulling 47 cars with nobody at the controls. The answer unfolds through physical constraints. Put the camera where each constraint becomes visible. The final lever explanation hands the viewer back to the original problem.

| Start in seconds | Line | Question the picture answers | What to protect |
|---|---|---|---|
| 0.00 | s1 | Who is controlling the train? | Start on the power handle. Pull back until the empty seat reads clearly. |
| 7.37 | s2 | Why is it still moving? | Show the brake shoe pressing on the rotating wheel. Keep the contact edge visible as sparks rise. |
| 13.87 | s3 | Why are the cars not braking? | Move to the loose hose. Separate the brass opening from the dark underframe. |
| 21.83 | s4 | Where can more brakes come from? | Travel over the cars, settle on the siding couplers, show separation, then reveal the second engine. |
| 29.27 | s5 | How can the driver see past the hood? | Establish the obstruction before moving close enough to read the signaler's eyes and raised hand. |
| 35.07 | s6 | How close are the vehicles? | Use flying corn as a distance cue and lower the lens to the open jaw. |
| 41.70 | s7 | How can fast vehicles touch gently? | Keep both jaw faces in the same frame. Show the small relative speed, contact and separate lock action. |
| 49.73 | s8 | Why apply the brake gently? | Follow the engine to the driver. Track the hand through the lever movement and show concentration. |
| 56.60 | s9 | Where does the energy go? | Move from wheel and winding to current path to resistor grid. Make the grid heat after current flows. |
| 66.97 | s10 | How does the crew finally stop the train? | Travel forward, establish the crossing, show boarding, then follow the hand closing the throttle. |
| 76.80 | s11 | Why was the throttle open? | Let the supervisor step back. Reveal the control and replay the mistaken input. End on the original camera path. |

The on-screen counters settle at the numbers being spoken. The date appears after the face clears the label area. The ending “And now…” leads into “You have to stop…” on the next play. Think through the sentence across the boundary before polishing the image.

## Build one spatial model

In scenes.js find the declarations for R, cabZ, bed, road(), gap(), update() and poseAt(). The origin stays near the front locomotive. Positive Z points toward the pursuit engine. The model uses a repeated car spacing of 14.6 scene units and R = 47 × 14.6. Those are staging choices. Do not present model dimensions, camera travel or shortened event times as researched measurements.

The first engine, cars, couplers and chasing engine share positions in this coordinate system. The landscape cycles around the camera. The integral of a changing speed drives road travel and wheel rotation, so braking changes both. Repeated scenery and hidden faraway cars reduce draw work. The passing and closing distances are compressed for storytelling. The traction motor is a simplified cutaway. The boarding motion is staged and compressed too.

Keep the pursuit engine on a lateral offset until the siding transition. Use gap(t) to control its longitudinal displacement. Two vehicles can have large ground speeds and a very small closing speed. Showing both jaw faces against fast-moving track makes that distinction visible. Avoid simulating a high-energy collision just because the speed counter is high.

## Direct the camera

The original project used a custom cyclic cubic Hermite path. V2 extracts it into [camera-path.js](../../engine/camera-path.js). K appends a row of numeric channels. FP places a pose relative to the front cab. tail places it relative to the rear car. chaseK adds the pursuit engine displacement. Each row specifies time, eye, aim, field of view, roll, aperture, shadow extent, ambient occlusion and follow weight.

Adjacent slopes share a tangent. Opposing slopes flatten at a reversal. Wrapped neighbors make the last move flow into the first. Sample poses directly from absolute time. Avoid incremental camera motion because subframe rendering and still review can evaluate time in any order. [subject-tracking.js](../../engine/subject-tracking.js) adds the same displacement to camera position and aim. This keeps the subject framed as it moves. Reserve small decaying impulses for moments of contact.

Use a wide traveling view to establish distance, then reduce camera speed before contact. On the siding I added poses before, during and after the word “uncouple.” I also placed local warm and cool lights near the jaws. At the second coupling I kept the lens centered between the steel faces as the gap collapsed. The first release and later lock need opposite movements that remain easy to distinguish.

## Make the actors respond

The actor rig comes from engine/people.js. crew(), operator() and perform() assign separate roles. The signaler looks and gestures toward the action. The driver leans and reaches. The supervisor boards, reaches the control, pulls it back and steps away. Small changes in eyes, brow, mouth and head direction communicate effort. Use brief, asynchronous blinks.

For the lever, calculate hand position from the same angle and radius used by the control. The model switches a glove into the grip pose near contact. Verify there is one visible hand at each point. Check approach and release from the actual moving camera, including wrists, elbows and face clearance. For the boarding beat inspect foot support and weight transfer. This is a stylized procedural rig, with no identifiable person.

## Time the performance to the real take

The first picture pass lasted 2,600 frames. Its camera keys used these exclusive boundaries.

```text
0 216 423 675 909 1102 1303 1564 1786 2059 2347 2600
```

The eleven Liam takes changed the boundaries even though the total changed by only six frames.

```text
0 221 416 655 878 1052 1251 1492 1698 2009 2304 2606
```

For example, the motor sequence now begins at frame 1698, almost three seconds earlier than the provisional frame 1786. A uniform stretch of the whole movie would miss that beat. Map authored keys within each line using [animation-timing.js](../../engine/animation-timing.js). Use real spoken cues directly for release, tap and lock. Do not remap those a second time. The live set tracks the corresponding rows by identity so an unrelated pose with the same numeric time cannot be mistaken for a spoken cue.

The original production used one approved expressive Liam take per scene, no re-generation. Its script uses tempo 1. Word times came from the provider. The project keeps digit captions separate from spoken number phrases and removes expression tags from captions. In v2 demo timing is only a fallback in the absence of real audio. When replacing audio, use matching voice/words.json or archive old alignment so the kit can estimate from pauses. Set aside demo.json when rewriting the example.

Check action timings on the new clock. In this production the release was near 23.9 seconds, the tap near 48.3, the lock near 49.1 and the throttle cue near 74.7. Recheck the next word too. A hand that starts on time can still arrive late.

## Layer the sound

The original used a user-cleared freight rumble, shaped for an enclosed cab, open track, deceleration and idle. Short effects carried air, brake friction, the lever and the two separate coupling sounds. I lowered the sustained rumble and spot effects after comparing their levels with each voice line. The final included narration and effects. No music file was supplied.

### Recreate the action with v2’s offline generator

The example uses a new procedural interpretation of the original sound design. The rail layer creates paired wheel contacts. A lower engine layer remains audible when wheel motion stops. Fractional keys reduce the rail level inside the cab, slow the pulses during braking and return to the opening values for replay. If narration timing changes substantially, move the fractional keys to match the new braking and stopping cues.

The first steel contact combines clang and impact. The later lock combines a pin and a smaller delayed latch. Keep those events on separate spoken cues. For another topic reuse the acoustic relationships and choose the corresponding materials. See [the recipe guide](../../references/procedural-sound.md). To hear one layer in isolation, run `npm run synth -- runaway-train rt_lock` and inspect the new build/synth-* folder.

The reusable [ambience tool](../../tool/ambience.mjs) provides a simpler gain and rate envelope with loop closure. Supply an authorized source. It does not reconstruct the original sound bed. Fit any authorized music after the last timing change. Measure the encoded file. The original delivery measured about −15.3 LUFS integrated and −4.3 dB true peak. Use the kit’s level targets for new work. Have a person listen before release.

## What failed and how it was fixed

| Symptom | Correction | Evidence to inspect |
|---|---|---|
| The engine hood hid the empty seat | Shift the opening orbit and hold the reveal | The seat is clear when the voice says nobody is inside. |
| The siding release was too fast | Add a short approach and departure around contact, then light both faces | Frame-by-frame sheet at uncouple and a normal-speed replay. |
| The closing jaws drifted off screen | Follow the moving reference and aim into the gap | The viewer can see both parts before, during and after contact. |
| A body panel covered the resistor grid | Reposition the cutaway and lift the lens toward the heat | Current appears before the visible heat rise. |
| The supervisor's helmet filled the frame | Step back along the cab rather than crossing the lens | Review the entire exit in the final voice pass. |
| The date overlapped the face after retiming | Anchor the label to the spoken year with a short offset | Check the first visible label frame as well as its midpoint. |
| Two valid clips failed validation | Use f1 − f0 from the rounded global frame boundaries | s5 requires 174 frames and s7 requires 241. Rounding each duration separately added a frame to both. |

## Approval and delivery practice

The still sheet established the art direction. Motion review exposed timing and obstruction errors. A scratch preview allowed the user to judge the camera before buying narration. Real voice alignment required another review. The original recorder used a single shared page with time offsets. The v2 recorder loads each line independently to support projects that branch on SHOT. It uses the kit's encoder and local studio. Local retries never contact a voice provider.

Inspect the full movement at 0.75-second intervals or closer. Mark events in review.json. Inspect adjacent frames at every join. Check caption margins across the full duration, sample the actual export every two seconds and at each label and declared cut, and play the seam three times. Review levels, peak, silence, black frames and freezes. Save the original working version before changing source. Fix a defect at its cause, render only what changed when safe, then verify the assembled video again.

For a new episode, keep the same discipline and replace the mechanism, world coordinates, blocking, reference boundaries, cues and factual research. The example's 47-car layout, colors, camera speed and sound names belong to this story.
