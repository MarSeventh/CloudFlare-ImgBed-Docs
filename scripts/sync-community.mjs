// Refresh the two public avatar walls linked from the project README.
// Run with Node.js 24 LTS: node scripts/sync-community.mjs
import { writeFile } from 'node:fs/promises'

async function readWall(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30000) })
  if (!response.ok) throw new Error(url + ' returned ' + response.status)
  return response.text()
}

const [afdian, github] = await Promise.all([
  readWall('https://afdian-sponsors.sanyue.de/html'),
  readWall('https://contrib.rocks/image?repo=Marseventh/Cloudflare-ImgBed')
])

// Keep image data and public profile links only. Never embed the source HTML.
function avatar(markup) {
  const image = markup.match(/"(?<data>data:image\/(?:jpeg|png|webp|svg\+xml);base64,[A-Za-z0-9+/=]+)"/)
  if (!image) throw new Error('Unexpected avatar format')
  return image.groups.data
}

const sponsors = []
for (const [card, url] of afdian.matchAll(/<a href="(https:\/\/afdian\.com\/u\/[a-z0-9]+)"[^>]*>[\s\S]*?<\/a>/gi)) {
  const name = card.match(/title="([^"]+)"/)?.[1]
  if (!name) throw new Error('Missing sponsor name')
  sponsors.push({ name, url, image: avatar(card) })
}

const contributors = []
for (const [card, name] of github.matchAll(/<title>([a-z0-9-]+)<\/title>[\s\S]*?<\/svg>/gi)) {
  contributors.push({ name, url: 'https://github.com/' + name, image: avatar(card) })
}

if (!sponsors.length || !contributors.length ||
    sponsors.length !== afdian.match(/<img /g)?.length ||
    contributors.length !== github.match(/<image /g)?.length) {
  throw new Error('Incomplete community data. Check the source markup before updating.')
}

const target = new URL('../src/public/community.json', import.meta.url)
await writeFile(target, JSON.stringify({ sponsors, contributors }, null, 2) + '\n')
console.log('Sponsors:', sponsors.length, 'Contributors:', contributors.length)
