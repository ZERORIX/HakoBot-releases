# Feature tour video

`hakobot-demo.mp4` on the website is recorded from a dev build with a fictional store ("Demo Home US"); no real data.

From `D:\DownLoad\HakoBot` (source `.hakobot-dev/env.sh` first):

1. Start a hidden dev app on an empty profile:
   `ORCA_BACKGROUND_LAUNCH=1 ORCA_FRESH_PROFILE_DIR=<empty dir> pnpm dev:fresh`
2. Choose "稍后设置" on onboarding, then seed: `node ../HakoBot-releases/video/seed-demo-store.mjs`
   and `node ../HakoBot-releases/video/seed-demo-patrol.mjs`
3. For the canvas segment, start the stand-in material service in another terminal,
   `node ../HakoBot-releases/video/mock-material-service.mjs` (needs ffmpeg; it makes images, image edits and
   short zoom videos from `demo-stand.jpg`, so no paid call), then connect it:
   `node ../HakoBot-releases/video/seed-demo-canvas.mjs`. The seed turns on its image, image-edit and video
   models as the defaults. Set `HAKOBOT_VIDEO_PROFILE=<the profile dir>` for the steps below. The first canvas
   drafts are scripted through `hakobot canvas mcp`; in the material part the real Canvas assistant builds the
   flow (nodes, prompts, arrows) from one command, so it uses the AI account (Claude Code), and the tour then
   presses each node's 生成, which calls the model service:
   - Create the bot once: Bots › 新建 bot › 浏览模板 › 亚马逊运营 › 画布助手 › 使用 (Sonnet is enough).
   - A source run starts the canvas tool as `hakobot-dev`, which must be on the app's PATH. Without changing
     the system PATH, put a `hakobot-dev.cmd` in a folder that runs `node <repo>/out/cli/index.js %*` with
     `ORCA_USER_DATA_PATH=<the profile dir>`, and start step 1 with that folder first on `PATH`.
   - The CLI the canvas tool runs must be current: `pnpm build:cli` after canvas tool changes.
   - The assistant builds in about a minute; the tour records it as a time-lapse.
   If the sidebar has no "自动化" entry, turn the app rail off (`experimentalAppRail: false`) and reload.
4. Check the targets: `DRY=1 node ../HakoBot-releases/video/tour.mjs <frames dir>`; `TOUR_FROM=canvas` records
   only the canvas segment, into `<frames dir>/partial.mp4`.
5. Record (about 15 min): `node ../HakoBot-releases/video/tour.mjs <frames dir>`
6. Music (original, composed in code, so no licence): `node ../HakoBot-releases/video/make-music.mjs music-raw.wav <video seconds>`,
   then `ffmpeg -i music-raw.wav -af "highpass=f=45,aecho=0.8:0.5:47|83:0.22|0.14,lowpass=f=15000,loudnorm=I=-18:TP=-1.5:LRA=11" music.wav`
   and mux it without re-encoding the picture: `ffmpeg -i silent.mp4 -i music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart hakobot-demo.mp4`.
   The website plays it muted; its Sound on button turns the music on.
7. Poster: `ffmpeg -ss 6 -i hakobot-demo.mp4 -frames:v 1 -q:v 3 hakobot-demo-poster.jpg`
