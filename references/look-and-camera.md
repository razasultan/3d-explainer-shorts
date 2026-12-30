# Look and camera

## Default look: dark, shiny, sharp
Use this for every new Short unless the user asks for another look. It lives in `engine/shiny.js`; `examples/power-cut/` shows it with people, `examples/cable-wheel/` shows it on metal and paint up close, `examples/close-camera/` shows everything together: start there.
- **Colours:** a bit darker than feels natural. Grey-blue walls, one or two strong colours on the hero (yellow frame, red brake, teal wheel). Take them from `COL`. Pale walls and pale paint look cheap.
- **Surfaces:** brushed steel, polished steel (`P.chrome`, for shafts and rollers), glossy paint with a clear coat, polished wood and concrete.
- **Light panels:** shiny parts do not mirror the scene, they mirror five light panels, as in a photo studio: a small warm one above (bright spots), a tall thin one beside the camera (long lines along pipes and edges), a cold one behind the hero (bright edge), a weak one below, a weak one behind the camera. They turn with the camera, so the hero is always lit well.
- **Warm against cold:** warm main light, cold edge light, dark background. For a close-up of metal or paint raise the shine: `mood(0,1,{shine:2.2})`.
- **Edges:** every machine part has rounded edges that catch the light (`B.box` does this).
- **Light:** `mood(day, power)` inside `shot(t)`; `rim(...)` keeps an edge of light on the hero at night. Lamps in the picture are real lamps: when the power fails, they go off.
- **Few things, much detail:** three or four objects per place, each built well. Bolts with washers, hoses with metal ends, gauges, levers, springs: `engine/detail.js`. Nothing big may be one flat colour.
- **Wear:** specks, rust on iron and chips in the paint come with the material. New machine: `mood(d,p,{wear:.2})`, old one: `wear:1`.
- **A lamp for every close-up:** one warm on one side, one cold on the other, within 1-2 m of the part. A soft `halo` on every lamp in the picture. Haze and dusk behind the outlines.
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
**Default: one endless path, close to the parts, that never stops.** `engine/path.js` does the curve. Example: `examples/close-camera/`.
- **Close:** usually 1.5-3 m from a life-size part, often nearer. At least half of the points closer than 3 m. Something in the foreground may pass the lens.
- **Never still:** a new point about every second, at the latest after 2.5 s. The camera slows down on the key word, it does not stop.
- **Leaning:** 2-10 degrees in almost every picture, into the turn. Leave `roll` out and `path()` does it.
- **On the word:** give the points a time with `when('s3','lever')`, not a number. Then the camera still fits after a new voice.
- **Travel fast, look slowly.** Long ways (along a train, up a tower) take 1-2 s with motion blur. That replaces a cut.
- **Travel with the hero:** fix the points to the thing that moves (`on`), or keep the hero at the origin and move the world past it.
- Every point needs a subject. Check the way between two points as well: no empty wall, nothing the camera flies through.
- Wide pictures are the exception: one at the start of a new place, 1-2 s.
- Shake only on a real impact (`hits`).
- The last picture flows into the first at the same speed, so it loops.
- For water, ships and terrain with the older kit, single shots are fine: one shot = one move = one purpose, fast start, soft landing (`out(u,2)`).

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
- Faces must be readable on a phone: bring the camera to 1-2 m for the key reaction.
- At work they wear work clothes: `dress()` in `engine/clothes.js` (reflective vest, cap or helmet, gloves, radio). Hands that work hold something: `hold()`.
- They look at a thing before they reach for it, and the face changes before the machine does.
- Mix skin, hair and clothes (`actor({i})`). Never a real person's likeness, no known characters, no talking face unless the story needs one.
