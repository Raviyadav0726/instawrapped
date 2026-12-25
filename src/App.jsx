import { useRef, useState, lazy, Suspense } from 'react'
import {
  ArrowRight, ArrowUpRight, UploadCloud, FileArchive, ShieldCheck,
  Sparkles, Heart, Users, MessageCircle, Zap, X, CheckCircle2,
  LockKeyhole, LoaderCircle, FileSearch, Eye, MessageSquare,
  Camera, TrendingUp, Download, Bookmark, CalendarDays,
  Clock3, Flame, RefreshCw,
} from 'lucide-react'
import { analyzeInstagramExport } from './analytics/analyzeInstagramExport'
const StoryViewer = lazy(() => import('./wrapped/StoryViewer'))
import './App.css'

const numberFormat = new Intl.NumberFormat('en-IN')
const formatNumber = value => numberFormat.format(value || 0)

const metricOptions = [
  { key: 'totalActivities', label: 'All activity', icon: Zap },
  { key: 'likes', label: 'Post likes', icon: Heart },
  { key: 'storyLikes', label: 'Story likes', icon: Eye },
  { key: 'comments', label: 'Comments', icon: MessageSquare },
  { key: 'commentLikes', label: 'Comment likes', icon: Heart },
  { key: 'savedPosts', label: 'Saved posts', icon: Bookmark },
  { key: 'polls', label: 'Sticker responses', icon: Sparkles },
  { key: 'ownStories', label: 'Stories posted', icon: Camera },
  { key: 'reposts', label: 'Reposts', icon: RefreshCw },
]

function buildPersonality(result) {
  const stats = result.stats
  const activity = result.activity

  if (stats.savedPosts >= 25 && stats.savedPosts >= stats.likes / 3) {
    return {
      name: 'The Collector',
      emoji: '📚',
      description: 'You save the good stuff. Your feed is basically a personal library.',
      color: 'purple',
    }
  }

  if (stats.comments >= 15 && stats.comments >= stats.likes / 10) {
    return {
      name: 'The Commenter',
      emoji: '💬',
      description: 'You are not just scrolling. You have something to say.',
      color: 'orange',
    }
  }

  if (stats.ownStories >= 20 && stats.ownStories >= (stats.reposts + 1) * 3) {
    return {
      name: 'The Storyteller',
      emoji: '📸',
      description: 'You turn everyday moments into stories worth sharing.',
      color: 'pink',
    }
  }

  if (stats.reposts >= 10) {
    return {
      name: 'The Reel Dealer',
      emoji: '🔁',
      description: 'You find the good stuff and make sure your people see it.',
      color: 'blue',
    }
  }

  if (activity.busiestHour && (
    activity.busiestHour.hour >= 22 || activity.busiestHour.hour <= 4
  )) {
    return {
      name: 'The Night Owl',
      emoji: '🌙',
      description: 'Your best scrolling happens after the world goes quiet.',
      color: 'purple',
    }
  }

  if (activity.busiestHour && activity.busiestHour.hour >= 5 && activity.busiestHour.hour <= 9) {
    return {
      name: 'The Early Bird',
      emoji: '☀️',
      description: 'You get your Instagram moments in before the day gets busy.',
      color: 'orange',
    }
  }

  if (activity.busiestWeekday?.day === 'Saturday' || activity.busiestWeekday?.day === 'Sunday') {
    return {
      name: 'The Weekend Scroller',
      emoji: '🎉',
      description: 'Weekends are your time to catch up, explore and double tap.',
      color: 'pink',
    }
  }

  if (stats.likes >= 100) {
    return {
      name: 'The Double Tapper',
      emoji: '💗',
      description: 'A lot of appreciation, one double tap at a time.',
      color: 'pink',
    }
  }

  return {
    name: 'The Regular',
    emoji: '✨',
    description: 'A little bit of everything. Your Instagram year is uniquely yours.',
    color: 'blue',
  }
}

