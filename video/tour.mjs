// Records the HakoBot feature tour from a running dev app (CDP on 127.0.0.1:9358) seeded with the fictional
// "Demo Home US" store. Draws a cursor, highlight and bilingual tooltip into the page for the recording
// only. A hidden window draws slower than real time, so the tour runs on a virtual clock: every
// cursor or fade step is one captured frame at FPS, and holds repeat the last frame.
// From D:\DownLoad\HakoBot: node ../HakoBot-releases/video/tour.mjs <frames dir>
// The canvas segment needs mock-material-service.mjs running, seed-demo-canvas.mjs run, a Canvas
// assistant bot (its material part is the real bot at work, so it uses the AI account), and
// HAKOBOT_VIDEO_PROFILE set to the dev app's profile folder (the scripted drafts use the CLI).
// TOUR_FROM=canvas records from there to the end, into <frames dir>/partial.mp4; TOUR_UNTIL=material stops before the AI turn;
// TOUR_UNTIL=canvas records what comes before it, also into partial.mp4 (with DRY=1, a check that uses
// no AI account). The two halves join with ffmpeg; see README.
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
const UNTIL = process.env.TOUR_UNTIL ?? ''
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
// A running (tiny) screencast keeps the hidden window drawing: a frame takes 0.1 s instead of 2 s.
await cdp.send('Emulation.setFocusEmulationEnabled', { enabled: true })
cdp.on('Page.screencastFrame', (event) => cdp.send('Page.screencastFrameAck', { sessionId: event.sessionId }).catch(() => {}))
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 10, maxWidth: 64, maxHeight: 40 })

