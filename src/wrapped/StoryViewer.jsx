
import { useRef, useState } from 'react'
import {
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  DownloadCloud,
} from 'lucide-react'

import StoryCard from './StoryCard'
import {
  exportSingleStory,
  exportAllStories,
} from './exportStories'

import './StoryViewer.css'

function StoryViewer({ stories = [], onClose }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')

  const cardRefs = useRef([])

  if (!stories.length) return null

  const currentStory = stories[activeIndex]

  function previousStory() {
    setActiveIndex(index => Math.max(0, index - 1))
    setError('')
  }

  function nextStory() {
    if (activeIndex === stories.length - 1) {
      onClose?.()
      return
    }

    setActiveIndex(index => Math.min(stories.length - 1, index + 1))
    setError('')
  }

  async function downloadCurrent() {
    try {
      setDownloading(true)
      setError('')

      await exportSingleStory(
        cardRefs.current[activeIndex],
        `instawrapped-story-${activeIndex + 1}.png`
      )
    } catch (err) {
      setError(err.message || 'Could not download this story.')
    } finally {
      setDownloading(false)
    }
  }

  async function downloadEverything() {
    try {
      setDownloading(true)
      setError('')

      const exportItems = stories.map((story, index) => ({
        element: cardRefs.current[index],
        filename: `instawrapped-story-${index + 1}.png`,
      }))

      await exportAllStories(exportItems)
    } catch (err) {
      setError(err.message || 'Could not download the stories.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="story-viewer">
      <div className="story-viewer-top">
        <div className="story-progress">
          {stories.map((story, index) => (
            <div className="story-progress-track" key={index}>
              <div
                className={`story-progress-fill ${
                  index <= activeIndex ? 'completed' : ''
                }`}
              />
            </div>
          ))}
        </div>

        <div className="story-viewer-heading">
          <span>INSTAGRAM WRAPPED</span>

          <button
            className="story-close"
            onClick={onClose}
            aria-label="Close stories"
          >
            <X size={23} />
          </button>
        </div>
      </div>

      <div className="story-stage">
        <button
          className="story-nav story-nav-left"
          onClick={previousStory}
          disabled={activeIndex === 0}
          aria-label="Previous story"
        >
          <ChevronLeft size={30} />
        </button>

        <div className="story-card-frame">
          <StoryCard story={currentStory} />
        </div>

        <button
          className="story-nav story-nav-right"
          onClick={nextStory}
          aria-label="Next story"
        >
          <ChevronRight size={30} />
        </button>
      </div>

      <div className="story-viewer-bottom">
        <span>
          {activeIndex + 1} / {stories.length}
        </span>

        <div className="story-actions">
          <button
            className="story-download-button"
            onClick={downloadCurrent}
            disabled={downloading}
          >
            <Download size={17} />
            {downloading ? 'Preparing...' : 'Download story'}
          </button>

          <button
            className="story-download-all"
            onClick={downloadEverything}
            disabled={downloading}
          >
            <DownloadCloud size={17} />
            Download all
          </button>
        </div>
      </div>

      {error && <p className="story-error">{error}</p>}

      {/* Render every card off-screen so all cards can be exported */}
      <div className="story-export-stage" aria-hidden="true">
        {stories.map((story, index) => (
          <div key={index} ref={element => {
            cardRefs.current[index] = element?.firstElementChild || null
          }}>
            <StoryCard story={story} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default StoryViewer
