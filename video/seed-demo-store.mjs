// Seeds a fictional demo store into the demo profile: store, products, settings, 30 days of reports, checks.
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
const rpc = (method, params) =>
  page.evaluate(
    async ([m, p]) => {
      const r = await window.api.runtime.call({ method: m, params: p })
      if (!r.ok) throw new Error(`${m}: ${JSON.stringify(r.error).slice(0, 300)}`)
      return r.result
    },
    [method, params]
  )

const today = new Date('2026-12-11T00:00:00Z')
const day = (back) => new Date(today.getTime() - back * 86400000).toISOString().slice(0, 10)
let seed = 7
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

const existing = await biz('listStores')
let store = existing.find((s) => s.name === 'Demo Home US')
if (!store) {
  store = await biz('createStore', { name: 'Demo Home US', marketplace: 'US', sellerId: '', note: '演示店铺 · Demo store' })
  const products = [
    ['DH-STAND-01', 'B0DEMO0001', 'Adjustable Phone Stand, Aluminum', 19.99, 6.2],
    ['DH-LAMP-02', 'B0DEMO0002', 'LED Desk Lamp with USB Charger', 32.99, 11.5],
    ['DH-MAT-03', 'B0DEMO0003', 'Large Desk Mat, Vegan Leather', 24.99, 7.8]
  ]
  for (const [sku, asin, title, price, cost] of products)
    await biz('createProduct', { storeId: store.id, sku, asin, title, brand: 'DemoHome', status: 'active', price, currency: 'USD', cost, supplier: 'Demo supplier' })
}
const ops = await biz('getStoreOps', store.id)
await biz('setStoreOps', store.id, { ...ops, firstAdOrderDate: day(40), headFreightPerUnit: 1.2, targetAcos: 0.25, warningAcos: 0.35 })

const save = (kind, rows, extra = {}) =>
  rpc('hakobot.business.saveReportRows', { agent: '巡检主控', storeId: store.id, kind, source: 'demo', rows, ...extra })

const orders = []
const terms = [
  // term, sku, cpc, ctr, cvr
  ['adjustable phone stand', 'DH-STAND-01', 0.9, 0.012, 0.14],
  ['phone holder for desk', 'DH-STAND-01', 0.8, 0.01, 0.11],
  ['phone stand metal', 'DH-STAND-01', 1.1, 0.009, 0],
  ['desk lamp usb', 'DH-LAMP-02', 1.3, 0.011, 0.09],
  ['led lamp for office', 'DH-LAMP-02', 1.6, 0.007, 0.02],
  ['large desk mat', 'DH-MAT-03', 0.7, 0.013, 0.12],
  ['cute desk pad', 'DH-MAT-03', 0.6, 0.008, 0]
]
const price = { 'DH-STAND-01': 19.99, 'DH-LAMP-02': 32.99, 'DH-MAT-03': 24.99 }
const st = [], tg = [], pl = []
for (let back = 30; back >= 1; back--) {
  const date = day(back)
  for (const [term, sku, cpc, ctr, cvr] of terms) {
    const impressions = Math.round(900 + rand() * 900)
    const clicks = Math.max(1, Math.round(impressions * ctr * (0.7 + rand() * 0.6)))
    const ordersN = Math.round(clicks * cvr * (0.6 + rand() * 0.8))
    const spend = +(clicks * cpc).toFixed(2)
    const sales = +(ordersN * price[sku]).toFixed(2)
    const campaign = `SP ${sku} Auto`
    st.push({ date, campaign, adGroup: 'Auto', targeting: 'close-match', matchType: '-', searchTerm: term, impressions, clicks, spend, sales, orders: ordersN, currency: 'USD' })
    tg.push({ date, campaign: `SP ${sku} Manual`, adGroup: 'Exact', targeting: term, matchType: 'EXACT', impressions, clicks, spend, sales, orders: ordersN, currency: 'USD' })
  }
  for (const [placement, acos] of [['Top of Search (first page)', 0.41], ['Rest of Search', 0.22], ['Product Pages', 0.27]]) {
    const spend = +(20 + rand() * 12).toFixed(2)
    const sales = +(spend / acos).toFixed(2)
    pl.push({ date, campaign: 'SP DH-STAND-01 Auto', placement, impressions: 3000, clicks: 30, spend, sales, orders: Math.round(sales / 19.99), currency: 'USD' })
  }
  for (const sku of Object.keys(price)) {
    const n = sku === 'DH-LAMP-02' ? 3 : 6
    for (let i = 0; i < n; i++)
      orders.push({ orderId: `111-${date.replaceAll('-', '')}-${sku.slice(3, 6)}${i}`, date, status: 'Shipped', channel: 'Amazon', sku, asin: '', title: '', quantity: 1, itemPrice: price[sku], currency: 'USD' })
  }
}
await save('ads_search_terms', st)
await save('ads_targeting', tg)
await save('ads_placement', pl)
await save('orders', orders)
await save('inventory', [
  { sku: 'DH-STAND-01', asin: 'B0DEMO0001', title: 'Adjustable Phone Stand, Aluminum', price: 19.99, fulfillable: 420, reserved: 12 },
  { sku: 'DH-LAMP-02', asin: 'B0DEMO0002', title: 'LED Desk Lamp with USB Charger', price: 32.99, fulfillable: 0, reserved: 0, inboundShipped: 200 },
  { sku: 'DH-MAT-03', asin: 'B0DEMO0003', title: 'Large Desk Mat, Vegan Leather', price: 24.99, fulfillable: 70, reserved: 4 }
], { periodStart: day(1), periodEnd: day(1) })
await save('business', [
  { asin: 'B0DEMO0001', sku: 'DH-STAND-01', sessions: 5200, pageViews: 7100, buyBoxPercent: 98, unitsOrdered: 180, sales: 3598.2, orderItems: 176 },
  { asin: 'B0DEMO0002', sku: 'DH-LAMP-02', sessions: 2400, pageViews: 3300, buyBoxPercent: 95, unitsOrdered: 90, sales: 2969.1, orderItems: 88 },
  { asin: 'B0DEMO0003', sku: 'DH-MAT-03', sessions: 3900, pageViews: 5000, buyBoxPercent: 99, unitsOrdered: 180, sales: 4498.2, orderItems: 177 }
], { periodStart: day(30), periodEnd: day(1) })
await biz('runChecks', store.id)
const findings = await biz('findings', store.id)
console.log('store', store.id)
console.log(JSON.stringify(findings, null, 0).slice(0, 3000))
await browser.close()