const LOGO =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path fill="#222452" d="M16 1 30 8v16l-14 7-14-7V8z"/><path fill="#50dec1" d="m16 3.5 10.5 5.25L16 14 5.5 8.75zM28 11v11.75l-11 5.5V16.5z"/><path fill="#50dec1" d="m5 14 3 1.5v4L5 18zm5 2.5 3 1.5v4l-3-1.5z"/><path fill="#222452" d="m20 20 5-2.5v2L20 22z"/></svg>'
await page.evaluate((logo) => {
  document.getElementById('tour-layer')?.remove()
  const layer = document.createElement('div')
  layer.id = 'tour-layer'
  layer.innerHTML = `
  <style>
    /* Toasts are about this computer's own skills and agents, not demo data. */
    [data-sonner-toaster] { display: none !important; }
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
  // An explicit clip keeps every frame 1440x900 (2160x1350 at the window's 1.5x) even when the hidden
  // window drops the emulation.
  const { data } = await cdp.send('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 90,
    clip: { x: 0, y: 0, width: 1440, height: 900, scale: 1 }
  })
  const file = join(framesDir, `f${String(frames.length).padStart(5, '0')}.jpg`)
  writeFileSync(file, Buffer.from(data, 'base64'))
  frames.push({ file, n: 1 })
}
function encode() {
  const lines = ['ffconcat version 1.0']
  for (const f of frames) lines.push(`file '${f.file.replaceAll('\\', '/')}'`, `duration ${((f.n * FRAME) / 1000).toFixed(3)}`)
  lines.push(`file '${frames.at(-1).file.replaceAll('\\', '/')}'`)
  writeFileSync(join(framesDir, 'list.txt'), lines.join('\n'))
  const total = frames.reduce((sum, f) => sum + f.n, 0) / FPS
  console.log(`captured ${frames.length} frames, ${total.toFixed(1)}s of video`)
  const out = FROM || UNTIL ? join(framesDir, 'partial.mp4') : join(here, 'hakobot-demo.mp4')
  const ff = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(framesDir, 'list.txt'),
    '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '22', '-movflags', '+faststart', out],
    { stdio: 'inherit' })
  console.log(ff.status === 0 ? `wrote ${out}` : 'ffmpeg failed')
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
  const steps = DRY ? 1 : Math.max(6, Math.round(ms / FRAME))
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
  if (DRY) steps = 1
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
// A transparent box over a screen region, so hover() can ring several cells at once.
async function region({ x, y, right, bottom }) {
  const tag = `t${tagN++}`
  await page.evaluate(([t, b]) => {
    const el = document.createElement('div')
    el.dataset.tour = t
    Object.assign(el.style, { position: 'fixed', pointerEvents: 'none', left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` })
    document.body.appendChild(el)
  }, [tag, { x, y, w: right - x, h: bottom - y }])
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
// Ends the run at a part's start when TOUR_UNTIL names it.
async function stopAt(part) {
  if (UNTIL !== part) return
  console.log(`stopped before ${part}`, frames.length, 'frames')
  await page.evaluate(() => document.getElementById('tour-layer')?.remove())
  await browser.close()
  if (!DRY) encode()
  process.exit(0)
}
// Rings the first `n` notes on the board (all by default).
async function notesRegion(n) {
  const notes = (await page.locator('.react-flow__node-note').all()).slice(0, n)
  const boxes = await Promise.all(notes.map((note) => note.boundingBox()))
  const edge = (pick, of) => pick(...boxes.map(of))
  return region({
    x: edge(Math.min, (b) => b.x) - 6,
    y: edge(Math.min, (b) => b.y) - 6,
    right: edge(Math.max, (b) => b.x + b.width) + 6,
    bottom: edge(Math.max, (b) => b.y + b.height) + 6
  })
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

// Close the right panel: it is open when a tall box starting in the window's right half covers its edge.
async function closeRightPanel() {
  const open = await page.evaluate(() => {
    for (let el = document.elementFromPoint(innerWidth - 40, innerHeight / 2); el && el !== document.body; el = el.parentElement) {
      const r = el.getBoundingClientRect()
      if (r.height > innerHeight * 0.7 && r.left > innerWidth * 0.5) return true
    }
    return false
  })
  if (open) await page.locator('[aria-label="切换右侧边栏"]').first().click()
  await settle(600)
}

// Unrecorded pre-roll: clear first-visit hints so they don't cover the tour.
for (const old of (await canvasApi('list')).value) await canvasApi('remove', old.id)
await canvasApi('setGenerationsPerDay', 0)
await page.getByRole('button', { name: 'Got it' }).click({ timeout: 1500 }).catch(() => {})
await page.getByRole('dialog').getByRole('button', { name: '关闭' }).last().click({ timeout: 1500 }).catch(() => {})
await page.getByRole('button', { name: '知道了' }).first().click({ timeout: 1500 }).catch(() => {})
await page.keyboard.press('Escape')
await settle(500)
await page.keyboard.press('Escape')
await page.getByRole('button', { name: '从侧边栏隐藏' }).first().click({ timeout: 1500 }).catch(() => {})
await text('自动化').first().click()
await settle(1200)
await page.getByRole('button', { name: '跳过导览' }).first().click({ timeout: 1500 }).catch(() => {})
await text('首页').first().click()
await settle(1200)
await closeRightPanel()
await tour(([a, b]) => window.__tour.cursor(a, b), cur.x, cur.y)
await settle(600)
if (FROM) {
  // Start where the first half ends, so the two join without a jump.
  await text('亚马逊业务').first().click()
  await tab('代理接入').click()
  await settle(1500)
}
if (!FROM) {
await card('HakoBot', 'AI 不是插件，是亚马逊运营的底座', 'AI isn’t a plug-in. It’s the foundation of your Amazon operations.', 2600)

// Home
await hover(await area('Demo Home US', '待审批'),
  '首页：待审批、待执行、到期复查、需处理，一眼看清', 'Home: approvals, executions, reviews and findings at a glance', { ms: 2800 })

// Amazon business: overview
await click(text('亚马逊业务').first(), 1500)
await hover(await area('广告花费', 'TACOS'),
  '总览：近 7 天广告与销售，对照目标 ACoS / TACOS', 'Overview: last 7 days of ads and sales against your targets', { ms: 3000 })
await hover(await area('推广阶段', '按产品'),
  '推广阶段按每个产品自己的广告首单日计算，每个阶段有自己的 ACoS 上限', 'Each product’s stage counts from its own first ad order, with its own ACoS cap', { ms: 3000 })

// Listing operator filter
const operatorButton = page.getByRole('button', { name: /Listing负责人|小周/ }).first()
await click(operatorButton, 900)
const operatorRow = (name) => page.locator('div.group').filter({ hasText: name }).first()
await hover(operatorRow('小周'),
  '按 Listing 负责人筛选：只看自己负责的产品', 'Filter by Listing operator: see only the products you run', { ms: 2000, where: 'right' })
await click(operatorRow('小周').getByRole('button', { name: '仅筛选此项' }), 500)
await click(page.getByRole('button', { name: '确定', exact: true }), 1500)
await click(tab('商品'), 1300)
await hover(page.locator('tr').filter({ hasText: 'DH-LAMP-02' }).first(),
  '商品、备货、发现和动作池都跟着筛选变化', 'Products, restock, findings and actions follow the filter', { ms: 2800 })
await click(operatorButton, 900)
await click(page.getByRole('button', { name: '全部负责人', exact: true }), 1200)
await click(tab('总览'), 1300)

await wheel(560)
await hover(await area('搜索词达到否定线', '参考售价'),
  '程序体检：运营规则全量跑一遍，每条发现附数字和规则', 'App checks: every playbook rule on everything, each finding with its numbers', { ms: 3200 })
await wheel(-900)
await hover(page.getByRole('button', { name: '立即检查' }),
  '导入新数据、修改运营配置或巡检后自动重查，面板自动刷新', 'Checks rerun and panels refresh after imports, setting changes and patrols', { ms: 2600 })

// Dashboard
await click(tab('数据看板'), 1500)
await hover(await area('销售额', '广告点击'),
  '数据看板：销售、订单、广告和退货，每项都和上一周期对比', 'Dashboard: sales, orders, ads and returns, each against the previous period', { ms: 3000 })
await hover(page.locator('svg').filter({ has: page.locator('polyline') }).first(),
  '每日销售额与广告花费走势，再按店铺和 Top ASIN 拆开看', 'Daily sales and ad spend, then split by store and top ASIN', { ms: 2800, where: 'above' })

// Patrols
await click(tab('巡检'))
await hover(await area('G1 广告首单时钟已设定', 'G6'),
  'Bot 巡检：6 道门禁由程序判定，不靠 AI 自述', 'Bot patrols: six gates judged by the app, not the AI', { ms: 3200 })

// Action pool: grouped by campaign and ad group, one line of reason each, evidence on click
await click(tab('动作池'), 1300)
await hover(await area('SP DH-STAND-01 Manual', '活动近 14 天'),
  '动作池：建议按广告活动和广告组排好，这个活动花了多少、出了几单，一行看清', 'Action pool: proposals grouped by campaign and ad group, with what each campaign spent and sold', { ms: 3200 })
await hover(await area('近 14 天 ACoS 为 35.4%', '竞价下调'),
  '每条都用一句话说清：出了什么问题，建议怎么改', 'Each one says in a sentence what is wrong and what to change', { ms: 3000 })
await click(page.locator('td button[aria-expanded=false]').filter({ hasText: 'phone stand metal' }), 700)
await hover(await area('依据数据', '对应规则'),
  '点开看依据：数据、命中的阈值、预期影响和对应规则', 'Open it for the evidence: numbers, threshold, expected impact and the rule', { ms: 3400 })
await hover(page.getByRole('button', { name: '批准' }).first(),
  'AI 只能提交建议，批准和授权只属于你', 'AI can only propose; approving and authorizing is yours', { ms: 2200 })
await click(page.getByRole('button', { name: '批准' }).first(), 1500)
await unfocus()
await page.getByText(/^已批准，待上传/).first().evaluate((el) => el.scrollIntoView({ block: 'center' }))
await settle(500)
await shoot()
hold(300)
await hover(await area('phone stand metal', '授权 Bot 执行'),
  '批准后导出表格自己上传，或授权 Bot 执行并回读核对', 'Then export a sheet to upload, or authorize a bot to apply it and read it back', { ms: 3000, where: 'above' })

// Restock
await click(tab('备货建议'), 1500)
await hover(await area('DH-LAMP-02', 'DH-MAT-03'),
  '备货建议：每个商品还能卖几天、该发多少货、采购多少、最晚哪天动手', 'Restock: days left, how much to ship and buy, and the latest day to act', { ms: 3600 })
await click(page.locator('td button[aria-expanded=false]').filter({ hasText: 'DH-MAT-03' }), 700)
await hover(await area('日销量', '采购交期'),
  '点开就是完整算式：日销量、FBA 库存、在途和各段天数，都能核对', 'Open a product for the full sum: daily sales, FBA stock, inbound and every lead time', { ms: 3800, where: 'above' })
await click(page.getByRole('button', { name: '补货规则' }), 900)
await hover(page.getByRole('dialog').first(),
  '头程、交期、安全天数按店铺设置；只给建议，不会下单', 'Lead times and safety days are set per store; it advises and never places an order', { ms: 3000, where: 'right' })
await unfocus()
await page.keyboard.press('Escape')
await settle(700)
await shoot()

// Data
await click(tab('数据'), 1300)
await hover(await area('件数', '销售额'),
  '数据：订单、广告、库存、结算、退货和流量，按店铺和日期查询', 'Data: orders, ads, stock, settlements, returns and traffic by store and date', { ms: 2800 })
await wheel(420)
const wasteRow = text('phone stand metal').first().locator('xpath=ancestor::tr[1]')
const waste = Math.round(Number((await wasteRow.locator('td').nth(2).innerText()).replace(/,/g, '')))
await hover(wasteRow,
  `花费 $${waste}、0 单的搜索词，一眼就能看到`, `A $${waste} search term with zero orders stands right out`, { ms: 2600 })
await wheel(-600)

// Imports
await click(tab('报表导入'), 1100)
await hover(await area('业务报告', '广告搜索'),
  '8 类 Amazon 报表：手动导入，或由 Bot 从领星拉取；重复周期只算一次', 'Eight Amazon report types, imported or pulled from Lingxing; overlaps count once', { ms: 3000, where: 'above' })
await hover(text('回滚').first(), '每次导入都能一键回滚', 'Every import can be rolled back', { ms: 2000 })

// Data integrations (MCP)
await click(tab('数据接入'), 1200)
await hover(await area('领星 ERP', 'Helium 10'),
  '数据接入（MCP）：领星、赛狐、卖家精灵、Sorftime、Helium 10、西柚洞察，或你自己的 MCP', 'Data integrations (MCP): Lingxing, Saihu, SellerSprite, Sorftime, Helium 10, Xiyou, or your own', { ms: 3400, where: 'above' })
await hover(await area('让所有 Bot 使用这些数据接入', '只有你能在这里更改'),
  '一个开关，让所有 Bot 都能用；只读，密钥加密保存在本机', 'One switch shares them with every bot; read-only, keys encrypted on this computer', { ms: 2800 })

// Products: each one's own first ad order and head freight
await click(tab('商品'), 1200)
const productTable = page.getByRole('table').first().locator('xpath=..')
await hover(productTable,
  '商品：每个产品的负责人、库存、近 30 天销量和成本', 'Products: operators, stock, 30-day sales and cost for each one', { ms: 2400 })
await unfocus()
for (let i = 0; i < 8; i++) {
  await page.mouse.wheel(120, 0)
  await settle(60)
  await shoot()
}
const firstAd = await boxOf(page.getByRole('columnheader', { name: '广告首单' }))
const freight = await boxOf(page.getByRole('columnheader', { name: '单件头程' }))
const tableBox = await boxOf(productTable)
await hover(await region({ x: firstAd.x, y: firstAd.y, right: freight.x + freight.width, bottom: tableBox.y + tableBox.height - 14 }),
  '每个产品自己的广告首单日和单件头程：领星自动获取，也可以手动改', 'Each product’s own first ad order and head freight: from Lingxing or set by hand', { ms: 3400 })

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
const templates = page.getByRole('dialog')
const templateRow = (name) => templates.getByText(name, { exact: true }).first()
await hover(templateRow('巡检主控'),
  '7 个亚马逊运营 Bot 模板：巡检主控每天早上巡检所有店铺', 'Seven Amazon bot templates: the patrol lead checks every store each morning', { ms: 2800, where: 'right' })
await hover(templateRow('广告优化师'),
  '还有广告优化师、关键词研究员、Listing 文案师、合规审核员、利润核算员和画布助手', 'Plus ads, keywords, listing copy, compliance, profit and canvas bots', { ms: 3200, where: 'right' })
await unfocus()
await page.keyboard.press('Escape')
await settle(800)
await shoot()

}

await stopAt('canvas')

// Canvas
await click(text('画布').first(), 1300)
await hover(page.getByRole('button', { name: '新建画布' }),
  '画布：一块无限白板，规划主图、梳理广告结构、做复盘', 'Canvas: an infinite board for listing images, ad structure and reviews', { ms: 2400 })
await click(page.getByRole('button', { name: '新建画布' }), 700)
await hover(page.getByRole('menuitem', { name: '主图规划' }),
  '四个运营模板：主图规划、广告结构、巡检复盘、周会', 'Four templates: listing images, ad structure, patrol review, weekly review', { ms: 2600, where: 'right' })
await click(page.getByRole('menuitem', { name: '主图规划' }), 1800)
await hover(await notesRegion(),
  '主图规划：7 张图逐张写清画面内容和要证明的卖点', 'Listing plan: what each of the 7 images shows and the selling point it proves', { ms: 2800 })
await click(page.getByRole('button', { name: '店铺数据' }), 1100)
const productRow = page.getByRole('dialog').getByText('Adjustable Phone Stand, Aluminum').first()
await hover(productRow,
  '店铺数据：把商品、店铺近一周、体检发现、建议动作加入画布', 'Store data: put products, last week, findings and proposals on the canvas', { ms: 2600 })
await click(productRow, 1400)
await fitBoard()
await hover(page.locator('.react-flow__node-business').first(),
  '卡片显示售价、库存、销量和广告，数据更新卡片也更新', 'The card shows price, stock, sales and ads, and follows the store data', { ms: 2800 })
await unfocus()
await assistantDrafts()
await fitBoard()
hold(600)
await hover(await area('画布助手', '修改 3'),
  'Bot 的每批改动都记在这里，可以单独撤销；也可以设为先预览再确认', 'Every bot batch is listed here and can be undone; or have edits wait for your review', { ms: 3000 })
await zoomAt(page.locator('.react-flow__node-note').first(), 0.85)
await hover(await notesRegion(3),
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

// Canvas: material and video. The Canvas assistant builds the flow from one command; the person starts
// each node, which calls the model service they set up.
await stopAt('material')
const askBox = page.getByPlaceholder(/想让 Bot 在这块画布上做什么/)
if (!(await askBox.count())) await click(page.getByRole('button', { name: 'Bot', exact: true }), 900)
await hover(askBox,
  '把活交给画布助手：一句话说清要什么素材', 'Hand the job to the Canvas assistant in one sentence', { ms: 2200 })
await click(askBox, 300)
const ASK = '用画布上的主图搭一个素材流程：三张场景图（浅色木桌配笔记本电脑的清晨窗光、竖放手机视频通话、底座转轴特写），支架形状和颜色不变；再用第一张场景图做一段 6 秒短视频，镜头缓慢推近，不加文字。'
for (let i = 3; i < ASK.length + 3; i += 3) {
  await askBox.fill(ASK.slice(0, i))
  await shoot()
}
hold(900)
const [{ id: boardId }] = (await canvasApi('list')).value
const before = new Set((await canvasApi('get', boardId)).value.nodes.map((node) => node.id))
await click(page.getByRole('button', { name: '发送', exact: true }), 700)
await fitBoard()
await hover(page.locator('.react-flow'),
  '画布助手动手搭流程：建节点、写提示词、连线（以下快进）', 'The Canvas assistant builds the flow: nodes, prompts and arrows (sped up)', { ms: 2200, at: [60, 60] })
await unfocus()
// Time-lapse of the build: a frame whenever the board changes, a short one while it thinks.
const purposeOf = (node) => node.data?.purpose ?? ''
let lastSign = ''
let stableSince = Date.now()
let edits = []
let clip = null
const startedAt = Date.now()
while (Date.now() - startedAt < 10 * 60 * 1000) {
  await settle(3000)
  const doc = (await canvasApi('get', boardId)).value
  const fresh = doc.nodes.filter((node) => !before.has(node.id))
  edits = fresh.filter((node) => purposeOf(node) === 'image-edit')
  clip = fresh.find((node) => purposeOf(node) === 'video') ?? null
  const sign = `${fresh.length}|${doc.edges.length}`
  if (sign !== lastSign) {
    lastSign = sign
    stableSince = Date.now()
    await fitBoard()
    hold(700)
  } else {
    await shoot()
    hold(120)
  }
  if (edits.length >= 3 && clip && Date.now() - stableSince > 15000) break
}
if (!clip || edits.length < 3) throw new Error('The Canvas assistant did not build three scenes and a video')
await settle(600)
await fitBoard()
await hover(nodeById(clip.id),
  '流程搭好了，但一个都没运行：生成由你来点', 'The flow is built and nothing has run: you start each node', { ms: 2800, where: 'left' })
// The person starts each scene, then the video.
const generateOn = (node) => nodeById(node.id).getByRole('button', { name: '生成', exact: true })
let told = false
for (const edit of edits) {
  await centerOn(nodeById(edit.id))
  await click(generateOn(edit), 500)
  if (!told) {
    told = true
    await hover(nodeById(edit.id),
      '点“生成”才会调用你自己接入的模型服务', 'Generate calls the model service you connected, nothing else', { ms: 2600, where: 'right' })
  }
}
await fitBoard()
for (let i = 0; i < 40; i++) {
  const shown = await Promise.all(edits.map(async (edit) => (await nodeById(edit.id).locator('img').count()) > 0))
  if (shown.every(Boolean)) break
  await settle(700)
  await shoot()
}
await settle(600)
await fitBoard()
hold(900)
await centerOn(nodeById(clip.id))
await click(generateOn(clip), 500)
for (let i = 0; i < 80; i++) {
  if (await nodeById(clip.id).locator('video').count()) break
  await settle(700)
  await shoot()
}
await nodeById(clip.id).locator('video').first().waitFor({ timeout: 60000 })
await settle(800)
await zoomAt(nodeById(clip.id), 0.8)
await tour(([id]) => {
  const video = document.querySelector(`.react-flow__node[data-id="${id}"] video`)
  video.muted = true
  video.loop = true
  video.currentTime = 0
  void video.play()
}, clip.id)
await hover(nodeById(clip.id),
  '画布助手搭流程，你来点生成：三张场景图和 6 秒短视频，直接在画布上播放', 'The assistant builds, you press Generate: three scenes and a 6-second video, playing on the board', { ms: 4200, where: 'left' })

// Automations
// The page's host status line names this computer's own SSH hosts, which are not demo data.
await page.evaluate(() => {
  const hide = () => {
    for (const el of document.querySelectorAll('main *, [role=main] *, body > div *')) {
      if (el.childElementCount <= 3 && /^无法检查 \S/.test(el.textContent ?? '') && !el.closest('#tour-layer')) el.style.visibility = 'hidden'
    }
  }
  window.__tourHostHider = new MutationObserver(hide)
  window.__tourHostHider.observe(document.body, { childList: true, subtree: true })
})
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

encode()
