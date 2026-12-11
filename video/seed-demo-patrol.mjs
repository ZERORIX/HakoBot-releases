// Runs one sample patrol on the demo store as the patrol-lead agent, proposing actions with all five parts.
import { createRequire } from 'node:module'
import { join } from 'node:path'
const require = createRequire(join(process.cwd(), 'package.json'))
const { chromium } = require('playwright')
const browser = await chromium.connectOverCDP('http://127.0.0.1:9358')
const page = browser
  .contexts()
  .flatMap((c) => c.pages())
  .find((p) => p.url().startsWith('http://localhost'))
const rpc = (method, params) =>
  page.evaluate(
    async ([m, p]) => {
      const r = await window.api.runtime.call({ method: m, params: p })
      if (!r.ok) throw new Error(`${m}: ${JSON.stringify(r.error).slice(0, 400)}`)
      return r.result
    },
    [method, params]
  )
const agent = '巡检主控'
const [store] = await rpc('hakobot.business.stores', { agent })
const patrol = await rpc('hakobot.business.startPatrol', { agent, storeId: store.id })
const patrolId = patrol.id ?? patrol.patrol?.id
const notes = {
  'amazon-patrol': '读取总览与发现：7 条需要处理。',
  'amazon-ads-placement': '搜索顶部 ACoS 偏高，先看广告位再动出价。',
  'amazon-ads-ladder': '零单阶梯：3 个投放超过否定线。',
  'amazon-ads-negative': '3 个搜索词 30 天 0 单，建议精准否定。',
  'amazon-ads-harvest': '暂无可收割的出单词。',
  'amazon-inventory-days': 'DH-LAMP-02 断货仍在出单，在途 200。'
}
const { findings } = await rpc('hakobot.business.findings', { agent, storeId: store.id })

for (const [skill, conclusion] of Object.entries(notes))
  await rpc('hakobot.business.recordSkillCall', { agent, patrolId, skill, conclusion })
for (const f of findings.filter((x) => x.severity === 'action' || x.severity === 'review')) {
  const fx = f.facts
  let proposal
  if (f.rule === 'search_term_negate')
    proposal = { object: `搜索词 “${f.object}”`, action: '添加精准否定', evidence: `近 ${fx.windowDays} 天点击 ${fx.clicks}，花费 $${fx.spend}，订单 0`, threshold: '零单否定线：花费超过 1 倍客单价仍 0 单', impact: `每月少花约 $${Math.round(fx.spend)}，不影响已出单词` }
  else if (f.rule === 'target_negate')
    proposal = { object: f.object, action: '暂停该投放', evidence: `近 ${fx.windowDays} 天点击 ${fx.clicks}，花费 $${fx.spend}，订单 0`, threshold: '零单阶梯 L1：12 次点击无单', impact: `每两周少花约 $${Math.round(fx.spend)}` }
  else
    proposal = { object: f.object, action: '暂停该 SKU 的广告，到货后恢复', evidence: `近 ${fx.windowDays} 天售出 ${fx.unitsSold}，可售 0，在途 ${fx.inbound}`, threshold: '断货仍有销售', impact: '避免断货期间的无效花费' }
  await rpc('hakobot.business.decideFinding', { agent, patrolId, findingId: f.id, decision: 'propose', proposal })
}
const done = await rpc('hakobot.business.finishPatrol', { agent, patrolId, summary: 'Demo Home US 巡检通过：7 条建议等你审批。' })
console.log(JSON.stringify(done).slice(0, 600))
await browser.close()
