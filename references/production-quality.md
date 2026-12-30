# Production commands and approval evidence

Use a working copy of the kit. From its root run `npm install`, `npm run check` and `npm start`. Keep that process running. Use another terminal in the same folder for commands. Set the same PORT in both terminals if 4600 is busy. Chrome is tried first, then Edge. Set BROWSER_CHANNEL to chrome or msedge to select one, or BROWSER_PATH to the program file of another Chromium. Without a graphics card set SOFT_3D=1 and expect it to be very slow. The kit supplies playwright-core and uses your installed browser. The browser scripts permit requests only to the loopback studio.

Replace topic with the project name. Run each stage separately, respecting SKILL.md approvals. Run `npm run new -- topic` only for a new project. Each command resolves projects before examples. Avoid reusing an example name.

| Stage | Command | Evidence |
|---|---|---|
| Time script and voice | `npm run retime -- topic` | Previous timeline snapshot, retime.json, timeline.json and labels.ass |
| Still approval | `npm run contact-sheet -- topic` | Numbered sheet and PNGs in build/stills-* |
| After still approval | `npm run inspect -- topic` | Motion pages and frame index in build/motion-* |
| Caption safety | `npm run check-captions -- topic` | caption-check.json, including unsafe frames and missing intervals |
| Original effects | `npm run synth -- topic` | [Procedural WAV auditions](procedural-sound.md) in build/synth-* |
| Optional ambience | `npm run ambience -- topic` | New project effect using a supplied recording |
| Half size | `npm run record -- topic preview` then `npm run preview -- topic` | Scene clips, 540×960 preview |
| Review | `npm run verify -- topic preview` | QA JSON, frame sheets and loop test when enabled |
| After preview approval | `npm run record -- topic full` | 1080×1920 clips |
| Only on explicit final request | `npm run final -- topic` then `npm run verify -- topic final` | Final MP4, review pages and measurements |
| Repeat a loop test | `npm run verify-loop -- topic final` | Loop metrics and three repetitions in final-repeat.mp4 |

## Recover without paying again

Recording uses the current local timeline and the browser's scene API. Each line opens separately so modules using SHOT work too. The recorder samples five times per preview frame and twelve per full frame before the scene's fast multiplier. Progress is printed every ten seconds during recording. A hung capture is closed after two minutes without progress. One retry uses a fresh page. If it fails again, correct the first error and rerun the same command. No speech or music service is called by these tools.

Append line IDs to inspect or record. For example, `npm run record -- topic preview door latch --force` replaces only those clips. A valid full clip already satisfies preview quality. Forcing a preview over it requires a new full capture before final assembly. Old clips and replaced exports are saved under their respective history directories. Inspection folders are unique. Keep disk space for those copies. Archive a working project separately before source edits.

The entire camera path may depend on any line's voice. Changed boundaries, spoken timestamps or a changed scene module mark affected clips stale. Legacy clips without a signature need a new capture once. After changing shared imports, assets or engine code, force the affected lines. Avoid concurrent edits or two recorders on one project. Rerun retime after recording changes, inspect cues again, rebuild ambience and refit the supplied music. Run recording and assembly separately. Preview assembly stops on a missing or stale clip. Check every line in the studio.

Review the reports under build. A failed check exits nonzero. Warnings require a decision, for example intentional silence in a picture-only preview. Retain the report, explain exceptions and inspect the affected frames. A clean report cannot establish physical plausibility, performance, factual accuracy or listener comfort. See [visual inspection](visual-inspection.md).
