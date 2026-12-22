// Records the HakoBot feature tour from a running dev app (CDP on 127.0.0.1:9358) seeded with the fictional
// "Demo Home US" store. Draws a cursor, highlight and bilingual tooltip into the page for the recording
// only. A hidden window renders about one frame a second, so the tour runs on a virtual clock: every
// cursor or fade step is one captured frame at FPS, and holds repeat the last frame.
// From D:\DownLoad\HakoBot: node ../HakoBot-releases/video/tour.mjs <frames dir>
// The canvas segment needs mock-material-service.mjs running, seed-demo-canvas.mjs run, and
// HAKOBOT_VIDEO_PROFILE set to the dev app's profile folder (its scripted assistant uses the CLI).
// TOUR_FROM=canvas records only that segment, into <frames dir>/partial.mp4, for checking it.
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
const FROM = process.env.TOUR_FROM ?? ''
const PROFILE = process.env.HAKOBOT_VIDEO_PROFILE ?? ''
if (!PROFILE) throw new Error('Set HAKOBOT_VIDEO_PROFILE to the dev app profile folder.')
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
  // The hidden window can change size or scale mid-run; keep every frame at 1440x900.
  if (await page.evaluate(() => innerWidth !== 1440 || innerHeight !== 900)) await page.setViewportSize({ width: 1440, height: 900 })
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
const canvasApi = (fn, ...args) => page.evaluate(([f, a]) => window.api.hakobotCanvas[f](...a), [fn, args])
// The canvas assistant's part, scripted through the canvas tool so the tour needs no AI account:
// it drafts images 1-3 from the product and asks for a listing image beside image 1.
async function assistantDrafts() {
  const { Client } = require('@modelcontextprotocol/sdk/client/index.js')
  const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js')
  const client = new Client({ name: '画布助手', version: '1.0.0' })
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [join(process.cwd(), 'out/cli/index.js'), 'canvas', 'mcp'],
      env: { ...process.env, HAKOBOT_PROCESS_TREE: '1', ORCA_USER_DATA_PATH: PROFILE }
    })
  )
  const call = async (name, args) => {
    const result = await client.callTool({ name, arguments: args })
    if (result.isError) throw new Error(`${name}: ${result.content[0].text}`)
    return JSON.parse(result.content[0].text)
  }
  const [{ id }] = await call('canvas_list', {})
  const state = await call('canvas_get_state', { canvasId: id })
  const note = (prefix) => state.nodes.find((node) => node.type === 'note' && node.text.startsWith(prefix))
  const drafts = [
    ['图 1', '图 1 主图：白底，支架侧前方 45° 入镜，露出托架和底座，产品约占 85%'],
    ['图 2', '图 2 卖点：铝合金一体成型，六档高度可调，手机放上去稳'],
    ['图 3', '图 3 场景：桌面视频通话，手机竖放在支架上，双手空出来']
  ]
  const doc = (await canvasApi('get', id)).value
  const byId = new Map(doc.nodes.map((node) => [node.id, node]))
  await call('canvas_apply_ops', {
    canvasId: id,
    baseRevision: doc.revision,
    ops: drafts.map(([prefix, draft]) => {
      const node = byId.get(note(prefix).id)
      return { op: 'update_node', id: node.id, patch: { data: { ...node.data, text: draft } } }
    })
  })
  await call('canvas_generate', {
    canvasId: id,
    purpose: 'image',
    prompt: '白底产品主图：铝合金手机支架，侧前方 45° 视角，柔光，居中，无文字',
    near: note('图 1').id
  })
  await client.close()
  await settle(1500)
}
// The canvas assistant's material flow, through the same canvas tool: a brief and three scene edits of
// the product image, then a storyboard and a 6-second video opening on the first scene.
async function canvasTool() {
  const { Client } = require('@modelcontextprotocol/sdk/client/index.js')
  const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js')
  const client = new Client({ name: '画布助手', version: '1.0.0' })
  await client.connect(
    new StdioClientTransport({
      command: process.execPath,
      args: [join(process.cwd(), 'out/cli/index.js'), 'canvas', 'mcp'],
      env: { ...process.env, HAKOBOT_PROCESS_TREE: '1', ORCA_USER_DATA_PATH: PROFILE }
    })
  )
  const call = async (name, args) => {
    const result = await client.callTool({ name, arguments: args })
    if (result.isError) throw new Error(`${name}: ${result.content[0].text}`)
    return JSON.parse(result.content[0].text)
  }
  return { call, close: () => client.close() }
}
async function assistantScenes() {
  const tool = await canvasTool()
  const [{ id }] = await tool.call('canvas_list', {})
  const state = await tool.call('canvas_get_state', { canvasId: id })
  const image = state.nodes.find((node) => node.type === 'image')
  const [brief] = (
    await tool.call('canvas_create_text_nodes', {
      canvasId: id,
      items: [{ kind: 'note', color: '1', text: '需求：铝合金手机支架，温暖安静的居家办公氛围；支架的形状和颜色保持不变' }],
      near: image.id
    })
  ).createdIds
  const scenes = []
  for (const prompt of [
    '同一个支架放在浅色木桌上，旁边是笔记本电脑，清晨窗光',
    '支架竖放手机进行视频通话，双手空出来，柔和的室内光',
    '底座和转轴特写，深灰背景，质感光'
  ]) {
    scenes.push(
      await tool.call('canvas_generate', { canvasId: id, purpose: 'image-edit', prompt, inputs: [image.id, brief], near: image.id })
    )
  }
  await tool.close()
  return { canvasId: id, scenes }
}
async function assistantVideo(canvasId, scene) {
  const tool = await canvasTool()
  const [board] = (
    await tool.call('canvas_create_text_nodes', {
      canvasId,
      items: [{ kind: 'note', color: '3', text: '分镜 6 秒：0–2 秒缓慢推近桌面；2–4 秒光线扫过支架；4–6 秒停在支架上，留出文案位置' }],
      near: scene.nodeId
    })
  ).createdIds
  const video = await tool.call('canvas_generate', {
    canvasId,
    purpose: 'video',
    prompt: '支架放在桌面上的产品短片，镜头缓慢推近，不加文字',
    inputs: [scene.nodeId, board],
    params: { seconds: 6, size: '1280x720' },
    near: board
  })
  await tool.close()
  return video
}
const nodeById = (id) => page.locator(`.react-flow__node[data-id="${id}"]`)
const boardZoom = () =>
  page.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('.react-flow__viewport')).transform).a)
