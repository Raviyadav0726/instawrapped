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
  item => !item.dir && item.name.toLowerCase().endsWith('.json')
)

function category(p) {
  p = p.toLowerCase()

  if (p.includes('/messages/inbox/') || p.includes('messages/inbox/')) return 'inbox'
  if (p.includes('followers_and_following') && p.includes('followers_')) return 'followers'
  if (p.includes('followers_and_following') && p.includes('following')) return 'following'
  if (p.includes('/likes/') || p.includes('liked_posts')) return 'likes'
  if (p.includes('comment')) return 'comments'
  if (p.includes('saved')) return 'saved'
  if (p.includes('repost')) return 'reposts'
  if (p.includes('story')) return 'stories'
  if (p.includes('hashtag')) return 'hashtags'
  if (p.includes('poll') || p.includes('quiz') || p.includes('slider')) return 'stickers'
  if (p.includes('search')) return 'searches'
  if (p.includes('/media/') || p.includes('posts')) return 'media'

  return 'other'
}

function describe(value, depth = 0) {
  if (Array.isArray(value)) {
    return {
      type: 'array',
      length: value.length,
      itemShape: value.length && depth < 3
        ? describe(value[0], depth + 1)
        : undefined
    }
  }

  if (value && typeof value === 'object') {
    const result = {}

    for (const [key, item] of Object.entries(value).slice(0, 35)) {
      if (depth >= 3) {
        result[key] = typeof item
      } else if (Array.isArray(item)) {
        result[key] = {
          type: 'array',
          length: item.length,
          itemShape: item.length
            ? describe(item[0], depth + 1)
            : undefined
        }
      } else if (item && typeof item === 'object') {
        result[key] = describe(item, depth + 1)
      } else {
        result[key] = typeof item
      }
    }

    return result
  }

  return typeof value
}

const groups = {}

for (const entry of files) {
  const group = category(entry.name)

  if (group === 'other') continue

  if (!groups[group]) groups[group] = []
  groups[group].push(entry)
}

const output = {}

for (const [group, entries] of Object.entries(groups)) {
  output[group] = {
    fileCount: entries.length,
    samples: []
  }

  for (const entry of entries.slice(0, 2)) {
    const size = entry._data?.uncompressedSize

    if (typeof size === 'number' && size > 150 * 1024 * 1024) {
      output[group].samples.push({
        file: path.basename(entry.name),
        skipped: 'Over 150 MB'
      })
      continue
    }

    try {
      const data = JSON.parse(await entry.async('string'))

      output[group].samples.push({
        file: path.basename(entry.name),
        structure: describe(data)
      })
    } catch {
      output[group].samples.push({
        file: path.basename(entry.name),
        skipped: 'Could not parse'
      })
    }
  }
}

console.log(JSON.stringify(output, null, 2))
