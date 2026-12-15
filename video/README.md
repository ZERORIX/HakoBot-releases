# Feature tour video

`hakobot-demo.mp4` on the website is recorded from a dev build with a fictional store ("Demo Home US"); no real data.

From `D:\DownLoad\HakoBot` (source `.hakobot-dev/env.sh` first):

1. Start a hidden dev app on an empty profile:
   `ORCA_BACKGROUND_LAUNCH=1 ORCA_FRESH_PROFILE_DIR=<empty dir> pnpm dev:fresh`
2. Choose "稍后设置" on onboarding, then seed: `node ../HakoBot-releases/video/seed-demo-store.mjs`
   and `node ../HakoBot-releases/video/seed-demo-patrol.mjs`
3. For the canvas segment, start the stand-in image service in another terminal,
   `node ../HakoBot-releases/video/mock-image-service.mjs` (it answers with `demo-stand.jpg`, so no paid
   call), then connect it: `node ../HakoBot-releases/video/seed-demo-canvas.mjs`. Set
   `HAKOBOT_VIDEO_PROFILE=<the profile dir>` for the steps below: the tour plays the canvas assistant through
   `hakobot canvas mcp`, so no AI account is used.
4. Check the targets: `DRY=1 node ../HakoBot-releases/video/tour.mjs <frames dir>`; `TOUR_FROM=canvas` records
   only the canvas segment, into `<frames dir>/partial.mp4`.
5. Record (about 15 min): `node ../HakoBot-releases/video/tour.mjs <frames dir>`
6. Poster: `ffmpeg -ss 6 -i hakobot-demo.mp4 -frames:v 1 -q:v 3 hakobot-demo-poster.jpg`