// Zooms the board in small wheel steps around an element until it reaches `zoom`.
// anchor 'right' keeps an element at the board's right edge in view: it grows leftwards.
async function zoomAt(locator, zoom, anchor = 'center') {
  await unfocus()
  const box = await boxOf(locator)
  const x = anchor === 'right' ? box.x + box.width - 8 : box.x + box.width / 2
  await moveTo(x, box.y + box.height / 2, 500)
  for (let i = 0; i < 40 && (await boardZoom()) < zoom; i++) {
    await page.mouse.wheel(0, -12)
    await settle(40)
    await shoot()
  }
}
// Drags an empty spot of the board so the element sits in its middle, as a person pans.
async function centerOn(locator) {
  await unfocus()
  const board = await boxOf(page.locator('.react-flow'))
  const box = await boxOf(locator)
  const dx = board.x + board.width / 2 - (box.x + box.width / 2)
  const dy = board.y + board.height / 2 - (box.y + box.height / 2)
  const from = { x: board.x + board.width * 0.35, y: board.y + board.height - 90 }
  await moveTo(from.x, from.y, 500)
  await page.mouse.down()
  await moveTo(from.x + dx, from.y + dy, 900)
  await page.mouse.up()
  await settle(300)
}
async function fitBoard() {
  await unfocus()
  await page.getByRole('button', { name: '适应屏幕' }).first().click()
  await settle(700)
  await shoot()
}

