// A stand-in OpenAI-compatible image service for the tour: it lists one image model and answers every
// image request with demo-stand.jpg, so the canvas segment shows a generation without a paid call.
// Run beside the dev app: node ../HakoBot-releases/video/mock-image-service.mjs
import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const image = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'demo-stand.jpg'))
const KEY = 'demo-key'
const MODEL = 'demo-image-model'

const send = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body))
}

createServer((req, res) => {
  const chunks = []
  req.on('data', (chunk) => chunks.push(chunk))
  req.on('end', () => {
    if (req.headers.authorization !== `Bearer ${KEY}`) return send(res, 401, { error: { message: 'bad key' } })
    const path = new URL(req.url, 'http://x').pathname.replace(/^\/v1/, '')
    if (req.method === 'GET' && path === '/models') {
      return send(res, 200, { data: [{ id: MODEL, object: 'model', supported_endpoint_types: ['image-generation'] }] })
    }
    if (req.method === 'POST' && path === '/images/generations') {
      // A short wait, so the tour shows the node generating.
      return setTimeout(() => send(res, 200, { data: [{ b64_json: image.toString('base64') }] }), 2500)
    }
    send(res, 404, { error: { message: 'not here' } })
  })
}).listen(8899, '127.0.0.1', () => console.log(`mock image service on http://127.0.0.1:8899/v1 (key ${KEY})`))
