// Records the HakoBot feature tour from a running dev app (CDP on 127.0.0.1:9358) seeded with the fictional
// "Demo Home US" store. Draws a cursor, highlight and bilingual tooltip into the page for the recording
// only. A hidden window renders about one frame a second, so the tour runs on a virtual clock: every
// cursor or fade step is one captured frame at FPS, and holds repeat the last frame.
// From D:\DownLoad\HakoBot: node ../HakoBot-releases/video/tour.mjs <frames dir>
import { createRequire } from 'node:module'
import { spawnSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(join(process.cwd(), 'package.json'))
const { chromium } = require('playwright')
const here = dirname(fileURLToPath(import.meta.url))
const framesDir = process.argv[2]
const FPS = 20
const FRAME = 1000 / FPS
rmSync(framesDir, { recursive: true, force: true })
mkdirSync(framesDir, { recursive: true })

const browser = await chromium.connectOverCDP('http://127.0.0.1:9358')
const page = browser
  .contexts()
  .flatMap((c) => c.pages())
  .find((p) => p.url().startsWith('http://localhost'))
await page.setViewportSize({ width: 1440, height: 900 })
const cdp = await page.context().newCDPSession(page)

const LOGO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#222452" d="M16 1 30 8v16l-14 7-14-7V8z"/><path fill="#50dec1" d="m16 3.5 10.5 5.25L16 14 5.5 8.75zM28 11v11.75l-11 5.5V16.5z"/><path fill="#50dec1" d="m5 14 3 1.5v4L5 18zm5 2.5 3 1.5v4l-3-1.5z"/><path fill="#222452" d="m20 20 5-2.5v2L20 22z"/></svg>'
await page.evaluate((logo) => {
  document.getElementById('tour-layer')?.remove()
  const layer = document.createElement('div')
  layer.id = 'tour-layer'
  layer.innerHTML = `
  <style>
    #tour-layer { position: fixed; inset: 0; z-index: 2147483647; pointer-events: none;
      font-family: 'Segoe UI', 'Microsoft YaHei UI', system-ui, sans-serif; }
    #tour-ring { position: fixed; border: 2.5px solid #1a9e86; border-radius: 10px; opacity: 0;
      box-shadow: 0 0 0 6px rgb(80 222 193 / 22%); }
    #tour-tip { position: fixed; max-width: 460px; background: #171a2e; color: #fff; border-radius: 12px;
      padding: 12px 16px; opacity: 0; box-shadow: 0 12px 32px rgb(0 0 0 / 28%); }
    #tour-tip b { display: block; font-size: 16px; line-height: 1.45; }
    #tour-tip span { display: block; font-size: 13px; color: #a3a8c3; margin-top: 3px; line-height: 1.4; }
    #tour-cursor { position: fixed; left: 0; top: 0; width: 26px; height: 26px;
      filter: drop-shadow(0 2px 3px rgb(0 0 0 / 30%)); }
    #tour-ripple { position: fixed; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%;
      border: 3px solid #1a9e86; opacity: 0; }
    #tour-card { position: fixed; inset: 0; display: grid; place-items: center; text-align: center;
      background: rgb(15 16 32 / 95%); color: #fff; opacity: 0; }
    #tour-card h1 { font-size: 46px; margin: 14px 0 0; letter-spacing: .5px; }
    #tour-card p { font-size: 24px; margin: 12px 0 0; font-weight: 600; }
    #tour-card small { display: block; font-size: 17px; color: #a3a8c3; margin-top: 8px; }
    #tour-card img { width: 88px; height: 88px; }
  </style>
  <div id="tour-ring"></div>
  <div id="tour-tip"><b></b><span></span></div>
  <div id="tour-ripple"></div>
  <svg id="tour-cursor" viewBox="0 0 24 24"><path d="M4 2.5l15.5 8.6-7 1.6-3.4 6.8z" fill="#fff" stroke="#171a2e"
    stroke-width="1.6" stroke-linejoin="round"/></svg>
  <div id="tour-card"><div><img src="data:image/svg+xml,${encodeURIComponent(logo)}"/><h1></h1><p></p><small></small></div></div>`
  document.body.appendChild(layer)
  const $ = (id) => document.getElementById(id)
  window.__tour = {
    cursor: (x, y) => ($('tour-cursor').style.transform = `translate(${x - 4}px, ${y - 2}px)`),
    ripple: (x, y, k) => {
      const r = $('tour-ripple')
      r.style.left = `${x}px`
      r.style.top = `${y}px`
      r.style.opacity = k >= 1 ? 0 : 1 - k
      r.style.transform = `scale(${0.6 + 2.8 * k})`
    },
    level: (id, k) => {
      const el = $(id)
      el.style.opacity = k
      if (id === 'tour-tip') el.style.transform = `translateY(${(1 - k) * 8}px)`
    },
    place: (box, zh, en, where) => {
      const pad = 6
      Object.assign($('tour-ring').style, {
        left: `${box.x - pad}px`, top: `${box.y - pad}px`,
        width: `${box.width + pad * 2}px`, height: `${box.height + pad * 2}px`
      })
      const tip = $('tour-tip')
      tip.querySelector('b').textContent = zh
      tip.querySelector('span').textContent = en
      const t = tip.getBoundingClientRect()
      let x = Math.min(Math.max(16, box.x), innerWidth - t.width - 16)
      let y = where === 'above' ? box.y - pad - t.height - 12 : box.y + box.height + pad + 12
      if (y + t.height > innerHeight - 16) y = box.y - pad - t.height - 12
      if (where === 'right') {
        x = Math.min(box.x + box.width + pad + 14, innerWidth - t.width - 16)
        y = box.y
      }
      tip.style.left = `${x}px`
      tip.style.top = `${Math.max(16, y)}px`
    },
    card: (h1, p, small) => {
      const c = $('tour-card')
      c.querySelector('h1').textContent = h1
      c.querySelector('p').textContent = p
      c.querySelector('small').textContent = small
    }
  }
}, LOGO)

// Virtual-clock frames: shoot() captures one, hold() repeats the last.
const frames = []
const DRY = Boolean(process.env.DRY)
async function shoot() {
  if (DRY) return void frames.push({ file: '', n: 1 })
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 })
  const file = join(framesDir, `f${String(frames.length).padStart(5, '0')}.jpg`)
  writeFileSync(file, Buffer.from(data, 'base64'))
  frames.push({ file, n: 1 })
}
const hold = (ms) => {
  frames.at(-1).n += Math.max(0, Math.round(ms / FRAME))
}
const settle = (ms = 500) => page.waitForTimeout(ms)
const tour = (fn, ...args) => page.evaluate(fn, args)

