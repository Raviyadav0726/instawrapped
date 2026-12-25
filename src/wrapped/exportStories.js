import { toPng } from 'html-to-image'
import JSZip from 'jszip'

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}

function safeFilename(value) {
  return String(value || 'instawrapped-story')
    .replace(/[^a-z0-9-_]+/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90) || 'instawrapped-story'
}

async function captureStory(element) {
  if (!element) throw new Error('A story preview could not be found. Please close Share Studio and try again.')

  try {
    const dataUrl = await toPng(element, {
      pixelRatio: 3,
      cacheBust: true,
      backgroundColor: '#170d35',
      skipAutoScale: true,
    })
    const response = await fetch(dataUrl)
    if (!response.ok) throw new Error('The story image could not be prepared.')
    return await response.blob()
  } catch (error) {
    if (error instanceof Error && /story preview|could not be prepared/i.test(error.message)) throw error
    throw new Error('Could not render this story. Try again, or export fewer stories at once.', { cause: error })
  }
}

export async function exportSingleStory(element, filename = 'instawrapped-story.png') {
  const blob = await captureStory(element)
  downloadBlob(blob, safeFilename(filename.replace(/\.png$/i, '')) + '.png')
}

export async function exportAllStories(stories, archiveName = 'instawrapped-story-cards.zip') {
  const validStories = (stories || []).filter(story => story?.element)
  if (!validStories.length) {
    throw new Error('Select at least one story card before exporting.')
  }

  const zip = new JSZip()
  for (let index = 0; index < validStories.length; index++) {
    const story = validStories[index]
    const blob = await captureStory(story.element)
    const filename = safeFilename((story.filename || `instawrapped-story-${index + 1}.png`).replace(/\.png$/i, '')) + '.png'
    zip.file(filename, blob)
  }

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 },
  })
  downloadBlob(zipBlob, safeFilename(archiveName.replace(/\.zip$/i, '')) + '.zip')
}
