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
const { findings } = await rpc('hakobot.business.findings', { agent, storeId: store.id })
const todo = findings.filter((x) => x.severity === 'action' || x.severity === 'review')
const notes = {
  'profit-and-economics-core': `读取总览与发现：${todo.length} 条需要处理；按售价、成本和每个产品的头程核对盈亏线。`,
  'sp-placement-and-bleed-guard': '零单阶梯：3 个投放超过最终线，建议暂停。',
  'sp-search-term-and-harvest': '3 个搜索词 30 天 0 单，建议精准否定；暂无可收割的出单词。',
  'budget-and-scaling-engine': 'DH-LAMP-02 断货仍在出单，在途 200，先停广告不加预算。',
  'execution-audit-and-ledger': `${todo.length} 条建议写入动作池，等你审批。`
}
for (const [skill, conclusion] of Object.entries(notes))
  await rpc('hakobot.business.recordSkillCall', { agent, patrolId, skill, conclusion })
for (const f of todo) {
  const fx = f.facts
  let proposal
  if (f.rule === 'search_term_negate')
    proposal = { object: `搜索词 “${f.object}”`, action: '添加精准否定', evidence: `近 ${fx.windowDays} 天点击 ${fx.clicks}，花费 $${fx.spend}，订单 0`, threshold: '零单否定线：花费超过 1 倍客单价仍 0 单', impact: `每月少花约 $${Math.round(fx.spend)}，不影响已出单词` }
  else if (f.rule === 'target_negate' || f.rule.startsWith('bleed_'))
    proposal = { object: f.object, action: '暂停该投放', evidence: `近 ${fx.windowDays} 天点击 ${fx.clicks}，花费 $${fx.spend}，订单 0`, threshold: '零单阶梯最终线：核心精准词 0 单', impact: `每两周少花约 $${Math.round(fx.spend)}` }
  else if (f.rule === 'acos_over_target')
    proposal = { object: f.object, action: `竞价下调 ${fx.bidCut}%，先排除站外点击`, evidence: `近 ${fx.windowDays} 天点击 ${fx.clicks}，花费 $${fx.spend}，订单 ${fx.orders}，ACoS ${fx.acos}%`, threshold: `该阶段 ACoS 上限 ${fx.acosLimit}%`, impact: '每次点击少花，订单基本不变' }
  else
    proposal = { object: f.object, action: '暂停该 SKU 的广告，到货后恢复', evidence: `近 ${fx.windowDays} 天售出 ${fx.unitsSold}，可售 0，在途 ${fx.inbound}`, threshold: '断货仍有销售', impact: '避免断货期间的无效花费' }
  await rpc('hakobot.business.decideFinding', { agent, patrolId, findingId: f.id, decision: 'propose', proposal })
}
const done = await rpc('hakobot.business.finishPatrol', { agent, patrolId, summary: `Demo Home US 巡检通过：${todo.length} 条建议等你审批。` })
console.log(JSON.stringify(done).slice(0, 600))
await browser.close()