await page.evaluate(() => {
  const files = [...document.querySelectorAll('*')].some((el) => el.childElementCount === 0 && el.textContent === '选择一个工作区来浏览文件' && el.getBoundingClientRect().width > 0)
  if (files) document.querySelector('[aria-label="切换右侧边栏"]')?.click()
})
// Unrecorded pre-roll: clear first-visit hints so they don't cover the tour.
for (const old of (await canvasApi('list')).value) await canvasApi('remove', old.id)
await canvasApi('setGenerationsPerDay', 0)
await page.getByRole('button', { name: 'Got it' }).click({ timeout: 1500 }).catch(() => {})
await page.keyboard.press('Escape')
await settle(500)
await page.keyboard.press('Escape')
await page.getByRole('button', { name: '从侧边栏隐藏' }).first().click({ timeout: 1500 }).catch(() => {})
await text('自动化').first().click()
await settle(1200)
await page.getByRole('button', { name: '跳过导览' }).first().click({ timeout: 1500 }).catch(() => {})
await text('首页').first().click()
await settle(1200)
await tour(([a, b]) => window.__tour.cursor(a, b), cur.x, cur.y)
await settle(600)
if (!FROM) {
await card('HakoBot', 'AI 不是插件，是亚马逊运营的底座', 'AI isn’t a plug-in. It’s the foundation of your Amazon operations.', 2600)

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
await hover(await area('搜索词达到否定线', '参考售价'),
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
await click(page.getByRole('button', { name: '新建 bot、群聊或文件夹' }), 900)
await hover(page.getByRole('menuitem', { name: /新建 bot/ }).first(),
  '新建 Bot：从模板、空白或 .hakobot 文件开始', 'New bot: from a template, blank, or a .hakobot file', { ms: 1600, where: 'right' })
await unfocus()
await page.keyboard.press('ArrowRight')
await settle(700)
await shoot()
await click(page.getByRole('menuitem', { name: /浏览模板/ }), 1600)
await click(page.getByRole('dialog').getByText('亚马逊运营', { exact: true }), 1100)
await hover(await area('巡检主控', '每天早上巡检'),
  '6 个亚马逊运营 Bot：巡检主控每天早上巡检所有店铺', 'Six Amazon bots: the patrol lead checks every store each morning', { ms: 2800 })
await hover(await area('广告优化师', '利润核算员'),
  '还有广告优化师、关键词研究员、Listing 文案师、合规审核员、利润核算员', 'Plus an ads optimizer, keyword researcher, listing copywriter, compliance reviewer and profit analyst', { ms: 3200 })
await unfocus()
await page.keyboard.press('Escape')
await settle(800)
await shoot()

}

// Canvas
await click(text('画布').first(), 1300)
await hover(page.getByRole('button', { name: '新建画布' }),
  '画布：一块无限白板，规划主图、梳理广告结构、做复盘', 'Canvas: an infinite board for listing images, ad structure and reviews', { ms: 2400 })
await click(page.getByRole('button', { name: '新建画布' }), 700)
await hover(page.getByRole('menuitem', { name: '主图规划' }),
  '四个运营模板：主图规划、广告结构、巡检复盘、周会', 'Four templates: listing images, ad structure, patrol review, weekly review', { ms: 2600, where: 'right' })
await click(page.getByRole('menuitem', { name: '主图规划' }), 1800)
await hover(await area('图 1 主图', '图 7'),
  '主图规划：7 张图逐张写清画面内容和要证明的卖点', 'Listing plan: what each of the 7 images shows and the selling point it proves', { ms: 2800 })
await click(page.getByRole('button', { name: '店铺数据' }), 1100)
const productRow = page.getByRole('dialog').getByText('Adjustable Phone Stand, Aluminum').first()
await hover(productRow,
  '店铺数据：把商品、店铺近一周、体检发现、建议动作加入画布', 'Store data: put products, last week, findings and proposals on the canvas', { ms: 2600 })
await click(productRow, 1400)
await hover(page.locator('.react-flow__node-business').first(),
  '卡片显示售价、库存、销量和广告，数据更新卡片也更新', 'The card shows price, stock, sales and ads, and follows the store data', { ms: 2800 })
await unfocus()
await assistantDrafts()
await fitBoard()
hold(600)
await hover(await area('画布助手', '修改 3'),
  'Bot 的每批改动都记在这里，可以单独撤销；也可以设为先预览再确认', 'Every bot batch is listed here and can be undone; or have edits wait for your review', { ms: 3000 })
await zoomAt(page.locator('.react-flow__node-note').first(), 0.85)
await hover(await area('图 1 主图：白底', '图 3 场景'),
  'Bot 根据商品起草前三张图：画布助手模板自带画布工具', 'A bot drafts the first three images from the product; the Canvas assistant template has the canvas tool', { ms: 3200 })
const gen = page.locator('.react-flow__node-generation').first()
await click(page.locator('button', { hasText: /^Bot$/ }), 700)
await fitBoard()
await centerOn(gen)
await zoomAt(gen, 0.95)
await hover(gen,
  'Bot 请求生成主图：每一次付费生成都要你点“确认生成”', 'The bot asks for a listing image; every paid generation waits for you to confirm', { ms: 3000, where: 'right' })
await click(page.getByRole('button', { name: '确认生成' }), 300)
for (let i = 0; i < 8; i++) {
  await settle(450)
  await shoot()
}
await gen.locator('img').first().waitFor({ timeout: 15000 })
await settle(600)
await shoot()
await hover(gen,
  '图片用你自己接入的模型生成，放回画布', 'Images come from the model service you connect, back onto the canvas', { ms: 2800, where: 'right' })
await click(gen.getByRole('button', { name: '作为图片放到画布上' }), 1200)
await settle(900)
await fitBoard()
const board = await boxOf(page.locator('.react-flow'))
await moveTo(board.x + board.width / 2, board.y + board.height * 0.75, 400)
for (let i = 0; i < 4; i++) {
  await page.mouse.wheel(0, 14)
  await settle(40)
  await shoot()
}
await hover(page.locator('.react-flow__node-image').first(),
  '一键放到画布上，和主图规划、商品数据放在一起', 'One click puts it on the board, next to the plan and the product data', { ms: 2800, where: 'above' })

// Canvas: material and video
await canvasApi('setGenerationsPerDay', 200)
await hover(page.locator('.react-flow__node-image').first(),
  '在“Bot 接入”里给 Bot 每天几次免确认额度，它就能直接做素材', 'Give bots a daily allowance under Bots on canvases, and they make material on their own', { ms: 2800, where: 'above' })
const made = await assistantScenes()
await fitBoard()
for (let i = 0; i < 10; i++) {
  await settle(400)
  await shoot()
}
for (const scene of made.scenes) await nodeById(scene.nodeId).locator('img').first().waitFor({ timeout: 30000 })
await settle(500)
await fitBoard()
await centerOn(nodeById(made.scenes[1].nodeId))
await zoomAt(nodeById(made.scenes[1].nodeId), 0.6)
await hover(nodeById(made.scenes[0].nodeId),
  'Bot 把商品图和需求便签连进图片编辑：三张场景图，额度内直接生成', 'The bot wires the product image and a brief into image edits: three scenes, made at once within the allowance', { ms: 3400, where: 'right' })
const clip = await assistantVideo(made.canvasId, made.scenes[0])
await fitBoard()
await centerOn(nodeById(clip.nodeId))
await zoomAt(nodeById(clip.nodeId), 0.8)
await hover(nodeById(clip.nodeId),
  '分镜写进便签，第一张场景图作开头帧：发起 6 秒短视频', 'A storyboard note and the first scene as the opening frame: a 6-second video', { ms: 2600, where: 'left' })
for (let i = 0; i < 60; i++) {
  if (await nodeById(clip.nodeId).locator('video').count()) break
  await settle(500)
  await shoot()
}
await nodeById(clip.nodeId).locator('video').first().waitFor({ timeout: 60000 })
await settle(800)
await tour(([id]) => {
  const video = document.querySelector(`.react-flow__node[data-id="${id}"] video`)
  video.muted = true
  video.loop = true
  video.currentTime = 0
  void video.play()
}, clip.nodeId)
await hover(nodeById(clip.nodeId),
  '视频生成后直接在画布上播放，和场景图、分镜放在一起', 'The finished video plays right on the canvas, beside its scenes and storyboard', { ms: 4200, where: 'left' })

// Automations
if (!FROM) {
await click(text('自动化').first(), 1500)
await hover(await area('每日店铺巡检', '每周广告周报'),
  '自动化：每日巡检、到期复查、每周广告周报，一键创建', 'Automations: daily patrol, due reviews and a weekly ad report in one click', { ms: 3200, where: 'right' })
}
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
const out = FROM ? join(framesDir, 'partial.mp4') : join(here, 'hakobot-demo.mp4')
const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(framesDir, 'list.txt'),
  '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-movflags', '+faststart', out],
  { stdio: 'inherit' })
console.log(ff.status === 0 ? `wrote ${out}` : 'ffmpeg failed')
