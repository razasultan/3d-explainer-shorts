# Sound design for moving machinery

Start with narration and listen for the ends of words. Keep a continuous source for the physical environment, then place short sounds for contact, pressure, switches and impacts. Leave room for the second sound when contact and locking are separate. See [voice and sound](voice-and-sound.md) for licensing, cue preparation and user-supplied music.

With no source recording, use [procedural sound](procedural-sound.md) to create a timeline-length bed and cue individual events. The following ambience command is an alternative for processing a supplied recording.

For a steady cleared recording in the project folder, add this property to review.json.

```json
{
  "ambience": {
    "source": "audio/air.wav",
    "name": "room",
    "keys": [[0,0.5,1],[0.4,1,1.05],[0.8,0.3,0.7],[1,0.5,1]]
  }
}
```

Each key uses a fraction of the full timeline, gain and playback rate. Include both endpoints. Match first and last values for a loop. Use a steady source shorter than the video. Run `npm run ambience -- topic` after timing. This creates sfx/room.wav. Add `{"at":0,"name":"room","vol":0.06}` once in the first line's sfx array. In a non-looping project audio starts after the cover. The mixer normalizes each effect's peak, so use vol to control mix level and keys to shape relative loudness.

The command crossfades a repeating sample and integrates a varying playback rate. For a loop it distributes the remaining phase over the duration. If the reported rate correction is large, use a shorter source. This tool is for ambience. For a musical beat use the kit's loop command with authorized music. Never synthesize a replacement for a promised user track without permission.

Compare individual line levels against the effects. If consonants disappear, lower the competing layer first. Check the assembled export for true peak, integrated loudness, silences and the seam. Meter readings do not establish intelligibility.
