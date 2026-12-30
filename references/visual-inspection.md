# Direct the review before recording

Create review.json beside script.json. This example assumes two line IDs, door and latch. Substitute actual IDs and spoken words. The file is optional. A missing still cue falls back to the middle of the scene. The default full-size picks are the first and last scenes. A single-scene example has one distinct still.

```json
{
  "full": ["door", "latch"],
  "stills": {"door": 1.15, "latch": "clicks"},
  "events": {"door": ["turn", 1.4], "latch": ["clicks"]},
  "cuts": {"door": [1.25]}
}
```

Numbers are seconds from the start of that line. Strings are the first occurrence of a spoken token, ignoring case and punctuation. Use seconds for repeated words. Keep cuts synchronized with the cuts exported by the scene. For an endless shot omit cuts. Enter critical events for every release, impact, handoff and reveal. Review the [train configuration](../examples/runaway-train/review.json) for a larger example.

1. Before animation, judge the numbered contact sheet for readable scale, silhouette, expression, composition and alternating viewpoints. Inspect the two full-size PNGs at actual pixels. Show them to the user.
2. After approval, inspect samples at most 0.75 seconds apart, the start, middle and last frame, plus every frame from five before through five after each marked event within the line. Inspect both adjoining lines for events on boundaries. Page labels give line, global frame and seconds. Use `npm run inspect -- topic door latch` after a correction.
3. Check captions after every retime. The command renders the caption layer on black at 540×960 in batches and measures the visible lettering in a strip around captionTop. It flags margins below 20 pixels by default, contact with strip edges and spoken intervals without visible text. Pass a different reference-pixel margin as a second argument. Blank pauses are counted separately. Read the actual export for contrast, word accuracy, accents and collisions with hands or faces.
4. Verify each export. Pages include one sample every two seconds, first and last frames of lines, declared cuts and label intervals. Use index.json to locate the source frame. Verify black frames, freezes, missing audio, silence, frame count, dimensions, frame rate, peak and integrated loudness. Inspect abrupt changes at joins. A deliberate cut may cause a warning.
5. For a loop, watch the last and first three seconds three times with sound. Short clips use half their duration per side. Compare the seam's mean brightness change to its neighbors and inspect the reported audio boundary. Listen for chopped consonants, unintended beats or clicks. If listening is unavailable state that limitation.

Record defects with a frame number, cause, correction and comparison. Repair the camera, blocking, caption cue or timing in source. Repeat the affected stage before delivery.

## What to ask of every picture
What is the subject, and is it clear at once on a phone? Does something block it or pass through the lens? Is it the thing that the spoken word names? Will a caption (1380-1560 px) or a label cover a face or the event? Is there a stretch of empty wall between two camera points?

Write the list first, then fix all of it, then inspect the corrected lines again. **At least two rounds.** A first round without a single find means that nobody looked closely. Nothing is recorded before a round finds nothing.
