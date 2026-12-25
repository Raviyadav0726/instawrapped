import { Heart, Sparkles } from 'lucide-react'
import './StoryCard.css'

function StoryCard({ story, showPrivateDetails = true }) {
  const title = story.privateName && !showPrivateDetails
    ? (story.fallbackTitle || 'Your #1 chat')
    : (story.title || 'Your year in review')
  const value = story.value || ''
  const description = story.description || ''
  const isLongTitle = title.length > 18
  const isLongValue = value.length > 10
  const isDense = title.length > 30 || description.length > 125 || value.length > 12

  return (
    <article className={`wrapped-story-card ${isDense ? 'is-dense' : ''}`} style={{ background: story.background }}>
      <div className="story-card-glow story-card-glow-one" />
      <div className="story-card-glow story-card-glow-two" />
      <div className="story-card-orbit story-card-orbit-one" />
      <div className="story-card-orbit story-card-orbit-two" />

      <header className="story-card-header">
        <div className="story-card-brand">
          <span className="story-card-brand-icon">◎</span>
          <span>INSTA<span>WRAPPED</span></span>
        </div>
        <Sparkles size={21} />
      </header>

      <main className="story-card-content">
        <div className="story-card-eyebrow">
          <span>{story.symbol || '✦'}</span>
          <span>{story.eyebrow || 'YOUR YEAR IN REVIEW'}</span>
        </div>
        <h1 className={`story-card-title ${isLongTitle ? 'is-long' : ''}`} title={title}>
          {title}
        </h1>
        {value && (
          <div className={`story-card-value ${isLongValue ? 'is-long' : ''}`}>
            {value}
          </div>
        )}
        <p className="story-card-description">{description}</p>
      </main>

      <footer className="story-card-footer">
        <span>MADE OF YOUR MOMENTS</span>
        <span><Heart size={12} fill="currentColor" /> YOUR RECAP</span>
      </footer>
      <span className="story-card-watermark">{story.symbol || '✦'}</span>
    </article>
  )
}

export default StoryCard
