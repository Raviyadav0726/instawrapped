
import JSZip from 'jszip'

const MAX_JSON_SIZE = 50 * 1024 * 1024

function identifyCategory(path) {
  const value = path.toLowerCase()

  if (value.includes('follower') || value.includes('following')) {
    return 'connections'
  }

  if (value.includes('like')) return 'likes'
  if (value.includes('comment')) return 'comments'
  if (value.includes('message') || value.includes('inbox')) return 'messages'
  if (value.includes('story')) return 'stories'
  if (value.includes('post') || value.includes('media')) return 'posts'

  return 'other'
}

export async function inspectInstagramZip(file) {
  if (!file || !file.name.toLowerCase().endsWith('.zip')) {
    throw new Error('Please select a valid ZIP file.')
  }

  const zip = await JSZip.loadAsync(file)
  const files = Object.values(zip.files).filter(
    entry => !entry.dir && entry.name.toLowerCase().endsWith('.json')
  )

  if (files.length === 0) {
    throw new Error(
      'No JSON files found. Please request your Instagram export in JSON format.'
    )
  }

  const inventory = []
  const categories = {
    connections: 0,
    likes: 0,
    comments: 0,
    messages: 0,
    stories: 0,
    posts: 0,
    other: 0,
  }

  for (const entry of files) {
    if (entry._data?.uncompressedSize > MAX_JSON_SIZE) {
      inventory.push({
        path: entry.name,
        category: identifyCategory(entry.name),
        status: 'skipped: file too large',
        rootKeys: [],
      })
      continue
    }

    try {
      const content = await entry.async('string')
      const data = JSON.parse(content)
      const category = identifyCategory(entry.name)

      categories[category] += 1

      inventory.push({
        path: entry.name,
        category,
        status: 'read',
        rootKeys:
          data && typeof data === 'object' && !Array.isArray(data)
            ? Object.keys(data).slice(0, 15)
            : ['array'],
      })
    } catch {
      inventory.push({
        path: entry.name,
        category: identifyCategory(entry.name),
        status: 'invalid JSON',
        rootKeys: [],
      })
    }
  }

  const detected = Object.entries(categories)
    .filter(([category, count]) => category !== 'other' && count > 0)
    .map(([category]) => category)

  return {
    totalJsonFiles: files.length,
    inventory,
    categories,
    detected,
  }
}
