import { Heart, Sparkles } from 'lucide-react'
import './StoryCard.css'

const themeBackgrounds = {
  original: null,
  midnight: 'linear-gradient(145deg,#080b1d,#18264b,#4354a8)',
  sunset: 'linear-gradient(145deg,#4b153d,#c24168,#fb923c)',
  mint: 'linear-gradient(145deg,#052e2b,#0f766e,#6ee7b7)',
  monochrome: 'linear-gradient(145deg,#111827,#374151,#9ca3af)',
}

function StoryCard({ story, showPrivateDetails = true, theme = 'original' }) {
  const title = story.privateName && !showPrivateDetails
    ? (story.fallbackTitle || 'Your #1 chat')
    : (story.title || 'Your year in review')
  const value = story.value || ''
  const description = story.description || ''
  const isLongTitle = title.length > 18
  const isLongValue = value.length > 10
  const isDense = title.length > 30 || description.length > 125 || value.length > 12

  return (
    <article className={`wrapped-story-card ${isDense ? 'is-dense' : ''}`} style={{ background: themeBackgrounds[theme] || story.background }}>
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
