// A stand-in OpenAI-compatible material service for the tour, so the canvas segment needs no paid call.
// Image: the demo product on a backdrop tinted by the prompt. Image edit: the sent image recoloured.
// Video: a slow zoom into the opening frame (input_reference) for `seconds`, made with ffmpeg.
// Run beside the dev app: node ../HakoBot-releases/video/mock-material-service.mjs (needs ffmpeg).
import { createServer } from 'node:http'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash, randomUUID } from 'node:crypto'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const KEY = 'demo-key'
const PRODUCT = join(dirname(fileURLToPath(import.meta.url)), 'demo-stand.jpg')
const MODELS = [
  { id: 'demo-image-model', object: 'model', supported_endpoint_types: ['image-generation'] },
  { id: 'demo-image-edit', object: 'model', supported_endpoint_types: ['image-edit'] },
  { id: 'demo-video-model', object: 'model', supported_endpoint_types: ['video-generation'] }
]
const work = mkdtempSync(join(tmpdir(), 'hakobot-tour-media-'))
const videos = new Map()
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args])
const tint = (text, salt) =>
  createHash('sha256').update(`${text}#${salt}`).digest().subarray(0, 3).toString('hex')
const sizeOf = (value, fallback) => (/^\d+x\d+$/.test(String(value)) ? String(value) : fallback)

function scene(prompt, index, size) {
  const [w] = size.split('x').map(Number)
  const out = join(work, `${randomUUID()}.png`)
  ff([
    '-f', 'lavfi', '-i', `color=c=0x${tint(prompt, index)}:s=${size}`,
    '-i', PRODUCT,
    '-filter_complex', `[1:v]scale=${Math.round(w * 0.6)}:-1[p];[0:v][p]overlay=(W-w)/2:(H-h)/2,vignette=PI/5`,
    '-frames:v', '1', out
  ])
  return readFileSync(out)
}

function edit(bytes, prompt, index) {
  const input = join(work, `${randomUUID()}.img`)
  const out = join(work, `${randomUUID()}.png`)
  writeFileSync(input, bytes)
  const hue = parseInt(tint(prompt, index).slice(0, 2), 16) % 360
  ff(['-i', input, '-vf', `hue=h=${hue}:s=1.3,eq=brightness=0.04,vignette=PI/6`, '-frames:v', '1', out])
  return readFileSync(out)
}

function video(reference, seconds, size, prompt) {
  const [w, h] = size.split('x').map(Number)
  const out = join(work, `${randomUUID()}.mp4`)
  const frames = Math.max(1, Math.min(Number(seconds) || 5, 12)) * 25
  const source = join(work, `${randomUUID()}.img`)
  writeFileSync(source, reference ?? scene(prompt, 0, size))
  ff([
    '-loop', '1', '-i', source,
    '-vf', `scale=${w * 2}:${h * 2}:force_original_aspect_ratio=increase,crop=${w * 2}:${h * 2},zoompan=z='min(zoom+0.0015,1.3)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=${size}:fps=25,format=yuv420p`,
    '-frames:v', String(frames), '-c:v', 'libx264', '-movflags', '+faststart', out
  ])
  return readFileSync(out)
}

const send = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

async function fields(req, body) {
  const type = req.headers['content-type'] ?? ''
  if (type.startsWith('multipart/')) {
    const form = await new Request('http://x', { method: 'POST', headers: { 'content-type': type }, body }).formData()
    const out = {}
    for (const [name, value] of form.entries()) {
      out[name] = typeof value === 'string' ? value : Buffer.from(await value.arrayBuffer())
    }
    return out
  }
  return body.length ? JSON.parse(body.toString('utf8')) : {}
}

createServer((req, res) => {
  const chunks = []
  req.on('data', (chunk) => chunks.push(chunk))
  req.on('end', async () => {
    try {
      if (req.headers.authorization !== `Bearer ${KEY}`) return send(res, 401, { error: { message: 'bad key' } })
      const path = new URL(req.url, 'http://x').pathname.replace(/^\/v1/, '')
      const body = await fields(req, Buffer.concat(chunks))
      const prompt = String(body.prompt ?? '')
      // Windows may clean the temp folder away while the service waits.
      mkdirSync(work, { recursive: true })
      if (req.method === 'GET' && path === '/models') return send(res, 200, { data: MODELS })
      if (req.method === 'POST' && path === '/images/generations') {
        const n = Math.max(1, Math.min(Number(body.n) || 1, 4))
        const data = Array.from({ length: n }, (_, i) => ({ b64_json: scene(prompt, i, sizeOf(body.size, '1024x1024')).toString('base64') }))
        // A short wait, so the tour shows the node generating.
        return setTimeout(() => send(res, 200, { data }), 2500)
      }
      if (req.method === 'POST' && path === '/images/edits') {
        const image = body.image ?? body['image[]']
        if (!Buffer.isBuffer(image)) return send(res, 400, { error: { message: 'no image' } })
        const data = [{ b64_json: edit(image, prompt, 0).toString('base64') }]
        return setTimeout(() => send(res, 200, { data }), 2000)
      }
      if (req.method === 'POST' && path === '/videos') {
        const reference = Buffer.isBuffer(body.input_reference) ? body.input_reference : null
        const id = randomUUID()
        videos.set(id, { status: 'in_progress', bytes: null })
        setTimeout(() => {
          try {
            videos.set(id, { status: 'completed', bytes: video(reference, body.seconds, sizeOf(body.size, '1280x720'), prompt) })
          } catch (error) {
            videos.set(id, { status: 'failed', error: String(error) })
          }
        }, 3000)
        return send(res, 200, { id, status: 'queued' })
      }
      const match = path.match(/^\/videos\/([^/]+)(\/content)?$/)
      if (req.method === 'GET' && match && videos.has(match[1])) {
        const entry = videos.get(match[1])
        if (match[2]) {
          res.writeHead(200, { 'content-type': 'video/mp4' })
          return res.end(entry.bytes)
        }
        return send(res, 200, { id: match[1], status: entry.status, ...(entry.error ? { error: { message: entry.error } } : {}) })
      }
      send(res, 404, { error: { message: 'not here' } })
    } catch (error) {
      send(res, 500, { error: { message: String(error).slice(0, 300) } })
    }
  })
}).listen(8899, '127.0.0.1', () => console.log(`mock material service on http://127.0.0.1:8899/v1 (key ${KEY})`))
