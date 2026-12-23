
import { Sparkles } from 'lucide-react'

function StoryCard({ story, cardRef }) {
  return (
    <div
      ref={cardRef}
      style={{
        width: '360px',
        height: '640px',
        boxSizing: 'border-box',
        padding: '38px 28px',
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        color: '#ffffff',
        fontFamily: 'Arial, sans-serif',
        background: story.background || 'linear-gradient(145deg,#170d35,#6025a8,#e33b94)',
      }}
    >
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '12px',
        letterSpacing: '2px',
        fontWeight: 700,
      }}>
        <span>INSTAGRAM WRAPPED</span>
        <Sparkles size={20} />
      </div>

      <div>
        <p style={{
          fontSize: '13px',
          letterSpacing: '3px',
          textTransform: 'uppercase',
          opacity: 0.8,
        }}>
          {story.eyebrow || 'YOUR YEAR IN REVIEW'}
        </p>

        <h1 style={{
          fontSize: '48px',
          lineHeight: 1.05,
          letterSpacing: '-2px',
          margin: '20px 0',
          overflowWrap: 'anywhere',
        }}>
          {story.title}
        </h1>

        {story.value && (
          <div style={{
            fontSize: '76px',
            lineHeight: 1,
            fontWeight: 900,
            letterSpacing: '-4px',
            margin: '25px 0',
          }}>
            {story.value}
          </div>
        )}

        <p style={{
          fontSize: '17px',
          lineHeight: 1.6,
          opacity: 0.88,
          maxWidth: '290px',
        }}>
          {story.description}
        </p>
      </div>

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: '1px solid rgba(255,255,255,.3)',
        paddingTop: '18px',
        fontSize: '11px',
        letterSpacing: '2px',
      }}>
        <span>MADE OF YOUR MOMENTS</span>
        <span>2026 ✦</span>
      </div>

      <div style={{
        position: 'absolute',
        width: '230px',
        height: '230px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,.08)',
        filter: 'blur(45px)',
        top: '20%',
        right: '-120px',
        pointerEvents: 'none',
      }} />
    </div>
  )
}

export default StoryCard