function buildWrappedStories(result) {
  const { stats, activity, dateRange } = result
  const personality = buildPersonality(result)
  const stories = [
    {
      eyebrow: dateRange.label,
      title: 'A YEAR OF YOU.',
      value: formatNumber(stats.totalActivities),
      description: 'Your Instagram year, counted in moments, interactions and memories.',
      background: 'linear-gradient(145deg,#170d35,#6025a8,#e33b94)',
      symbol: '✳',
    },
    {
      eyebrow: 'YOUR INSTAGRAM ENERGY',
      title: personality.name,
      value: personality.emoji,
      description: personality.description,
      background: 'linear-gradient(145deg,#21134b,#7137b9,#d34eaa)',
      symbol: '✳',
    },
    {
      eyebrow: 'DOUBLE TAP SEASON',
      title: 'You showed some love.',
      value: formatNumber(stats.likes),
      description: `${formatNumber(stats.storyLikes)} story likes joined the appreciation.`,
      background: 'linear-gradient(145deg,#351044,#b83280,#f472b6)',
      symbol: '✳',
    },
    {
      eyebrow: 'THE SAVE BUTTON',
      title: 'Worth keeping.',
      value: formatNumber(stats.savedPosts),
      description: 'Posts you saved to come back to. Some things are too good to lose.',
      background: 'linear-gradient(145deg,#172554,#4f46a5,#a78bfa)',
      symbol: '✳',
    },
    {
      eyebrow: 'YOUR WORDS',
      title: 'You joined the conversation.',
      value: formatNumber(stats.comments),
      description: `${formatNumber(stats.commentLikes)} comments you liked. You were part of the conversation.`,
      background: 'linear-gradient(145deg,#431407,#c2410c,#fb923c)',
      symbol: '✳',
    },
    {
      eyebrow: 'YOUR CREATOR ERA',
      title: 'You made the memories.',
      value: formatNumber(stats.ownStories),
      description: `${formatNumber(stats.reposts)} reposts. Your year had moments worth putting out there.`,
      background: 'linear-gradient(145deg,#064e3b,#0f9b72,#6ee7b7)',
      symbol: '✳',
    },
  ]

  if (activity.activeDays) {
    stories.push({
      eyebrow: 'SHOWING UP',
      title: 'You were here.',
      value: formatNumber(activity.activeDays),
      description: `Active days in your selected period. That's an average of ${formatNumber(activity.averagePerActiveDay)} activities per active day.`,
      background: 'linear-gradient(145deg,#172554,#087e8b,#56cfe1)',
      symbol: '✳',
    })
  }

  if (activity.busiestMonth) {
    stories.push({
      eyebrow: 'YOUR PEAK MONTH',
      title: activity.busiestMonth.month,
      value: formatNumber(activity.busiestMonth.value),
      description: 'Your most active month. You were really online.',
      background: 'linear-gradient(145deg,#312e81,#7c3aed,#c084fc)',
      symbol: '✳',
    })
  }

  if (activity.longestStreak) {
    stories.push({
      eyebrow: 'THE CONSISTENCY AWARD',
      title: 'You kept showing up.',
      value: `${activity.longestStreak.days} days`,
      description: `Your longest activity streak ran from ${activity.longestStreak.start} to ${activity.longestStreak.end}.`,
      background: 'linear-gradient(145deg,#3b1d32,#a83279,#f59eaa)',
      symbol: '✦',
    })
  }

  if (result.chats?.top?.[0]) {
    const topChat = result.chats.top[0]
    stories.push({
      eyebrow: 'YOUR MOST ACTIVE CHAT',
      title: topChat.title,
      fallbackTitle: 'Your #1 conversation',
      privateName: true,
      value: formatNumber(topChat.messages),
      description: `${formatNumber(topChat.activeDays)} active days${topChat.busiestMonth ? ` · peak month ${topChat.busiestMonth.month}` : ''}. Your private message text stays private.`,
      background: 'linear-gradient(145deg,#10233f,#176b87,#46c5bd)',
      symbol: '✉',
    })
  }

  if (result.chats?.topGroup) {
    stories.push({
      eyebrow: 'YOUR GROUP CHAT ERA',
      title: result.chats.topGroup.title,
      fallbackTitle: 'Your top group chat',
      privateName: true,
      value: formatNumber(result.chats.topGroup.messages),
      description: `Your most active group conversation across ${formatNumber(result.chats.topGroup.activeDays)} days.`,
      background: 'linear-gradient(145deg,#172554,#2563a6,#38bdf8)',
      symbol: '✦',
    })
  }

  if (result.chats?.totalConversations) {
    stories.push({
      eyebrow: 'YOUR PEOPLE',
      title: `${formatNumber(result.chats.totalConversations)} conversations`,
      value: formatNumber(result.chats.messagesAnalysed),
      description: `${formatNumber(result.chats.directChatCount)} one-to-one chats and ${formatNumber(result.chats.groupChatCount)} group chats in your export.`,
      background: 'linear-gradient(145deg,#312e81,#7c3aed,#c084fc)',
      symbol: '♧',
    })
  }

  if (activity.busiestHour) {
    stories.push({
      eyebrow: 'YOUR PEAK HOUR',
      title: activity.busiestHour.label,
      value: formatNumber(activity.busiestHour.value),
      description: 'Your most active hour, based on the activity timestamps in your export.',
      background: 'linear-gradient(145deg,#3b1d32,#a83279,#f59eaa)',
      symbol: '◷',
    })
  }

  if (activity.busiestWeekday) {
    stories.push({
      eyebrow: 'YOUR DAY OF THE WEEK',
      title: activity.busiestWeekday.day,
      value: formatNumber(activity.busiestWeekday.value),
      description: 'The weekday when your recorded Instagram activity peaked.',
      background: 'linear-gradient(145deg,#064e3b,#0f9b72,#6ee7b7)',
      symbol: '✳',
    })
  }

  if (result.chats?.bestie) {
    stories.push({
      eyebrow: 'YOUR CHAT BESTIE',
      title: result.chats.bestie.name,
      fallbackTitle: 'Your #1 chat',
      privateName: true,
      value: formatNumber(result.chats.bestie.messages),
      description: `${formatNumber(result.chats.bestie.activeDays)} active days${result.chats.bestie.busiestMonth ? ` · busiest month ${result.chats.bestie.busiestMonth.month}` : ''}${result.chats.bestie.longestActiveStreak ? ` · longest streak ${result.chats.bestie.longestActiveStreak.days} days` : ''}. Ranked by message count, not message content.`,
      background: 'linear-gradient(145deg,#45113b,#b83280,#ff8cae)',
      symbol: '♡',
    })
  }

  if (result.chats?.bestie?.busiestMonth) {
    stories.push({
      eyebrow: 'YOUR FRIENDSHIP PEAK',
      title: result.chats.bestie.busiestMonth.month,
      value: formatNumber(result.chats.bestie.busiestMonth.messages),
      description: 'The month with the most messages in your top one-to-one conversation. Message content is never displayed.',
      background: 'linear-gradient(145deg,#3b1649,#a83279,#f0a3c5)',
      symbol: '✦',
    })
  }

  return stories
}

