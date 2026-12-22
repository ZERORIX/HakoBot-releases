// Connects the tour's stand-in material service (mock-material-service.mjs, running) as a model channel and
// makes its models the defaults for images, image edits and video. Bot generations start at 0 a day (ask
// every time); the tour raises the allowance itself for the material segment. Run after seed-demo-store.mjs, against the hidden dev app.
// From D:\DownLoad\HakoBot: node ../HakoBot-releases/video/seed-demo-canvas.mjs
import { createRequire } from 'node:module'
import { join } from 'node:path'

const require = createRequire(join(process.cwd(), 'package.json'))
const { chromium } = require('playwright')
const browser = await chromium.connectOverCDP('http://127.0.0.1:9358')
const page = browser
  .contexts()
  .flatMap((c) => c.pages())
  .find((p) => p.url().startsWith('http://localhost'))
const m = async (fn, ...args) => {
  const result = await page.evaluate(([f, a]) => window.api.hakobotCanvasModels[f](...a), [fn, args])
  if (!result.ok) throw new Error(`${fn}: ${result.error}`)
  return result.value
}

for (const channel of (await m('view')).channels) await m('removeChannel', channel.id)
const channelId = await m('saveChannel', { name: '示例聚合 API', baseUrl: 'http://127.0.0.1:8899/v1', key: 'demo-key' })
console.log('model list:', (await m('fetchModels', channelId)).message)
for (const [model, purpose] of [['demo-image-model', 'image'], ['demo-image-edit', 'image-edit'], ['demo-video-model', 'video']]) {
  await m('setModel', channelId, model, { enabled: true, purpose })
}
await m('setPurpose', 'image', { channelId, model: 'demo-image-model', params: { size: '1024x1024', n: 1 } })
await m('setPurpose', 'image-edit', { channelId, model: 'demo-image-edit', params: { size: '1024x1024', n: 1 } })
await m('setPurpose', 'video', { channelId, model: 'demo-video-model', params: { seconds: 6, size: '1280x720' } })
await page.evaluate(() => window.api.hakobotCanvas.setGenerationsPerDay(0))
console.log('image, image edit and video defaults set')
await browser.close()
