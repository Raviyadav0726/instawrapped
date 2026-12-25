import { useEffect, useRef, useState } from 'react'
import {
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  DownloadCloud,
  Pause,
  Play,
  Eye,
  EyeOff,
} from 'lucide-react'

import StoryCard from './StoryCard'
import {
  exportSingleStory,
  exportAllStories,
} from './exportStories'

import './StoryViewer.css'

const STORY_DURATION = 6500

function StoryViewer({ stories = [], onClose }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [downloading, setDownloading] = useState(false)
  const [paused, setPaused] = useState(false)
  const [showNames, setShowNames] = useState(true)
  const [direction, setDirection] = useState(1)
  const [error, setError] = useState('')
  const cardRefs = useRef([])
  const pointerStart = useRef(null)
  const swiped = useRef(false)

  const currentStory = stories[activeIndex]

  function goTo(index) {
    if (index < 0) return
    if (index >= stories.length) {
      onClose?.()
      return
    }
    setDirection(index > activeIndex ? 1 : -1)
    setActiveIndex(index)
    setError('')
  }

  function previousStory() {
    goTo(activeIndex - 1)
  }

  function nextStory() {
    goTo(activeIndex + 1)
  }

  useEffect(() => {
    if (paused || downloading) return undefined
    const timer = window.setTimeout(() => {
      if (activeIndex === stories.length - 1) onClose?.()
      else {
        setDirection(1)
        setActiveIndex(index => index + 1)
      }
    }, STORY_DURATION)
    return () => window.clearTimeout(timer)
  }, [activeIndex, paused, downloading, stories.length, onClose])

  useEffect(() => {
    function handleKey(event) {
      if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault()
        if (activeIndex >= stories.length - 1) onClose?.()
        else {
          setDirection(1)
          setActiveIndex(index => index + 1)
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setDirection(-1)
        setActiveIndex(index => Math.max(0, index - 1))
      } else if (event.key === 'Escape') {
        onClose?.()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [activeIndex, stories.length, onClose])

  if (!stories.length) return null

  function handlePointerDown(event) {
    pointerStart.current = { x: event.clientX, y: event.clientY }
  }

  function handlePointerUp(event) {
    if (!pointerStart.current) return
    const deltaX = event.clientX - pointerStart.current.x
    const deltaY = event.clientY - pointerStart.current.y
    pointerStart.current = null
    if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY)) {
      event.preventDefault()
      swiped.current = true
      if (deltaX < 0) nextStory()
      else previousStory()
    }
  }

  function handleStageClick(event) {
    if (swiped.current) {
      swiped.current = false
      return
    }
    if (event.target.closest('button')) return
    const bounds = event.currentTarget.getBoundingClientRect()
    if (event.clientX < bounds.left + bounds.width * 0.32) previousStory()
    else nextStory()
  }

  async function downloadCurrent() {
    try {
      setPaused(true)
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
      setPaused(false)
    }
  }

  async function downloadEverything() {
    try {
      setPaused(true)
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
      setPaused(false)
    }
  }

  return (
    <div className="story-viewer" role="dialog" aria-modal="true" aria-label="Your Instagram Wrapped stories">
      <div className="story-viewer-top">
        <div className="story-progress">
          {stories.map((story, index) => (
            <div className="story-progress-track" key={`${story.eyebrow}-${index}`}>
              <div
                key={`${activeIndex}-${index}`}
                className={`story-progress-fill ${
                  index < activeIndex ? 'completed' : index === activeIndex ? 'active' : ''
                }`}
                style={index === activeIndex ? { animationPlayState: paused || downloading ? 'paused' : 'running' } : undefined}
              />
            </div>
          ))}
        </div>
        <div className="story-viewer-heading">
          <span>INSTAGRAM WRAPPED <small>{String(activeIndex + 1).padStart(2, '0')} / {String(stories.length).padStart(2, '0')}</small></span>
          <div className="viewer-controls">
            <button className="story-pause" onClick={() => setPaused(value => !value)} aria-label={paused ? 'Resume stories' : 'Pause stories'}>
              {paused ? <Play size={17} /> : <Pause size={17} />}
            </button>
            <button className="story-close" onClick={onClose} aria-label="Close stories">
              <X size={23} />
            </button>
          </div>
        </div>
      </div>

      <div
        className={`story-stage ${direction > 0 ? 'slide-forward' : 'slide-backward'}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onClick={handleStageClick}
      >
        <button className="story-nav story-nav-left" onClick={previousStory} disabled={activeIndex === 0} aria-label="Previous story">
          <ChevronLeft size={30} />
        </button>
        <div className="story-card-frame" key={activeIndex}>
          <StoryCard story={currentStory} showPrivateDetails={showNames} />
        </div>
        <button className="story-nav story-nav-right" onClick={nextStory} aria-label="Next story">
          <ChevronRight size={30} />
        </button>
      </div>

      <div className="story-viewer-bottom">
        <span>{paused ? 'Paused' : 'Tap or swipe to explore'}</span>
        <div className="story-actions">
          {stories.some(story => story.privateName) && (
            <button className="story-privacy-toggle" onClick={() => setShowNames(value => !value)} aria-pressed={!showNames}>
              {showNames ? <Eye size={16} /> : <EyeOff size={16} />}
              {showNames ? 'Names visible' : 'Names hidden'}
            </button>
          )}
          <button className="story-download-button" onClick={downloadCurrent} disabled={downloading}>
            <Download size={17} /> {downloading ? 'Preparing...' : 'Download story'}
          </button>
          <button className="story-download-all" onClick={downloadEverything} disabled={downloading}>
            <DownloadCloud size={17} /> Download all
          </button>
        </div>
      </div>

      {error && <p className="story-error">{error}</p>}

      <div className="story-export-stage" aria-hidden="true">
        {stories.map((story, index) => (
          <div key={`${story.eyebrow}-${index}`} ref={element => {
            cardRefs.current[index] = element?.firstElementChild || null
          }}>
            <StoryCard story={story} showPrivateDetails={showNames} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default StoryViewer
