# Setup

## Tools you need

| Tool | What for | Cost |
|---|---|---|
| **Node.js**, LTS version (18 or newer) | runs the kit | free |
| **Chrome or Edge** | draws and records the 3D scenes | free |
| **An AI tool that works in a folder on your computer**: Claude Code, Codex, Cursor or similar | researches, writes the script, builds the scenes | depends on the tool |
| **A voice**: your own recording, or a service such as ElevenLabs | narration | free or paid |
| **Music you may publish**, for example from the YouTube Audio Library or Pixabay | background music | free |

**Installed for you:** three.js (3D), ffmpeg (video and sound) and two sound effects.

**Optional:** an image generator for the cover, Git to download updates, and your own sound effects.

**Computer:** Windows, Mac or Linux. A graphics card helps, but a laptop with built-in graphics works too. Keep about 2 GB free for each video.

## 1. Install Node.js
- **Windows:** download the LTS installer from https://nodejs.org, or run `winget install OpenJS.NodeJS.LTS`
- **Mac:** download the LTS installer from https://nodejs.org, or run `brew install node`
- **Linux:** use your package manager or https://nodejs.org

Then open a **new** terminal and check it: `node -v` must show 18 or higher.

## 2. Get the kit
- **Without Git:** on GitHub press **Code → Download ZIP** and unzip it, for example into Documents.
- **With Git:** `git clone https://github.com/razasultan/3d-explainer-shorts`

## 3. Start it
- **Windows:** double-click `Start-Windows.bat`. If Windows shows a warning, read it and decide for yourself; you can open the file in Notepad first.
- **Mac and Linux:** open a terminal in the folder and run `sh start.sh`
- **Or by hand, on any system:**

```
npm install
npm run check
npm start
```

The first start downloads about 110 MB. `npm run check` says OK or tells you what is missing. Then the studio opens at http://localhost:4600. Keep the terminal window open while you work.

**Test it:** choose the project "lift-a-ship (example)", press **1. Update timing**, then click **s1** in the list. A new tab should show a ship in front of a lock gate.

## 4. Connect your AI tool
| Tool | Install | It reads |
|---|---|---|
| Claude Code | https://code.claude.com/docs/en/setup | `CLAUDE.md` |
| Codex | https://developers.openai.com/codex/cli | `AGENTS.md` |
| Others | see their website | `AGENTS.md`, or tell it to read `SKILL.md` |

Open this folder in the tool and send:

> Read SKILL.md and make a Short about: **your topic**

Web search should be on, so it can check facts.

## 5. Your channel, voice and music
1. **Channel:** open `channel.json` and set the name, the voice and the colours. Your AI can do this for you.
2. **Voice:** the AI gives you the voice text line by line.
   - Own recording or website: save the files as `projects/<name>/voice/s1.mp3`, `s2.mp3` and so on.
   - With a voice service connected to your AI tool, the AI can create them after you agree to the cost.
   - Never paste passwords or API keys into the chat or into these files.
3. **Music:** put the file into `assets/music/` and write its name in `script.json` under `"music"`. For an endless video, run `npm run loop -- <name> <track>` first; it cuts the track on the beat to the length of the video.
4. **Cover:** save it as `projects/<name>/cover.jpg`. The AI writes a prompt for it.

## If something goes wrong
| Problem | Fix |
|---|---|
| "node" is not recognized | Install Node.js, then open a new terminal or restart the computer |
| `npm run check` reports a problem with ffmpeg | Run `npm install` again. If it still fails, install ffmpeg yourself and run the check again |
| "Port 4600 is busy" | The studio is already open at http://localhost:4600, or another program uses the port |
| The scene stays on "loading" or says 3D graphics are switched off | Type `chrome://restart` in the address bar (`edge://restart` in Edge), or restart the computer |
| Recording stops | Keep the computer awake and leave the recording tab alone. Don't open a second scene tab |
| A clip is "too old" | The text or voice changed. Press the record button again; it records only what is needed |
| No sound effects | Run `npm run synth -- --demo`, check the cue names and see [procedural sound](references/procedural-sound.md). |