let cur = { x: 720, y: 450 }
let focused = false
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
async function moveTo(x, y, ms = 700) {
  const from = cur
  const steps = Math.max(6, Math.round(ms / FRAME))
  for (let i = 1; i <= steps; i++) {
    const k = ease(i / steps)
    const px = from.x + (x - from.x) * k
    const py = from.y + (y - from.y) * k
    await page.mouse.move(px, py)
    await tour(([a, b]) => window.__tour.cursor(a, b), px, py)
    await shoot()
  }
  cur = { x, y }
}
async function fade(ids, from, to, steps = 6) {
  for (let i = 1; i <= steps; i++) {
    const k = from + (to - from) * (i / steps)
    await tour(([list, v]) => list.forEach((id) => window.__tour.level(id, v)), ids, k)
    await shoot()
  }
}
async function unfocus() {
  if (focused) await fade(['tour-ring', 'tour-tip'], 1, 0, 4)
  focused = false
}
async function boxOf(locator) {
  const loc = locator.first()
  await loc.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {})
  const box = await loc.boundingBox({ timeout: 5000 })
  if (!box) throw new Error(`No box for ${locator}`)
  return box
}
async function hover(locator, zh, en, { ms = 2600, where, at } = {}) {
  await unfocus()
  const box = await boxOf(locator)
  const tx = at ? box.x + at[0] : box.x + Math.min(box.width / 2, 140)
  const ty = at ? box.y + at[1] : box.y + Math.min(box.height / 2, 40)
  await moveTo(tx, ty)
  await settle(350)
  await tour(([b, z, e, w]) => window.__tour.place(b, z, e, w), box, zh, en, where)
  await fade(['tour-ring', 'tour-tip'], 0, 1)
  focused = true
  hold(ms)
}
async function click(locator, after = 900) {
  await unfocus()
  const box = await boxOf(locator)
  await moveTo(box.x + box.width / 2, box.y + box.height / 2, 600)
  await page.mouse.down()
  await page.mouse.up()
  for (let i = 1; i <= 6; i++) {
    if (i === 3) await settle(after)
    await tour(([a, b, k]) => window.__tour.ripple(a, b, k), cur.x, cur.y, i / 6)
    await shoot()
  }
}
async function wheel(dy) {
  await unfocus()
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, dy / 6)
    await settle(60)
    await shoot()
  }
}
async function card(h1, p, small, ms) {
  await tour(([a, b, c]) => window.__tour.card(a, b, c), h1, p, small)
  await fade(['tour-card'], 0, 1, 8)
  hold(ms)
  await fade(['tour-card'], 1, 0, 8)
}
const text = (t) => page.getByText(t, { exact: true })
// The smallest visible element holding both texts (the i-th such), tagged so a locator can find it.
let tagN = 0
async function area(a, b, i = 0) {
  const tag = `t${tagN++}`
  const ok = await page.evaluate(([x, y, n, t]) => {
    const shown = (el) => el.getBoundingClientRect().width > 0
    const has = (el) => shown(el) && el.textContent.includes(x) && el.textContent.includes(y)
    const hits = [...document.querySelectorAll('body *')].filter(
      (el) => !el.closest('#tour-layer') && has(el) && ![...el.children].some(has)
    )
    hits[n]?.setAttribute('data-tour', t)
    return Boolean(hits[n])
  }, [a, b, i, tag])
  if (!ok) throw new Error(`No area with ${a} + ${b}`)
  return page.locator(`[data-tour=${tag}]`)
}
const tab = (t) => page.getByRole('tab', { name: t, exact: true })

