// Removes the demo profile's stores (their imports and products first) so the seeds can start over.
// Only for the demo profile: it deletes every store in the running dev app.
// From D:\DownLoad\HakoBot: node ../HakoBot-releases/video/reset-demo-store.mjs
import { createRequire } from 'node:module'
import { join } from 'node:path'
const require = createRequire(join(process.cwd(), 'package.json'))
const { chromium } = require('playwright')
const browser = await chromium.connectOverCDP('http://127.0.0.1:9358')
const page = browser
  .contexts()
  .flatMap((c) => c.pages())
  .find((p) => p.url().startsWith('http://localhost'))
const biz = (name, ...args) =>
  page.evaluate(
    async ([n, a]) => {
      const r = await window.api.hakobotBusiness.call(n, ...a)
      if (r && r.ok === false) throw new Error(`${n}: ${r.error}`)
      return r && 'value' in r ? r.value : r
    },
    [name, args]
  )
for (const store of await biz('listStores')) {
  for (const batch of await biz('listBatches', { storeId: store.id, limit: 1000 })) {
    if (batch.status !== 'rolled_back') await biz('rollbackBatch', batch.id)
    await biz('purgeBatch', batch.id)
  }
  for (const product of (await biz('listProducts', { storeId: store.id })).items) await biz('deleteProduct', product.id)
  await biz('deleteStore', store.id)
  console.log('removed', store.name)
}
await browser.close()
