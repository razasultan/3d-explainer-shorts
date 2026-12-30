# Look and camera

## Default look: dark, shiny, sharp
Use this for every new Short unless the user asks for another look. It lives in `engine/shiny.js`; `examples/power-cut/` shows it with people, `examples/cable-wheel/` shows it on metal and paint up close.
- **Colours:** a bit darker than feels natural. Grey-blue walls, one or two strong colours on the hero (yellow frame, red brake, teal wheel). Take them from `COL`. Pale walls and pale paint look cheap.
- **Surfaces:** brushed steel, polished steel (`P.chrome`, for shafts and rollers), glossy paint with a clear coat, polished wood and concrete.
- **Light panels:** shiny parts do not mirror the scene, they mirror five light panels, as in a photo studio: a small warm one above (bright spots), a tall thin one beside the camera (long lines along pipes and edges), a cold one behind the hero (bright edge), a weak one below, a weak one behind the camera. They turn with the camera, so the hero is always lit well.
- **Warm against cold:** warm main light, cold edge light, dark background. For a close-up of metal or paint raise the shine: `mood(0,1,{shine:2.2})`.
- **Edges:** every machine part has rounded edges that catch the light (`B.box` does this).
- **Light:** `mood(day, power)` inside `shot(t)`; `rim(...)` keeps an edge of light on the hero at night. Lamps in the picture are real lamps: when the power fails, they go off.
- **Detail near the camera:** buttons, handles, bolts, brackets, seams. Nothing big may be one flat colour.
- **Sharpness:** previews are half size and always look softer. Show the user two stills at full size (`ss=1&n=20`) when they judge the look.

## One hero
- One object gets most of the detail and is on screen in at least half of the shots. The rest is simpler and out of focus.
- The hero fills 50-90% of the frame. Wide shots are short.
- What makes it look real: bright worn edges, dark contact where things touch, rust and stains, bolts, small dents, things in many sizes scattered around the contact point. The part kit does the edges and the wear.

## Two worlds
For water, terrain and ships there is the older kit (`engine/sets.js`, `look()`), also in two versions:
- **Real world** (`look({dir:[...]})`): daylight, low warm sun from the side, cool shadows, haze. For hooks, scale, emotion and the ending.
- **Model stage** (`look({studio:true})`): dark blue room, cut-open model, coloured water. For explaining how it works. Cut things open and show the inside.
- Use both. Go from real to model when a question is asked.

## Camera
- One shot = one move = one purpose: push in to show evidence, pull back to reveal scale, top view for layout, side cutaway for the inside.
- Fast start and soft landing (`out(u,2)`). The move ends on the key word.
- A new shot or a clear event every 3-5 s. Never a still frame.
- Keep the camera low, near the ground or the water. It makes the hero huge.
- No shake, except a short one on a real impact or in a fall.
- Best for "how does it work": **one endless shot**. One machine grows part by part, the camera travels on one path, and there are no hard cuts (see `engine.md`).
- The last picture flows into the first at the same speed, so it loops. First and last frame must not be identical, or one picture shows twice.

## Movement
- Cause and effect must be visible: the valve opens, then water moves, then the ship rises.
- Every key event lands on its spoken word: use `at('word')`, never a fixed time.
- Give a big event time. A fall needs 3-4 s on screen, even if the voice has to pause for it: first a wide shot, then close to the faces.
- Heavy things start slowly and settle. Dropped things bounce or shake a little.

## Text on screen
- Captions are automatic. Keep the hero out of the caption area at 1380-1560 px from the top (of 1920).
- At most one extra label at a time, in the top part: one number (counter), one short tag (sticker) or a date (chip).
- One measurement drawn on the object itself (`dim`) is stronger than a label.

## People
Use `engine/people.js`. People show what the machine means for them: calm, then scared, then relieved.
- They never stand still. Breathing, looking around and blinking are built in (`calm`).
- When something happens they react within 0.2 s: `falling`, `scared`, `relief`, `jolt`. Change over with `blend(a,b,k)`.
- Faces must be readable on a phone: bring the camera to 4-5 m for the key reaction.
- Mix skin, hair and clothes (`actor({i})`). Never a real person's likeness, no known characters, no talking face unless the story needs one.
