
import { useRef, useState } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  UploadCloud,
  FileArchive,
  ShieldCheck,
  Sparkles,
  Heart,
  Users,
  MessageCircle,
  Zap,
  X,
  CheckCircle2,
  LockKeyhole,
  LoaderCircle,
  FileSearch,
} from 'lucide-react'
import { inspectInstagramZip } from './zip/inspectInstagramZip'
import './App.css'

function App() {
  const inputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  function chooseFile(selectedFile) {
    setError('')
    setResult(null)

    if (!selectedFile) return

    if (!selectedFile.name.toLowerCase().endsWith('.zip')) {
      setError('Please select your Instagram ZIP export file.')
      return
    }

    if (selectedFile.size > 1024 * 1024 * 1024) {
      setError('File is too large. Please select a ZIP under 1 GB.')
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
    if (inputRef.current) inputRef.current.value = ''
  }

  async function analyzeFile() {
    if (!file || loading) return

    setLoading(true)
    setError('')
    setResult(null)

    try {
      const inspection = await inspectInstagramZip(file)
      setResult(inspection)
    } catch (err) {
      setError(err.message || 'Something went wrong while reading your ZIP.')
    } finally {
      setLoading(false)
    }
  }

  const categoryLabels = {
    connections: 'Followers & Following',
    likes: 'Likes',
    comments: 'Comments',
    messages: 'Messages',
    stories: 'Stories',
    posts: 'Posts & Media',
  }

  return (
    <main className="app-shell">
      <nav className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon"><Sparkles size={21} /></span>
          <span>insta<span className="brand-gradient">wrapped</span></span>
          <span className="brand-year">2026</span>
        </a>

        <div className="nav-right">
          <span className="privacy-pill">
            <LockKeyhole size={13} /> Private by design
          </span>
          <a className="nav-link" href="#how-it-works">
            How it works <ArrowUpRight size={15} />
          </a>
        </div>
      </nav>

      <section className="hero" id="home">
        <div className="hero-copy">
          <div className="eyebrow">
            <Sparkles size={14} /> YOUR YEAR, YOUR STORY
          </div>

          <h1>
            Your Instagram.
            <br />
            <span className="gradient-text">Your 2026 story.</span>
          </h1>

          <p className="hero-description">
            The moments, the people, the likes, the memories.
            Turn your Instagram activity into a story worth sharing.
          </p>

          <div className="hero-points">
            <span><CheckCircle2 size={16} /> No Instagram password</span>
            <span><CheckCircle2 size={16} /> Private ZIP processing</span>
          </div>

          <a className="primary-button" href="#upload">
            Create my Wrapped <ArrowRight size={18} />
          </a>

          <div className="social-proof">
            <span className="proof-sparkle">✳</span>
            A little nostalgia. A lot of you.
          </div>
        </div>

        <div className="hero-art">
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>

          <div className="floating-card card-top">
            <Heart size={17} fill="currentColor" />
            <span>Little moments, big memories.</span>
          </div>

          <div className="wrapped-card">
            <div className="wrapped-card-top">
              <span>YOUR YEAR IN REVIEW</span>
              <Sparkles size={17} />
            </div>
            <div className="wrapped-number">2026</div>
            <div className="wrapped-title">A YEAR<br />OF YOU.</div>
            <div className="wrapped-bottom">
              <span>THE RECAP</span>
              <span className="wrapped-dots">● ● ●</span>
            </div>
          </div>

          <div className="floating-card card-bottom">
            <Users size={18} />
            <span>Your people. Your world.</span>
          </div>

          <div className="mini-star star-one">✦</div>
          <div className="mini-star star-two">✧</div>
          <div className="mini-star star-three">✳</div>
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
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".zip,application/zip"
            hidden
            onChange={(event) => chooseFile(event.target.files?.[0])}
          />

          {!file ? (
            <>
              <div className="upload-icon"><UploadCloud size={30} /></div>
              <h3>Drop your Instagram ZIP here</h3>
              <p>or choose a file from your device</p>
              <button className="browse-button" onClick={() => inputRef.current?.click()}>
                Browse files <ArrowRight size={16} />
              </button>
              <span className="file-hint">ZIP files only · Maximum 1 GB</span>
            </>
          ) : (
            <>
              <div className="upload-icon success-icon"><FileArchive size={30} /></div>
              <h3>Your export is ready</h3>
              <p className="selected-file">{file.name}</p>
              <span className="file-size">{(file.size / (1024 * 1024)).toFixed(2)} MB</span>

              <button
                className="browse-button"
                onClick={analyzeFile}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="spin" size={17} />
                    Inspecting ZIP...
                  </>
                ) : (
                  <>
                    <FileSearch size={17} />
                    Analyze my ZIP
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              <button className="remove-file" onClick={removeFile} disabled={loading}>
                <X size={15} /> Remove file
              </button>

              {!loading && !result && (
                <div className="ready-message">
                  <CheckCircle2 size={16} /> ZIP selected successfully
                </div>
              )}
            </>
          )}

          {error && <div className="error-message">{error}</div>}
        </div>

        {loading && (
          <div className="privacy-note">
            <LoaderCircle className="spin" size={19} />
            <div>
              <strong>Reading your Instagram export...</strong>
              <span>Your ZIP is being inspected locally in this browser.</span>
            </div>
          </div>
        )}

        {result && (
          <div className="analysis-result">
            <div className="result-heading">
              <div className="upload-icon success-icon">
                <CheckCircle2 size={25} />
              </div>
              <div>
                <h3>ZIP inspection complete!</h3>
                <p>We identified the following files in your export.</p>
              </div>
            </div>

            <div className="result-summary">
              <div className="result-stat">
                <strong>{result.totalJsonFiles}</strong>
                <span>JSON files found</span>
              </div>
              <div className="result-stat">
                <strong>{result.detected.length}</strong>
                <span>Data categories detected</span>
              </div>
            </div>

            <h4>Available data categories</h4>

            <div className="category-list">
              {Object.entries(result.categories)
                .filter(([category]) => category !== 'other')
                .map(([category, count]) => (
                  <div className="category-row" key={category}>
                    <span>{categoryLabels[category]}</span>
                    <span className={count > 0 ? 'category-found' : 'category-missing'}>
                      {count > 0 ? `${count} file(s) found` : 'Not detected'}
                    </span>
                  </div>
                ))}
            </div>

            <details className="file-details">
              <summary>View ZIP file inventory ({result.inventory.length})</summary>
              <div className="inventory-list">
                {result.inventory.map((item, index) => (
                  <div className="inventory-item" key={`${item.path}-${index}`}>
                    <strong>{item.path}</strong>
                    <span>{item.status}</span>
                    {item.rootKeys.length > 0 && (
                      <small>JSON keys: {item.rootKeys.join(', ')}</small>
                    )}
                  </div>
                ))}
              </div>
            </details>

            <p className="result-disclaimer">
              This is a file inspection, not the final Wrapped analysis yet.
              Statistics will be calculated in the next step.
            </p>
          </div>
        )}

        <div className="privacy-note">
          <ShieldCheck size={19} />
          <div>
            <strong>Your data stays yours.</strong>
            <span>Your ZIP is processed locally in your browser. Your Instagram password is never needed.</span>
          </div>
        </div>
      </section>

      <section className="features-section" id="how-it-works">
        <div className="eyebrow"><Sparkles size={14} /> THE EXPERIENCE</div>
        <h2>More than numbers.<br /><span className="gradient-text">It's your story.</span></h2>

        <div className="feature-grid">
          <article className="feature-card">
            <div className="feature-icon pink"><Heart size={21} /></div>
            <h3>Your interactions</h3>
            <p>Explore likes, comments and the activity recorded in your export.</p>
          </article>
          <article className="feature-card">
            <div className="feature-icon purple"><Users size={21} /></div>
            <h3>Your connections</h3>
            <p>Discover follower and following insights from available data.</p>
          </article>
          <article className="feature-card">
            <div className="feature-icon orange"><MessageCircle size={21} /></div>
            <h3>Your highlights</h3>
            <p>Find interesting patterns and turn them into memorable cards.</p>
          </article>
        </div>
      </section>

      <footer className="footer">
        <a className="brand footer-brand" href="#home">
          <span className="brand-icon"><Sparkles size={18} /></span>
          <span>insta<span className="brand-gradient">wrapped</span></span>
        </a>
        <span>Made for the memories. Not the algorithm.</span>
        <span>© 2026 InstaWrapped</span>
      </footer>
    </main>
  )
}

export default App
