// Connects the tour's stand-in image service (mock-image-service.mjs, running) as a model channel and
// makes its model the default for images. Run after seed-demo-store.mjs, against the hidden dev app.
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
await m('setModel', channelId, 'demo-image-model', { enabled: true })
await m('setPurpose', 'image', { channelId, model: 'demo-image-model', params: { size: '1024x1024', n: 1 } })
console.log('image default set')
await browser.close()
