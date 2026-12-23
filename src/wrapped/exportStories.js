
import { toPng } from 'html-to-image'
import JSZip from 'jszip'

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  link.click()

  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function exportSingleStory(element, filename = 'instawrapped-story.png') {
  if (!element) {
    throw new Error('Story card element not found.')
  }

  const dataUrl = await toPng(element, {
    pixelRatio: 3,
    cacheBust: true,
    backgroundColor: '#170d35',
  })

  const response = await fetch(dataUrl)
  const blob = await response.blob()

  downloadBlob(blob, filename)
}

export async function exportAllStories(stories) {
  if (!stories?.length) {
    throw new Error('No story cards available to export.')
  }

  const zip = new JSZip()

  for (let index = 0; index < stories.length; index++) {
    const story = stories[index]

    if (!story.element) continue

    const dataUrl = await toPng(story.element, {
      pixelRatio: 3,
      cacheBust: true,
      backgroundColor: '#170d35',
    })

    const response = await fetch(dataUrl)
    const blob = await response.blob()

    zip.file(
      story.filename || `instawrapped-story-${index + 1}.png`,
      blob
    )
  }

  const zipBlob = await zip.generateAsync({
    type: 'blob',
    compression: 'DEFLATE',
  })

  downloadBlob(zipBlob, 'instawrapped-story-cards.zip')
}
