import JSZip from 'jszip'
import fs from 'node:fs'
import path from 'node:path'

const zipPath = path.join(
  process.env.USERPROFILE,
  'Downloads',
  'instagram-doodh.wali.chaii-2026-12-24-le5Mb9fx.zip'
)

const zip = await JSZip.loadAsync(fs.readFileSync(zipPath))
const files = Object.values(zip.files).filter(
  entry => !entry.dir && entry.name.toLowerCase().endsWith('.json')
)

function collectLabels(value, output = new Set(), depth = 0) {
  if (depth > 5 || !value || typeof value !== 'object') return output

  if (Array.isArray(value)) {
    for (const item of value.slice(0, 3)) {
      collectLabels(item, output, depth + 1)
    }
    return output
  }

  if (Array.isArray(value.label_values)) {
    for (const item of value.label_values) {
      if (item?.label) output.add(item.label)
    }
  }

  for (const item of Object.values(value)) {
    if (item && typeof item === 'object') {
      collectLabels(item, output, depth + 1)
    }
  }

  return output
}

const output = []

for (const entry of files) {
  const name = entry.name.replace(/\\/g, '/')
  const lower = name.toLowerCase()

  if (
    !/likes|comments|saved|repost|story|hashtag|poll|quiz|slider|media|post|search|message|followers_and_following/.test(lower)
  ) continue

  const item = {
    file: name,
    size: entry._data?.uncompressedSize || 0,
  }

  if (
    /liked_posts|liked_comments|story_likes|saved_posts|reposts|stories\.json|post_comments|hype\.json/.test(lower)
  ) {
    try {
      const data = JSON.parse(await entry.async('string'))
      item.rootKeys = Array.isArray(data)
        ? ['array']
        : Object.keys(data || {})

      item.labels = [...collectLabels(data)]
    } catch {
      item.structure = 'Could not parse'
    }
  }

  output.push(item)
}

console.log(JSON.stringify(output, null, 2))
