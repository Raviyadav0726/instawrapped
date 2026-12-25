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
  Palette,
  Check,
  Square,
  Sparkles,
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
  const [showStudio, setShowStudio] = useState(false)
  const [selectedIndexes, setSelectedIndexes] = useState(() => stories.map((_, index) => index))
  const [theme, setTheme] = useState('original')
  const [previewIndex, setPreviewIndex] = useState(0)
  const cardRefs = useRef([])
  const pointerStart = useRef(null)
  const swiped = useRef(false)

  const currentStory = stories[activeIndex]
  const selectedSet = new Set(selectedIndexes)
  const selectedPreviewIndex = selectedSet.has(previewIndex) ? previewIndex : (selectedIndexes[0] ?? 0)
  const themes = [
    { id: 'original', label: 'Original', swatch: 'linear-gradient(135deg,#7c3aed,#ec4899)' },
    { id: 'midnight', label: 'Midnight', swatch: 'linear-gradient(135deg,#080b1d,#4354a8)' },
    { id: 'sunset', label: 'Sunset', swatch: 'linear-gradient(135deg,#c24168,#fb923c)' },
    { id: 'mint', label: 'Mint', swatch: 'linear-gradient(135deg,#0f766e,#6ee7b7)' },
    { id: 'monochrome', label: 'Mono', swatch: 'linear-gradient(135deg,#111827,#9ca3af)' },
  ]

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
      if (showStudio) {
        if (event.key === 'Escape') { setShowStudio(false); setPaused(false) }
        return
      }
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
  }, [activeIndex, stories.length, onClose, showStudio])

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

  function toggleSelected(index) {
    setSelectedIndexes(current => current.includes(index)
      ? current.filter(item => item !== index)
      : [...current, index].sort((a, b) => a - b))
    setPreviewIndex(index)
  }

  function selectAll() {
    setSelectedIndexes(stories.map((_, index) => index))
  }

  function selectNone() {
    setSelectedIndexes([])
  }

  async function downloadSelected() {
    let exported = false
    if (!selectedIndexes.length) {
      setError('Select at least one story to export.')
      return
    }
    try {
      setPaused(true)
      setDownloading(true)
      setError('')
      const exportItems = selectedIndexes.map(index => ({
        element: cardRefs.current[index],
        filename: `instawrapped-story-${String(index + 1).padStart(2, '0')}.png`,
      }))
      await exportAllStories(exportItems, 'instawrapped-selected-stories.zip')
      exported = true
      setShowStudio(false)
      setPaused(false)
    } catch (err) {
      setError(err.message || 'Could not export the selected stories.')
    } finally {
      setDownloading(false)
      if (!exported) setPaused(true)
    }
  }

  async function downloadPreview() {
    if (!selectedIndexes.length) return
    try {
      setPaused(true)
      setDownloading(true)
      setError('')
      await exportSingleStory(cardRefs.current[selectedPreviewIndex], `instawrapped-story-${selectedPreviewIndex + 1}.png`)
    } catch (err) {
      setError(err.message || 'Could not download this story.')
    } finally {
      setDownloading(false)
      setPaused(true)
    }
  }

  async function downloadEverything() {
    try {
      setPaused(true)
      setDownloading(true)
      setError('')
      const exportItems = stories.map((_, index) => ({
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
          <StoryCard story={currentStory} showPrivateDetails={showNames} theme={theme} />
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
          <button className="story-studio-button" onClick={() => { setPaused(true); setShowStudio(true) }} disabled={downloading}>
            <Palette size={17} /> Share Studio
          </button>
          <button className="story-download-button" onClick={downloadCurrent} disabled={downloading}>
            <Download size={17} /> {downloading ? 'Preparing...' : 'Download story'}
          </button>
          <button className="story-download-all" onClick={downloadEverything} disabled={downloading}>
            <DownloadCloud size={17} /> Download all
          </button>
        </div>
      </div>

      {error && <p className="story-error">{error}</p>}

      {showStudio && (
        <div className="share-studio-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) { setShowStudio(false); setPaused(false) } }}>
          <section className="share-studio" role="dialog" aria-modal="true" aria-labelledby="share-studio-title">
            <header className="share-studio-header">
              <div><span className="share-studio-kicker">MAKE IT YOURS</span><h2 id="share-studio-title">Share Studio</h2><p>Choose the stories you want to keep or share.</p></div>
              <button className="share-studio-close" onClick={() => { setShowStudio(false); setPaused(false) }} aria-label="Close Share Studio"><X size={21} /></button>
            </header>
            <div className="share-studio-layout">
              <div className="share-studio-editor">
                <div className="share-studio-section-heading"><strong>Your stories</strong><span>{selectedIndexes.length} of {stories.length} selected</span></div>
                <div className="share-studio-selection-actions"><button onClick={selectAll}><Check size={15} /> Select all</button><button onClick={selectNone}><Square size={15} /> Clear</button></div>
                <div className="share-studio-story-list">
                  {stories.map((story, index) => {
                    const selected = selectedSet.has(index)
                    const label = story.privateName && !showNames ? (story.fallbackTitle || 'Private story') : story.title
                    return (
                      <button type="button" className={`share-studio-story-option ${selected ? 'is-selected' : ''} ${previewIndex === index ? 'is-previewed' : ''}`} key={`${story.eyebrow}-${index}`} onClick={() => { toggleSelected(index); setPreviewIndex(index) }} aria-pressed={selected}>
                        <span className="share-studio-check">{selected && <Check size={13} />}</span>
                        <span className="share-studio-story-copy"><strong>{story.eyebrow}</strong><small>{label || 'Your story'}</small></span>
                      </button>
                    )
                  })}
                </div>
                <div className="share-studio-section-heading theme-heading"><strong>Choose a look</strong><span>Applies to every export</span></div>
                <div className="share-studio-themes">
                  {themes.map(item => <button key={item.id} className={`share-studio-theme ${theme === item.id ? 'is-active' : ''}`} onClick={() => setTheme(item.id)} aria-pressed={theme === item.id}><span style={{ background: item.swatch }} /><small>{item.label}</small></button>)}
                </div>
                {stories.some(story => story.privateName) && (
                  <label className="share-studio-privacy"><input type="checkbox" checked={!showNames} onChange={event => setShowNames(!event.target.checked)} /><span><strong>Hide personal names</strong><small>Private names are replaced with neutral labels in previews and exports.</small></span></label>
                )}
              </div>
              <aside className="share-studio-preview-panel">
                <div className="share-studio-section-heading"><strong>Live preview</strong><span>9:16 story</span></div>
                {selectedIndexes.length ? (
                  <>
                    <div className="share-studio-preview-card"><StoryCard story={stories[selectedPreviewIndex]} showPrivateDetails={showNames} theme={theme} /></div>
                    <p className="share-studio-preview-caption">Previewing story {selectedPreviewIndex + 1} of {stories.length}</p>
                    <button className="share-studio-download-one" onClick={downloadPreview} disabled={downloading}><Download size={16} /> Download preview PNG</button>
                  </>
                ) : <div className="share-studio-empty"><Sparkles size={24} /><strong>No stories selected</strong><span>Select at least one story to preview and export.</span></div>}
              </aside>
            </div>
            <footer className="share-studio-footer"><span>High-resolution PNG · Private details follow your setting</span><button onClick={downloadSelected} disabled={downloading || !selectedIndexes.length}><DownloadCloud size={17} /> {downloading ? 'Preparing export…' : `Export ${selectedIndexes.length} ${selectedIndexes.length === 1 ? 'story' : 'stories'} as ZIP`}</button></footer>
          </section>
        </div>
      )}

      <div className="story-export-stage" aria-hidden="true">
        {stories.map((story, index) => (
          <div key={`${story.eyebrow}-${index}`} ref={element => {
            cardRefs.current[index] = element?.firstElementChild || null
          }}>
            <StoryCard story={story} showPrivateDetails={showNames} theme={theme} />
          </div>
        ))}
      </div>
    </div>
  )
}

export default StoryViewer