await page.evaluate(() => {
  const files = [...document.querySelectorAll('*')].some((el) => el.childElementCount === 0 && el.textContent === '选择一个工作区来浏览文件' && el.getBoundingClientRect().width > 0)
  if (files) document.querySelector('[aria-label="切换右侧边栏"]')?.click()
})
// Unrecorded pre-roll: clear first-visit hints so they don't cover the tour.
await page.keyboard.press('Escape')
await page.getByRole('button', { name: '从侧边栏隐藏' }).first().click({ timeout: 1500 }).catch(() => {})
await text('自动化').first().click()
await settle(1200)
await page.getByRole('button', { name: '跳过导览' }).first().click({ timeout: 1500 }).catch(() => {})
await text('首页').first().click()
await settle(1200)
await tour(([a, b]) => window.__tour.cursor(a, b), cur.x, cur.y)
await settle(600)
await card('HakoBot', '把亚马逊运营交给 AI 起草，由你来拍板', 'Let AI draft your Amazon operations. You make the call.', 2600)

// Home
await hover(await area('Demo Home US', '待审批'),
  '首页：待审批、待执行、到期复查、需处理，一眼看清', 'Home: approvals, executions, reviews and findings at a glance', { ms: 2800 })

// Amazon business: overview
await click(text('亚马逊业务').first(), 1500)
await hover(await area('广告花费', 'TACOS'),
  '总览：近 7 天广告与销售，对照目标 ACoS / TACOS', 'Overview: last 7 days of ads and sales against your targets', { ms: 3000 })
await hover(await area('推广阶段', '广告第'),
  '推广阶段按广告首单日自动计算，规则随阶段收紧', 'Launch stage comes from the first ad order; rules tighten by stage', { where: 'right' })
await wheel(560)
await hover(await area('投放达到否定线', '参考售价'),
  '程序体检：14 条运营规则全量跑一遍，每条发现附数字和规则', 'App checks: 14 playbook rules on everything, each finding with its numbers', { ms: 3200 })
await wheel(-900)
await hover(page.getByRole('button', { name: '立即检查' }),
  '导入新数据或修改运营配置后自动重查', 'Checks rerun after every import or settings change', { ms: 2200 })

// Patrols
await click(tab('巡检'))
await hover(await area('G1 广告首单时钟已设定', 'G6'),
  'Bot 巡检：6 道门禁由程序判定，不靠 AI 自述', 'Bot patrols: six gates judged by the app, not the AI', { ms: 3200 })

// Action pool
await click(tab('动作池'))
await hover(await area('暂停该投放', '驳回'),
  '动作池：每条建议都有对象、依据、阈值、动作和预期影响', 'Action pool: every proposal shows object, evidence, threshold, action and impact', { ms: 3400, where: 'right' })
