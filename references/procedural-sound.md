# Create sound effects locally

Always prefer a suitable, licensed real recording. When none is available, The World Manual has approved all 29 current presets for preview and final use without another audition. See [the approved list and sound policy](voice-and-sound.md#sound-effects).

The synthesizer computes mono 44.1 kHz PCM in Node. It never requests an API, model, sound library, browser or microphone. The normal studio still uses FFmpeg for the finished mix. This is a set of acoustic models and controls. A text description must first be translated into a recipe by the agent.

## Choose the physical event

Identify the material, action, mass, distance and timing. Check for a suitable real recording before choosing a preset below. Run `npm run synth -- --list` for descriptions and default lengths. Run `npm run synth -- --demo` for a 16-sound audition reel, individual WAVs and index.json under build/synth-*. The demo shortens long sounds for comparison.

| Model | Presets | What to listen for |
|---|---|---|
| Damped resonances | click, switch, latch, lock, clang, impact, thud, knock, glass, step | Short contact, then a material-specific decay or second mechanical contact |
| Air and friction | whoosh, whip, hiss, hydraulic, brake, scrape | Changing air pressure, sliding contact or rough squeal |
| Continuous motion | motor, turbine, engine, rail, wind, underwater, surf, rumble | How fast the mechanism moves and how enclosed it sounds |
| Scattered events | rain, bubbles, splash, gravel, crackle | The spacing, density and size of small independent contacts |

Place a preset directly in a line's sfx array. The kit resolves the time from the caption words.

```json
"sfx": [{"name": "click", "at": "release", "vol": 0.12}]
```

For a custom effect, add effects.json beside script.json. Give the recipe a descriptive name. Use that name in the sfx array instead of a preset. The mixer resolves project recordings first, then project recipes, shared recordings and finally implicit presets. That means a matching file in project/sfx wins. If a recipe would mask a suitable shared recording, select the recording explicitly or place a copy in the project’s sfx folder. An unknown cue fails with its name so the agent can repair it locally.

## Example recipes

```json
{
  "hatch": {
    "duration": 1.15,
    "layers": [
      {"preset":"thud","pitch":0.8,"gain":1},
      {"preset":"latch","at":0.065,"pitch":0.68,"gain":0.55},
      {"preset":"hiss","at":0.14,"duration":0.84,"gain":0.19,"seed":5}
    ]
  },
  "dive": {
    "preset": "underwater",
    "duration": "timeline",
    "loop": true,
    "seed": 21,
    "keys": [[0,0.3,1],[0.2,0.9,0.8],[0.7,0.62,0.65],[1,0.3,1]]
  },
  "small_stones": {"preset":"gravel","duration":0.7,"pitch":1.5,"rate":1.7},
  "relay": "switch"
}
```

The hatch is one contact with several physical components. A later pressure release that has its own spoken cue should have its own entry in script.json. Keep line-level volume conservative. Compare the sound with the voice at normal playback speed.

## Audition and integrate

From the kit root run the following with the actual project name.

```sh
npm run retime -- topic
npm run synth -- topic hatch dive
npm run synth -- topic
```

The second command renders selected presets or recipes. The third renders every project recipe plus any directly referenced built-in presets. These are isolated auditions. Each run creates a fresh project build/synth-* directory, preserving originals. No generated WAV needs to be copied into sfx. The preview and final mixer synthesize recipes in memory once per name per mix. Existing project recordings take priority in the actual mix. Changing only effects or cue volumes does not require rendering the 3D clips again.

Use timeline duration for beds. Run retime before auditioning after a voice change. Trigger a timeline bed only once at time 0 in the first line. A non-looping title cover precedes the first line. The mixer trims any overhang at the export boundary. Use the loop check to review the last and first seconds with sound.

## Controls

- **duration** is seconds, 0.04–600, or the string timeline. Single presets have defaults. Layered recipes need an explicit duration. For impacts, duration changes the tail available for decay. Keep enough time for a quiet ending.
- **seed** is an integer. Repeating a recipe reproduces the waveform on the same runtime. Change the seed for a second variation without changing the action. Use separate recipe names for variations.
- **pitch** ranges from 0.25 to 3. Lower modal frequencies suggest a larger contact. **brightness** in the same range shapes upper bands or partials. The response depends on the acoustic model.
- **rate** ranges from 0.1 to 3. It affects repeated contacts, particle density or machine cycles. A single isolated hit has no repetition rate.
- **keys** are increasing [fraction, gain, rate multiplier] triples spanning 0 through 1 for the continuous and air models. Gain is 0–3 and rate multiplier is 0.05–3. Use gain to shape relative loudness during an event. Match both endpoint values on a loop.
- **loop** crossfades a short preroll across the boundary. Use continuous textures for loops. For a layered loop, set loop on the parent and let every layer run the full duration, with no offset or individual duration.
- **layers** accepts up to 16 presets. Each may specify a local delay in seconds with at and relative gain from 0 to 4. Set pitch, seed, brightness, rate and keys on the individual layers. The mixer normalizes each effect’s peak, so change the script cue's vol for its overall level.

## Adapt to a different subject

For a stone bridge, combine a low thud with late gravel. For a pump, combine motor and a quiet underwater bed, then cue a separate valve hiss. For a switchboard use one compact switch and a delayed latch. For an aircraft vary the rate of turbine and the level of wind independently. Treat silence as an option when a motion has no audible cause.

Use [the train recipes](../examples/runaway-train/effects.json) for a timeline-length two-layer bed and discrete contacts. For an existing cleared recording, use [sound design](sound-design.md). The generator is intended for effects and textures. It cannot deliver intelligible speech, an exact field recording or a music track. Keep supplied narration and music separate.