function MetricCard({ icon: Icon, label, value, note, tone = 'purple' }) {
  return (
    <article className="metric-card">
      <div className={`metric-icon ${tone}`}><Icon size={20} /></div>
      <strong className="metric-value">{formatNumber(value)}</strong>
      <span className="metric-label">{label}</span>
      {note && <span className="metric-note">{note}</span>}
    </article>
  )
}

function App() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [showStories, setShowStories] = useState(false)
  const [activeMetric, setActiveMetric] = useState('totalActivities')
  const [selectedYear, setSelectedYear] = useState('all')

  function chooseFile(selectedFile) {
    setError('')
    setResult(null)
    setShowStories(false)
    setSelectedYear('all')

    if (!selectedFile) return

    if (!selectedFile.name.toLowerCase().endsWith('.zip')) {
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
      setError('Please select the ZIP file downloaded from Instagram.')
      return
    }

    setFile(selectedFile)
  }

  function handleDrop(event) {
    event.preventDefault()
    setDragging(false)
    chooseFile(event.dataTransfer.files?.[0])
  }

  function removeFile() {
    setFile(null)
    setResult(null)
    setError('')
    setShowStories(false)
    setSelectedYear('all')
    setActiveMetric('totalActivities')
    if (inputRef.current) inputRef.current.value = ''
  }

  async function analyzeFile(year = selectedYear) {
    if (!file || loading) return

    setLoading(true)
    setError('')

    try {
      const analytics = await analyzeInstagramExport(file, year)
      setResult(analytics)
      setSelectedYear(year)
    } catch (err) {
      const message = String(err?.message || '')
      if (/central directory|not a zip|invalid zip|corrupt/i.test(message)) {
        setError('This file could not be opened as a valid ZIP. Download your Instagram information again and choose the original ZIP file.')
      } else if (/memory|allocation|array buffer|out of range/i.test(message)) {
        setError('This export is too large for the available browser memory. Try closing other tabs and analyzing it again.')
      } else {
        setError(message || 'Something went wrong while analyzing your ZIP.')
      }
    } finally {
      setLoading(false)
    }
  }

  const monthlyActivity = result?.monthlyActivity || []
  const activeOption = metricOptions.find(item => item.key === activeMetric) || metricOptions[0]
  const chartMaximum = Math.max(
    1,
    ...monthlyActivity.map(month => month[activeMetric] || 0)
  )
  const stories = result ? buildWrappedStories(result) : []
  const personality = result ? buildPersonality(result) : null

  return (
    <main className="app-shell">
      <nav className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon"><Sparkles size={21} /></span>
          <span>insta<span className="brand-gradient">wrapped</span></span>
          <span className="brand-year">YOUR RECAP</span>
        </a>
        <div className="nav-right">
          <span className="privacy-pill"><LockKeyhole size={13} /> Private by design</span>
          <a className="nav-link" href="#how-it-works">How it works <ArrowUpRight size={15} /></a>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14} /> YOUR YEAR, YOUR STORY</div>
          <h1>Your Instagram.<br /><span className="gradient-text">Your life in moments.</span></h1>
          <p className="hero-description">
            The likes, the saves, the conversations and the memories.
            Turn your Instagram data into a story worth keeping.
          </p>
          <div className="hero-points">
            <span><CheckCircle2 size={16} /> No Instagram password</span>
            <span><CheckCircle2 size={16} /> Private ZIP processing</span>
          </div>
          <a className="primary-button" href="#upload">Create my Wrapped <ArrowRight size={18} /></a>
          <div className="social-proof"><span className="proof-sparkle">?</span> A little nostalgia. A lot of you.</div>
        </div>

        <div className="hero-art">
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>
          <div className="floating-card card-top"><Heart size={17} fill="currentColor" /><span>Little moments, big memories.</span></div>
          <div className="wrapped-card">
            <div className="wrapped-card-top"><span>YOUR YEAR IN REVIEW</span><Sparkles size={17} /></div>
            <div className="wrapped-number">20<span>26</span></div>
            <div className="wrapped-title">A YEAR<br />OF YOU.</div>
            <div className="wrapped-bottom"><span>THE RECAP</span><span className="wrapped-dots">? ? ?</span></div>
          </div>
          <div className="floating-card card-bottom"><Users size={18} /><span>Your people. Your world.</span></div>
          <div className="mini-star star-one">?</div>
          <div className="mini-star star-two">?</div>
          <div className="mini-star star-three">?</div>
        </div>
      </section>

      <section className="upload-section" id="upload">
        <div className="section-heading">
          <div className="eyebrow"><Zap size={14} /> LET'S MAKE SOME MAGIC</div>
          <h2>Bring your data.<br /><span className="gradient-text">We'll bring the memories.</span></h2>
          <p>Upload the ZIP file you downloaded from Instagram.</p>
        </div>

        <div
          className={`upload-box ${dragging ? 'dragging' : ''} ${file ? 'has-file' : ''}`}
          onDragOver={event => { event.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".zip,application/zip"
            hidden
            onChange={event => chooseFile(event.target.files?.[0])}
          />

          {!file ? (
            <>
              <div className="upload-icon"><UploadCloud size={30} /></div>
              <h3>Drop your Instagram ZIP here</h3>
              <p>or choose a file from your device</p>
              <button className="browse-button" onClick={() => inputRef.current?.click()}>
                Browse files <ArrowRight size={16} />
              </button>
              <span className="file-hint">ZIP files only · Processed on this device</span>
            </>
          ) : (
            <>
              <div className="upload-icon success-icon"><FileArchive size={30} /></div>
              <h3>Your export is ready</h3>
              <p className="selected-file">{file.name}</p>
              <span className="file-size">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>
              <button className="browse-button" onClick={() => analyzeFile()} disabled={loading}>
                {loading ? <><LoaderCircle className="spin" size={17} /> Building your Wrapped...</> : <><FileSearch size={17} /> {result ? 'Analyze again' : 'Create my Wrapped'} <ArrowRight size={16} /></>}
              </button>
              <button className="remove-file" onClick={removeFile} disabled={loading}><X size={15} /> Remove file</button>
              {!loading && !result && <div className="ready-message"><CheckCircle2 size={16} /> ZIP selected successfully</div>}
            </>
          )}
          {error && <div className="error-message">{error}</div>}
        </div>

        {loading && (
          <div className="privacy-note">
            <LoaderCircle className="spin" size={19} />
            <div><strong>Creating your Instagram Wrapped...</strong><span>Your ZIP is being processed locally in this browser. Message content is not displayed.</span></div>
          </div>
        )}

        {result && (
          <section className="wrapped-results">
            <div className="wrapped-results-header">
              <div>
                <div className="eyebrow"><Sparkles size={14} /> YOUR PERSONAL RECAP</div>
                <h2>Your year, <span className="gradient-text">by the numbers.</span></h2>
                <p>{result.dateRange.label}</p>
              </div>
              <button className="story-launch-button" onClick={() => setShowStories(true)}>
                <Sparkles size={17} /> View my Wrapped <ArrowRight size={17} />
              </button>
            </div>

            <div className="year-toolbar">
              <div><CalendarDays size={18} /><strong>Explore your timeline</strong></div>
              <select
                value={selectedYear}
                disabled={loading}
                onChange={event => analyzeFile(event.target.value === 'all' ? 'all' : Number(event.target.value))}
              >
                <option value="all">All time</option>
                {result.availableYears.map(year => <option value={year} key={year}>{year}</option>)}
              </select>
            </div>

            <div className="total-activity-panel">
              <div>
                <span className="total-kicker">YOUR TOTAL ACTIVITY</span>
                <strong>{formatNumber(result.stats.totalActivities)}</strong>
                <span className="total-caption">moments and interactions in this period</span>
              </div>
              <div className="total-orbit"><span>?</span><i></i><b></b></div>
              <div className="total-average">
                <span>ACTIVE DAYS</span>
                <strong>{formatNumber(result.activity.activeDays)}</strong>
                <small>{formatNumber(result.activity.averagePerActiveDay)} activities / active day</small>
              </div>
            </div>

            <div className="stats-grid">
              <MetricCard icon={Heart} label="Posts & reels liked" value={result.stats.likes} note="Double taps" tone="pink" />
              <MetricCard icon={Eye} label="Stories liked" value={result.stats.storyLikes} note="Story reactions" tone="purple" />
              <MetricCard icon={MessageSquare} label="Comments left" value={result.stats.comments} note="Your words" tone="orange" />
              <MetricCard icon={Heart} label="Comments liked" value={result.stats.commentLikes} note="Appreciation returned" tone="pink" />
              <MetricCard icon={Bookmark} label="Posts saved" value={result.stats.savedPosts} note="For later" tone="blue" />
              <MetricCard icon={Sparkles} label="Sticker responses" value={result.stats.polls} note="Polls and interactions" tone="orange" />
              <MetricCard icon={Camera} label="Stories posted" value={result.stats.ownStories} note="Your moments" tone="green" />
              <MetricCard icon={RefreshCw} label="Reposts" value={result.stats.reposts} note="Shared again" tone="purple" />
            </div>

            <div className="insights-grid">
              <article className={`personality-card personality-${personality.color}`}>
                <div className="insight-kicker"><Sparkles size={14} /> YOUR INSTAGRAM TYPE</div>
                <div className="personality-emoji">{personality.emoji}</div>
                <h3>{personality.name}</h3>
                <p>{personality.description}</p>
                <span className="personality-footnote">Based on activity found in your export</span>
              </article>

              <article className="rhythm-card">
                <div className="insight-kicker"><Clock3 size={14} /> YOUR ACTIVITY RHYTHM</div>
                <div className="rhythm-row">
                  <span><CalendarDays size={17} /> Busiest day</span>
                  <strong>{result.activity.busiestDay?.date || 'Not available'}</strong>
                </div>
                <div className="rhythm-row">
                  <span><TrendingUp size={17} /> Busiest month</span>
                  <strong>{result.activity.busiestMonth?.month || 'Not available'}</strong>
                </div>
                <div className="rhythm-row">
                  <span><Clock3 size={17} /> Favourite hour</span>
                  <strong>{result.activity.busiestHour?.label || 'Not available'}</strong>
                </div>
                <div className="rhythm-row">
                  <span><Zap size={17} /> Top weekday</span>
                  <strong>{result.activity.busiestWeekday?.day || 'Not available'}</strong>
                </div>
                <div className="rhythm-row">
                  <span><Flame size={17} /> Longest streak</span>
                  <strong>{result.activity.longestStreak ? `${result.activity.longestStreak.days} days` : 'Not available'}</strong>
                </div>
              </article>
            </div>

            <div className="monthly-panel">
              <div className="monthly-heading">
                <div>
                  <div className="eyebrow"><TrendingUp size={14} /> YOUR ACTIVITY</div>
                  <h3>Month by month</h3>
                  <p>Explore how your activity changed over time.</p>
                </div>
                <div className="metric-switcher">
                  {metricOptions.map(option => (
                    <button key={option.key} className={activeMetric === option.key ? 'active' : ''} onClick={() => setActiveMetric(option.key)}>
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="chart-summary">
                <span>{activeOption.label}</span>
                <strong>{formatNumber(result.stats[activeMetric])}</strong>
              </div>

              {monthlyActivity.length ? (
                <div className="monthly-bars">
                  {monthlyActivity.map(month => {
                    const value = activeMetric === 'totalActivities'
                      ? month.totalActivities
                      : month[activeMetric] || 0
                    const height = value > 0 ? Math.max(4, (value / chartMaximum) * 100) : 0

                    return (
                      <div className="month-column" key={month.key}>
                        <span className="month-value">{value ? formatNumber(value) : ''}</span>
                        <div className="month-bar-track">
                          <div className={`month-bar ${value ? '' : 'empty'}`} style={{ height: `${height}%` }} title={`${month.label}: ${formatNumber(value)}`} />
                        </div>
                        <span className="month-label">{month.label}</span>
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="empty-chart">No activity was found for this period.</div>
              )}
            </div>

            <div className="secondary-insights">
              <article className="secondary-panel">
                <div className="insight-kicker"><Clock3 size={14} /> WHEN YOU WERE ACTIVE</div>
                <h3>Hourly activity</h3>
                <div className="hourly-bars">
                  {result.activity.hourly.map((value, hour) => {
                    const max = Math.max(1, ...result.activity.hourly)
                    return (
                      <div className="hour-column" key={hour} title={`${hour}:00 — ${formatNumber(value)}`}>
                        <div className="hour-track"><i style={{ height: `${value ? Math.max(3, value / max * 100) : 0}%` }} /></div>
                        <span>{hour % 6 === 0 ? `${hour}:00` : ''}</span>
                      </div>
                    )
                  })}
                </div>
              </article>
              <article className="secondary-panel">
                <div className="insight-kicker"><CalendarDays size={14} /> YOUR WEEK</div>
                <h3>Activity by weekday</h3>
                <div className="weekday-list">
                  {result.activity.weekdays.map(item => {
                    const max = Math.max(1, ...result.activity.weekdays.map(day => day.value))
                    return (
                      <div className="weekday-row" key={item.day}>
                        <span>{item.day.slice(0, 3)}</span>
                        <div><i style={{ width: `${item.value / max * 100}%` }} /></div>
                        <strong>{formatNumber(item.value)}</strong>
                      </div>
                    )
                  })}
                </div>
              </article>
            </div>

            <div className="dm-summary-panel">
              <div className="dm-summary-icon"><MessageCircle size={24} /></div>
              <div>
                <div className="insight-kicker">YOUR INBOX</div>
                <h3>{formatNumber(result.messages.total)} messages across {formatNumber(result.chats?.totalConversations ?? result.messages.chatCount)} chats</h3>
                <p>Message totals are based on timestamps only. Private message text is never displayed.</p>
              </div>
            </div>

            <div className="conversation-panel">
              <div className="conversation-heading">
                <div>
                  <div className="insight-kicker"><MessageCircle size={14} /> YOUR PEOPLE, BY THE NUMBERS</div>
                  <h3>Your top conversations</h3>
                  <p>Ranked by message count in the selected period.</p>
                </div>
                {result.chats?.bestie && (
                  <div className="bestie-chip">
                    <span>CHAT BESTIE</span>
                    <strong>{result.chats.bestie.name}</strong>
                    <small>{formatNumber(result.chats.bestie.messages)} messages</small>
                  </div>
                )}
              </div>
              {result.chats?.top?.length ? (
                <div className="top-chat-list">
                  {result.chats.top.slice(0, 10).map((chat, index) => (
                    <div className="top-chat-row" key={chat.key}>
                      <span className="chat-rank">{String(index + 1).padStart(2, '0')}</span>
                      <div className="chat-avatar">{(chat.title || '?').slice(0, 1).toUpperCase()}</div>
                      <div className="chat-details">
                        <strong>{chat.title}</strong>
                        <span>{chat.isDirect ? '1:1 conversation' : `${chat.participants.length || 'Group'} participants`} · {formatNumber(chat.activeDays)} active days</span>
                      </div>
                      <strong className="chat-count">{formatNumber(chat.messages)}</strong>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="chat-empty">No conversation details were found in this export.</p>
              )}
              {result.chats?.topGroup && (
                <div className="top-group-highlight">
                  <span>TOP GROUP CHAT</span>
                  <strong>{result.chats.topGroup.title}</strong>
                  <small>{formatNumber(result.chats.topGroup.messages)} messages · {formatNumber(result.chats.topGroup.activeDays)} active days</small>
                </div>
              )}
              {result.chats?.bestie?.monthlyMessages?.length > 0 && (
                <div className="friendship-timeline">
                  <div className="friendship-timeline-heading">
                    <div>
                      <span>YOUR CHAT TIMELINE</span>
                      <strong>{result.chats.bestie.name}</strong>
                    </div>
                    <small>{formatNumber(result.chats.bestie.messages)} messages</small>
                  </div>
                  <div className="friendship-months" role="img" aria-label="Monthly message activity in your most active one-to-one chat">
                    {result.chats.bestie.monthlyMessages.map(month => {
                      const maximum = Math.max(1, ...result.chats.bestie.monthlyMessages.map(item => item.messages))
                      return (
                        <div className="friendship-month" key={month.key} title={`${month.month}: ${formatNumber(month.messages)} messages`}>
                          <span>{formatNumber(month.messages)}</span>
                          <div><i style={{ height: `${Math.max(5, month.messages / maximum * 100)}%` }} /></div>
                          <small>{month.month.split(' ')[0]}</small>
                        </div>
                      )
                    })}
                  </div>
                  {result.chats.bestie.longestActiveStreak && (
                    <p className="friendship-streak">
                      <Flame size={14} /> Longest active streak: <strong>{result.chats.bestie.longestActiveStreak.days} days</strong>
                      <span>{result.chats.bestie.longestActiveStreak.start} – {result.chats.bestie.longestActiveStreak.end}</span>
                    </p>
                  )}
                </div>
              )}
              <p className="chat-privacy">Only conversation titles, timestamps and message counts are used. Message content is never displayed or uploaded.</p>
            </div>

            {result.filesSkipped > 0 && (
              <div className="wrapped-warning">
                <ShieldCheck size={18} />
                {result.filesSkipped} file(s) could not be processed. Some statistics may be incomplete.
              </div>
            )}

            <div className="wrapped-bottom-cta">
              <div><Sparkles size={22} /><div><strong>Your year deserves a replay.</strong><span>Turn these numbers into shareable story cards.</span></div></div>
              <button className="story-launch-button" onClick={() => setShowStories(true)}><Download size={17} /> Open story viewer</button>
            </div>
          </section>
        )}

        <div className="privacy-note">
          <ShieldCheck size={19} />
          <div><strong>Your data stays yours.</strong><span>Your ZIP is processed locally in your browser. Your Instagram password is never needed.</span></div>
        </div>
      </section>

      <section className="features-section" id="how-it-works">
        <div className="eyebrow"><Sparkles size={14} /> THE EXPERIENCE</div>
        <h2>More than numbers.<br /><span className="gradient-text">It's your story.</span></h2>
        <div className="feature-grid">
          <article className="feature-card"><div className="feature-icon pink"><Heart size={21} /></div><h3>Your interactions</h3><p>Explore likes, comments, saves, story likes and more.</p></article>
          <article className="feature-card"><div className="feature-icon purple"><Users size={21} /></div><h3>Your connections</h3><p>Understand the activity recorded in your Instagram export.</p></article>
          <article className="feature-card"><div className="feature-icon orange"><MessageCircle size={21} /></div><h3>Your highlights</h3><p>Discover patterns and turn them into memorable cards.</p></article>
        </div>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="#home"><span className="brand-icon"><Sparkles size={18} /></span><span>insta<span className="brand-gradient">wrapped</span></span></a>
        <span>Made for the memories. Not the algorithm.</span>
        <span>© 2026 InstaWrapped</span>
        <a href="/privacy.html" className="footer-privacy-link">Privacy</a>
      </footer>

      {showStories && (
        <Suspense fallback={<div className="privacy-note"><LoaderCircle className="spin" size={19} /><div><strong>Preparing your stories...</strong><span>Getting your story viewer ready.</span></div></div>}>
          <StoryViewer stories={stories} onClose={() => setShowStories(false)} />
        </Suspense>
      )}
    </main>
  )
}

export default App

