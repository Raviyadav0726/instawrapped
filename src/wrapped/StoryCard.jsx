import { Sparkles, Heart } from 'lucide-react'

function StoryCard({ story, cardRef }) {
  return (
    <div
      ref={cardRef}
      style={{
        width: '360px',
        height: '640px',
        boxSizing: 'border-box',
        padding: '34px 29px',
        overflow: 'hidden',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        isolation: 'isolate',
        color: '#ffffff',
        fontFamily: 'Arial, sans-serif',
        background: story.background || 'linear-gradient(145deg,#170d35,#6025a8,#e33b94)',
      }}
    >
      <div style={{
        position: 'absolute',
        width: '310px',
        height: '310px',
        borderRadius: '50%',
        background: 'rgba(255,255,255,.14)',
        filter: 'blur(55px)',
        top: '-110px',
        right: '-130px',
        zIndex: -1,
      }} />

      <div style={{
        position: 'absolute',
        width: '250px',
        height: '250px',
        borderRadius: '50%',
        border: '1px solid rgba(255,255,255,.16)',
        bottom: '-95px',
        left: '-105px',
        zIndex: -1,
      }} />

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '9px',
          fontSize: '11px',
          letterSpacing: '2px',
          fontWeight: 800,
        }}>
          <span style={{
            width: '30px',
            height: '30px',
            borderRadius: '11px',
            display: 'grid',
            placeItems: 'center',
            background: 'rgba(255,255,255,.17)',
            border: '1px solid rgba(255,255,255,.22)',
          }}>
            <span style={{ fontSize: "17px", fontWeight: 900 }}>◎</span>
          </span>
          INSTAGRAM WRAPPED
        </div>
        <Sparkles size={21} />
      </div>

      <div style={{ position: 'relative', zIndex: 1, marginTop: '20px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '9px 12px',
          borderRadius: '30px',
          border: '1px solid rgba(255,255,255,.25)',
          background: 'rgba(255,255,255,.11)',
          fontSize: '10px',
          fontWeight: 800,
          letterSpacing: '1.7px',
          textTransform: 'uppercase',
        }}>
          <span>{story.symbol || '✳'}</span>
          {story.eyebrow || 'YOUR YEAR IN REVIEW'}
        </div>

        <h1 style={{
          fontSize: story.title?.length > 19 ? '39px' : '48px',
          lineHeight: 1.02,
          letterSpacing: '-2px',
          margin: '27px 0 20px',
          fontWeight: 900,
          overflowWrap: 'anywhere',
          textShadow: '0 5px 30px rgba(0,0,0,.12)',
        }}>
          {story.title}
        </h1>

        {story.value && (
          <div style={{
            fontSize: story.value.length > 12 ? '49px' : '72px',
            lineHeight: 1.02,
            fontWeight: 900,
            letterSpacing: '-4px',
            margin: '24px 0',
            overflowWrap: 'anywhere',
            textShadow: '0 8px 35px rgba(0,0,0,.15)',
          }}>
            {story.value}
          </div>
        )}

        <p style={{
          fontSize: '16px',
          lineHeight: 1.65,
          opacity: 0.91,
          maxWidth: '285px',
          marginTop: '24px',
        }}>
          {story.description}
        </p>
      </div>

      <div style={{
        position: 'relative',
        zIndex: 1,
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTop: '1px solid rgba(255,255,255,.32)',
        paddingTop: '17px',
        fontSize: '10px',
        letterSpacing: '1.8px',
        fontWeight: 700,
      }}>
        <span>MADE OF YOUR MOMENTS</span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Heart size={12} fill="white" /> YOUR RECAP
        </span>
      </div>

      <div style={{
        position: 'absolute',
        right: '25px',
        bottom: '85px',
        fontSize: '90px',
        fontWeight: 900,
        opacity: 0.075,
        lineHeight: 1,
        pointerEvents: 'none',
        zIndex: -1,
      }}>
        {story.symbol || '✳'}
      </div>
    </div>
  )
}

export default StoryCard

