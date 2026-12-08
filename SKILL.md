---
name: void-atlas-episode
description: Make a Void Atlas space-documentary episode (English + 繁中) from a story and images in Documents/AI/Atlas/epN: script, ComfyUI MiniMax H3 clips, hook, overlays, thumbnails, publish kit, Shorts.
---

# Void Atlas episode pipeline

The user runs the YouTube channel **Void Atlas** (@VoidAtlasDocs) with an English version and a Traditional-Chinese version of every episode. Episodes are ~6–8 min cinematic space documentaries made from Gemini still images animated in the user's own ComfyUI (MiniMax H3 image-to-video with built-in narration), then edited with canvas overlays. The user writes in Traditional Chinese mixed with English; reply in that style.

## Where things live (user's Mac, reached through the device bridge)
- Channel folder: `/Users/sandy/Documents/AI/Atlas/` — one folder per episode: `ep1`, `ep2`, … (`images/`, `shorts/`, scripts, finals, thumbnails, publish kit all go inside the episode folder).
- **Reusable scripts** are in this repo's `scripts/` folder and mirrored on the Mac in `Atlas/_pipeline/`. Stage them into the container first:
  `ep_script_example.py` (scene JSON format), `build_jobs.py` (splits narration into ≤15 s clips, chains ≤2 per shot), `comfy_runner.js` (ComfyUI template + job runner), `join.py`, `cues.py`, `broll4.py` (hook B-roll cuts), `engine4.js` + `render_ep4.js` (overlay renderer), `sfx4.py`, `thumb/thumb_ep4.js`, `shorts/cards.js` + `shorts/compose.py`, `fonts/`, `sfx/boom.wav`, `sfx/whoosh.wav`.
  Paths inside are hard-coded to `/home/claude/ep4/...` and `/home/claude/render/...`: copy to `/home/claude/epN/` and update the paths (comment every change: `// CHANGE (EPn): …`).
- Container setup if missing: `npm i canvas` (point the `require` paths at it), Noto Sans/Serif CJK TC fonts (`fonts-noto-cjk`), ffmpeg.
- ComfyUI: `http://192.168.50.160:8188/` in the user's own Chrome (always Claude in Chrome, never the built-in browser).

