# Feature tour video

`hakobot-demo.mp4` on the website is recorded from a dev build with a fictional store ("Demo Home US", operators
小林 / 小周 / 阿杰); no real data. The seed's dates end the day before `DEMO_TODAY` (default 2026-12-27).

From `D:\DownLoad\HakoBot` (source `.hakobot-dev/env.sh` first):

1. Start a hidden dev app on an empty profile, with sign-in off:
   `ORCA_BACKGROUND_LAUNCH=1 HAKOBOT_LICENCE_DEV=off ORCA_FRESH_PROFILE_DIR=<empty dir> pnpm dev:fresh`
   A first start shows English until the Chinese catalog is in; give it about 40 seconds before reloading.
2. Choose "稍后设置" on onboarding, then seed: `node ../HakoBot-releases/video/seed-demo-store.mjs`
   and `node ../HakoBot-releases/video/seed-demo-patrol.mjs`. The store seed gives each product its own
   operators, first ad order and head freight, restock rules and stock outside Amazon, and 60 days of store
   totals for the dashboard. To start over, use a new empty profile, or run `node ../HakoBot-releases/video/reset-demo-store.mjs` (demo profile only: it removes every store), then
   seed both again.
3. For the canvas segment, start the stand-in material service in another terminal,
   `node ../HakoBot-releases/video/mock-material-service.mjs` (needs ffmpeg; it makes images, image edits and
   short zoom videos from `demo-stand.jpg`, so no paid call), then connect it:
   `node ../HakoBot-releases/video/seed-demo-canvas.mjs`. The seed turns on its image, image-edit and video
   models as the defaults. Set `HAKOBOT_VIDEO_PROFILE=<the profile dir>` for the steps below. The first canvas
   drafts are scripted through `hakobot canvas mcp`; in the material part the real Canvas assistant builds the
   flow (nodes, prompts, arrows) from one command, so it uses the AI account (Claude Code), and the tour then
   presses each node's 生成, which calls the model service:
   - Create the bot once: Bots › 新建 bot › 浏览模板 › 画布助手 › 使用模板… › Claude · Sonnet › 创建.
   - A source run starts the canvas tool as `hakobot-dev`, which must be on the app's PATH. Without changing
     the system PATH, put a `hakobot-dev.cmd` in a folder that runs `node <repo>/out/cli/index.js %*` with
     `ORCA_USER_DATA_PATH=<the profile dir>`, and start step 1 with that folder first on `PATH`.
   - The CLI the canvas tool runs must be current: `pnpm build:cli` after canvas tool changes.
   - The assistant builds in about a minute; the tour records it as a time-lapse.
4. Check the targets: `DRY=1 TOUR_UNTIL=canvas node ../HakoBot-releases/video/tour.mjs <frames dir>` walks the
   business part without the AI account (it does approve one action; reset and reseed afterwards). `TOUR_FROM=canvas`
   records only the canvas segment, into `<frames dir>/partial.mp4`.
5. Record in two halves, so a slip in one does not cost the other (about 3 and 6 minutes; each needs a new
   frames dir, which is emptied first): `TOUR_UNTIL=canvas node ../HakoBot-releases/video/tour.mjs <dir a>`, then
   `TOUR_FROM=canvas node ../HakoBot-releases/video/tour.mjs <dir b>`. Join their `partial.mp4` files:
   `ffmpeg -f concat -safe 0 -i list.txt -c copy silent.mp4` (`list.txt`: one `file '<path>'` line each).
   `TOUR_FROM=canvas TOUR_UNTIL=material` records only the canvas part before the AI turn. Without either
   variable the whole tour is recorded in one go.
6. Music (original, composed in code, so no licence; upbeat light electronic, 118 BPM):
   `node ../HakoBot-releases/video/make-music.mjs music-raw.wav <video seconds>`,
   then `ffmpeg -i music-raw.wav -af "highpass=f=35,lowpass=f=16000,loudnorm=I=-16:TP=-1.5:LRA=9" music.wav`
   and mux it without re-encoding the picture: `ffmpeg -i silent.mp4 -i music.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart hakobot-demo.mp4`.
   The website plays it muted; its Sound on button turns the music on.
7. Poster: `ffmpeg -ss 6 -i hakobot-demo.mp4 -frames:v 1 -q:v 3 hakobot-demo-poster.jpg`
