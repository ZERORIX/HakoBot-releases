# Feature tour video

`hakobot-demo.mp4` on the website is recorded from a dev build with a fictional store ("Demo Home US"); no real data.

From `D:\DownLoad\HakoBot` (source `.hakobot-dev/env.sh` first):

1. Start a hidden dev app on an empty profile:
   `ORCA_BACKGROUND_LAUNCH=1 ORCA_FRESH_PROFILE_DIR=<empty dir> pnpm dev:fresh`
2. Choose "稍后设置" on onboarding, then seed: `node ../HakoBot-releases/video/seed-demo-store.mjs`
   and `node ../HakoBot-releases/video/seed-demo-patrol.mjs`
3. Check the targets: `DRY=1 node ../HakoBot-releases/video/tour.mjs <frames dir>`
4. Record (about 15 min): `node ../HakoBot-releases/video/tour.mjs <frames dir>`
5. Poster: `ffmpeg -ss 6 -i hakobot-demo.mp4 -frames:v 1 -q:v 3 hakobot-demo-poster.jpg`