## 1. Story review → script
When the user drops `story.md` + images in `Atlas/epN`, review before generating:
- **One throughline / one question** the whole episode answers. Proven formats: "8 Most Terrifying X" countdown (#8→#1 with threat bars) or a chaptered journey (PART 1–10) that follows one object.
- Avoid repeating topics from earlier episodes; if overlapping, frame it as a sequel.
- **Every scene needs one real, checkable fact** (number, year, mission). Search to verify. Mark speculative scenes "imagine…" and show a SCENARIO chip on screen. Fix bad science (e.g. glowing "energy cracks" from tides).
- Hook line in the first 3 s; end with subscribe CTA + tease of next episode.
- Write EN and ZH narration per scene (EN ~100–120 words, ZH ~180–220 chars). In ZH say "記得訂閱我們的頻道" (MiniMax mispronounces "Void Atlas").
- Match each scene's `desc` to what the **actual image** shows (images are often mislabeled — look at them). Save `EPn_script_v2.md` (evaluation, script, sources, missing-image Gemini prompts) and wait for the user's OK.
- Gemini image prompt style: `Cinematic sci-fi documentary wide shot of …, dramatic rim lighting, high detail, 16:9, no text or watermarks.`

## 2. Generate clips in ComfyUI
1. Build `epN_script.json` (see `ep_script_example.py`: id, image, title_en/zh, desc, moves, tone, sfx, en, zh) → `python3 build_jobs.py` → `jobs_en.json`, `jobs_zh.json`.
2. Resize images to 1280×720 with PIL (PIL output also strips EXIF rotation — node-canvas would otherwise load some JPEGs sideways).
3. Open ComfyUI in a new tab, make sure the **MiniMax H3 (Image to Video)** workflow is loaded, paste `comfy_runner.js` (settings: 0.4 MP, Turbo LoRA 8 steps, LoRA 1.0, no last frame).
4. Upload images + job JSONs through the hidden `#heartup` input (file_upload tool, ≤3.8 MB per call), POST images to `/upload/image` with `subfolder=epN`, then `__runSet('epNen', jobs, {imgDir:'epN/', outDir:'video/epNen/'})` and the same for zh.
5. Speed ≈ 6–7 min per clip (≈70 clips ≈ 7–8 h). Tell the user to keep the Mac awake and the ComfyUI tab open (chained clips are launched from the tab). Download and check the first clip; schedule a `send_later` check-in for when it should finish.

## 3. Download → assemble
- Download outputs from the page (`/view?...type=output` → blob → `<a download>`), **≤18 files per javascript call** (45 s timeout), into `~/Downloads/epN{en,zh}_<name>.mp4`; stage them (≤50 files/call).
- `join.py`: normalise to 1280×720 30 fps, insert a 3.6 s muted **title plate** after the hook, concat, write `clips_L.json`.
- **Hook (first ~15 s) — this is what keeps viewers:**
  - 6–8 fast B-roll cuts synced to narration words (`broll4.py`, cue regexes per language), each with punch-zoom + shake + RGB glitch slices + short soft white flash.
  - Word slams ("NO SUN." "NO SUNRISE."…), a spinning counter for big numbers, cinematic letterbox bars, "VOID ATLAS · CLASSIFIED FILE NN" + blinking ● REC.
  - Brown-noise drone under the hook, soft boom on each cut, rising tone into a big boom on the title slam (shock ring + subtitle).
- Body overlays (`engine4.js`): chapter card ("PART n" / "第 n 章") or #N + threat bar for countdowns; per-scene fact chips, big number punches ("20 : 1", "×68", "> 300 °C"), REAL/SCENARIO labels, distance/info panel top-right, karaoke captions (EN 5-word groups, ZH phrase groups, key words amber), outro subscribe button. Check a stills sheet (`STILLS=… BGIMG=… node render_…`) before the full render.
- Full render both languages in parallel (~25–30 min on 2 cores, run in background and poll every ≤9 min). Then SFX mix (`sfx4.py`: whoosh on each chapter card) + `loudnorm=I=-14:TP=-1.5:LRA=11`.
- To change only the opening later: render `0 20` seconds and splice with the existing render instead of re-rendering everything.

## 4. Deliver
- Names: `VoidAtlas_EPn_<Title>_EN.mp4`, `VoidAtlas_EPn_<中文>_ZH.mp4` in `Atlas/epN/`.
- Files >25 MB: SendUserFile first, then `device_commit_files` with the returned `fileUuid` (≤400 MB). Small files: stagedPath under `/mnt/user-data/outputs/`. Never ship an mp4 split into raw chunks through outputs — the first chunk gets rewritten; if chunking is unavoidable, prefix each chunk with 16 bytes and strip with `tail -c +17` on the Mac, then verify md5.
- The Mac disk can be nearly full: check `df -h` on the mounted folder before big writes.

## 5. Thumbnails (`thumb_ep4.js`) — the title and cover follow ONE channel pattern
Every episode uses the same pattern (see EP1–EP4 on the channel):
- **Title:** `<N> <Most Terrifying X / Stages of X> (#<N> <Hook>)` — e.g. "8 Most Terrifying Objects in Space (#1 Could End Reality)", "8 Most Terrifying Things in the Deep Ocean (#1 Could Reach Our Coasts)", "10 Stages of a Planet With No Sun (#10 Could Be Alive)". Countdowns put the hook on #1; chaptered "Stages" episodes put it on the last stage. ZH follows the same shape, e.g. "沒有太陽的星球，會經歷的 10 個階段（第 10 個，可能有東西活著）".
- **Cover = the title's (#N …) hook, in 2 lines:** line 1 white starting with "#N" ("#1 ERASES", "#1 ORBITS A", "#10 COULD BE"), line 2 amber `#FAC775` ("REALITY", "DEAD STAR", "ALIVE"). Bebas Neue 170–200 px top-left (ZH: Noto Sans CJK 900, e.g. "第10階段 / 可能有生命").
- One hero image filling the frame (scene that matches the hook), dark gradient from the left. No extra circles or insets.
- 3 rounded mini cards bottom-left with white border and amber Bebas "#N" labels (#8 #7 #6 for countdowns, or the stage numbers they show).
- 1280×720 JPEG < 2 MB; make EN + ZH.

## 6. Publish kit (`EPn_publish_kit.md`)
For each language: title (same pattern as the cover — see §5), description (hook paragraph → 🔔 subscribe line with `https://www.youtube.com/@VoidAtlasDocs?sub_confirmation=1` → chapter timestamps starting 0:00 → "real science in this episode" sources → AI-use note → closing subscribe reminder → hashtags), tags, AI use: Yes. **Always include a subscribe reminder** in every title/description written for the user.

## 7. Shorts (`shorts/cards.js` + `compose.py`)
5 vertical Shorts from the strongest scenes (full scene ≤58 s, start after the title card flash). Give each a title (ends with `#shorts`) and description with a subscribe line and "watch the full video". Suggest posting one per day at 12 PM, strongest last.
