# 3D Explainer Shorts v2

Read [SKILL.md](SKILL.md) fully before production. It is the shared workflow for Claude Code, Codex and other coding agents. Respect existing approvals and user limits. Ask for the topic only when a new episode lacks one. For kit maintenance, work on the requested tools and run the relevant tests.

Use the current folder as the kit root. Check Node, FFmpeg and the local studio. The browser scripts drive the installed Chrome or Edge with Playwright. Follow [production-quality.md](references/production-quality.md) for commands, evidence and recovery. If automated browser capture is unavailable, the studio links in [tool.md](references/tool.md) remain available.

- Keep every topic-specific detail inside its project. New tools take a project name. Use segment IDs and timeline frames, never assume eleven lines, a particular runtime, a cover, a voice provider or a train.
- Save the approved version before edits. Preserve working files and the user's recordings. No publication, external file transfers, credit use or new takes without the corresponding user permission.
- Always prefer suitable, licensed real recordings. For The World Manual, all 29 current [offline presets](references/procedural-sound.md) are approved fallbacks for previews and finals. Do not request approval again for those presets. Preserve supplied recordings and follow [voice and sound](references/voice-and-sound.md).
- Inspect actual pictures, including transitions, event frames and captions. Fix the source and rerun affected checks. Report anything you could not verify.
- Before a proposed release run `npm test`, exercise a second topic, review the staged diff and check for personal files, generated audio, credentials and absolute paths.

For a concrete production walkthrough read [the Claude train handoff](examples/runaway-train/CLAUDE.md). Its timings and model dimensions belong to that episode.