await hover(page.getByRole('button', { name: '批准' }).first(),
  'AI 只能提交建议，批准和授权只属于你', 'AI can only propose; approving and authorizing is yours', { ms: 2200 })
await click(page.getByRole('button', { name: '批准' }).first(), 1500)
hold(1200)

// Data
await click(tab('数据'), 1300)
await hover(await area('件数', '销售额'),
  '数据：订单、广告、库存、结算、退货和流量，按店铺和日期查询', 'Data: orders, ads, stock, settlements, returns and traffic by store and date', { ms: 2800 })
await wheel(420)
await hover(text('phone stand metal').first().locator('xpath=ancestor::tr[1]'),
  '花费 $415、0 单的搜索词，一眼就能看到', 'A $415 search term with zero orders stands right out', { ms: 2600 })
await wheel(-600)

// Imports
await click(tab('报表导入'), 1100)
await hover(await area('业务报告', '广告搜索'),
  '8 类 Amazon 报表：手动导入，或由 Bot 从领星拉取；重复周期只算一次', 'Eight Amazon report types, imported or pulled from Lingxing; overlaps count once', { ms: 3000, where: 'above' })
await hover(text('回滚').first(), '每次导入都能一键回滚', 'Every import can be rolled back', { ms: 2000 })

// Agent access
await click(tab('代理接入'), 1100)
await hover(page.getByText('claude mcp add hakobot-business -- hakobot business mcp').first(),
  '一条命令，让 Claude Code、Codex 读你的店铺数据：只读、看不到成本、每次查询都审计', 'One command lets Claude Code and Codex read your store: read-only, no costs, every query audited', { ms: 3400 })

// Bot templates
await click(page.getByRole('button', { name: '新建 bot 或群组' }), 900)
await hover(page.getByRole('menuitem', { name: /新建 bot/ }).first(),
  '新建 Bot：从模板、空白或 .hakobot 文件开始', 'New bot: from a template, blank, or a .hakobot file', { ms: 1600, where: 'right' })
await unfocus()
await page.keyboard.press('ArrowRight')
await settle(700)
await shoot()
await click(page.getByRole('menuitem', { name: /浏览模板/ }), 1600)
await click(page.getByRole('radio', { name: /亚马逊运营/ }), 1100)
await hover(await area('巡检主控', '每天早上巡检'),
  '6 个亚马逊运营 Bot：巡检主控每天早上巡检所有店铺', 'Six Amazon bots: the patrol lead checks every store each morning', { ms: 2800 })
await hover(await area('广告优化师', '利润核算员'),
  '还有广告优化师、关键词研究员、Listing 文案师、合规审核员、利润核算员', 'Plus an ads optimizer, keyword researcher, listing copywriter, compliance reviewer and profit analyst', { ms: 3200 })
await unfocus()
await page.keyboard.press('Escape')
await settle(800)
await shoot()

// Automations
await click(text('自动化').first(), 1500)
await hover(await area('每日店铺巡检', '每周广告周报'),
  '自动化：每日巡检、到期复查、每周广告周报，一键创建', 'Automations: daily patrol, due reviews and a weekly ad report in one click', { ms: 3200, where: 'right' })
await unfocus()
await card('HakoBot', '数据只在你的电脑上 · 免费下载 Windows 版', 'Your data stays on your computer · Free for Windows · hakobot.pages.dev', 3200)

await page.evaluate(() => document.getElementById('tour-layer')?.remove())
await browser.close()
if (DRY) {
  console.log('dry run ok', frames.length)
  process.exit(0)
}

const lines = ['ffconcat version 1.0']
for (const f of frames) lines.push(`file '${f.file.replaceAll('\\', '/')}'`, `duration ${((f.n * FRAME) / 1000).toFixed(3)}`)
lines.push(`file '${frames.at(-1).file.replaceAll('\\', '/')}'`)
writeFileSync(join(framesDir, 'list.txt'), lines.join('\n'))
const total = frames.reduce((sum, f) => sum + f.n, 0) / FPS
console.log(`captured ${frames.length} frames, ${total.toFixed(1)}s of video`)
const out = join(here, 'hakobot-demo.mp4')
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(framesDir, 'list.txt'),
  '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-movflags', '+faststart', out],
  { stdio: 'inherit' })
console.log(ff.status === 0 ? `wrote ${out}` : 'ffmpeg failed')
