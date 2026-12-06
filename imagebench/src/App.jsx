import { useEffect } from 'react'
import { Analytics } from '@vercel/analytics/react'
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { TOOLS } from './tools'
import ToolPage from './ToolPage'

const toolIcons = {
  compress: '▤', resize: '↗', png2jpg: 'PNG', jpg2png: 'JPG', crop: '⌗', webp: 'W', dims: '↔',
}

function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> FREE ONLINE IMAGE TOOLS</span>
          <h1>Your images.<br /><span>Perfected.</span></h1>
          <p className="hero-lead">Everything you need to compress, resize, crop and convert images — in one simple place.</p>
          <div className="hero-actions">
            <Link className="btn" to="/compress-image">Explore image tools <span aria-hidden="true">↗</span></Link>
            <span className="hero-note"><span className="privacy-check">✓</span> No uploads. No account. No fuss.</span>
          </div>
        </div>
        <div className="hero-art" aria-label="Imagebench image tools illustration">
          <div className="art-glow" />
          <div className="art-window">
            <div className="art-window-top"><span /><span /><span /><b>imagebench / workspace</b></div>
            <div className="art-preview">
              <div className="art-sun" />
              <div className="art-mountain mountain-back" />
              <div className="art-mountain mountain-front" />
              <div className="art-caption">YOUR NEXT GREAT IMAGE</div>
            </div>
            <div className="art-controls"><span className="art-control-icon">✦</span><div><b>Image ready</b><small>Choose a tool to get started</small></div><span className="art-ready">READY</span></div>
          </div>
          <div className="float-chip chip-compress"><span>▤</span> Compress</div>
          <div className="float-chip chip-format"><span>↔</span> Convert</div>
        </div>
      </section>

      <section className="tools-section" id="tools">
        <div className="section-heading">
          <div><span className="eyebrow">THE TOOLKIT</span><h2>Everything you need.<br /><span>Nothing you don't.</span></h2></div>
          <p>Pick a tool, add your image and get the result in moments. It's that straightforward.</p>
        </div>
        <ul className="cards">
          {TOOLS.map((t, index) => (
            <li key={t.id}>
              <Link to={'/' + t.slug} className="tool-card">
                <div className={`tool-icon icon-${t.id}`}><span>{toolIcons[t.id]}</span></div>
                <div className="tool-card-copy"><b>{t.name}</b><span>{t.blurb}</span></div>
                <span className="card-arrow" aria-hidden="true">↗</span>
                <span className="card-index">0{index + 1}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="trust-section">
        <div className="trust-intro"><span className="eyebrow">MADE TO BE SIMPLE</span><h2>Good tools.<br /><span>Peace of mind.</span></h2><p>Imagebench keeps the process straightforward, from the first click to your finished download.</p></div>
        <div className="trust-grid">
          <article className="trust-card"><div className="trust-icon">⚡</div><h3>Quick by design</h3><p>Simple controls help you get the result you need without a complicated editor.</p></article>
          <article className="trust-card"><div className="trust-icon">⌂</div><h3>Private processing</h3><p>Your selected image is processed in your browser. It isn't sent to an Imagebench server.</p></article>
          <article className="trust-card"><div className="trust-icon">♡</div><h3>Free to use</h3><p>Open a tool and get started. No account or subscription is required.</p></article>
        </div>
      </section>

      <section className="faq-section">
        <div className="section-heading faq-heading"><div><span className="eyebrow">A FEW QUICK ANSWERS</span><h2>Good to <span>know.</span></h2></div><p>Still curious? Here's what people often want to know before getting started.</p></div>
        <div className="faq-list">
          <details><summary>Do I need to create an account? <span>+</span></summary><p>No. You can use the available Imagebench tools without creating an account or signing in.</p></details>
          <details><summary>Are my images uploaded anywhere? <span>+</span></summary><p>Image processing happens locally in your browser. Your selected image is not uploaded to an Imagebench server.</p></details>
          <details><summary>Which image formats are supported? <span>+</span></summary><p>The tools work with common browser-supported image formats. Available output formats depend on the tool you choose and your browser.</p></details>
          <details><summary>Will compressing an image always make it smaller? <span>+</span></summary><p>Not always. The result depends on the original format, image content, quality setting and chosen output format.</p></details>
        </div>
      </section>
    </>
  )
}

const Page = ({ title, eyebrow, children }) => (
  <section className="text-page"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><div className="text-page-body">{children}</div></section>
)

export default function App() {
  const location = useLocation()
  useEffect(() => {
    const tool = TOOLS.find((item) => `/${item.slug}` === location.pathname)
    const page = location.pathname === '/about' ? 'About' : location.pathname === '/privacy' ? 'Privacy' : ''
    document.title = tool ? `${tool.name} — Imagebench` : page ? `${page} — Imagebench` : 'Imagebench — Free Online Image Tools'
  }, [location.pathname])

  return (
    <div className="site-shell">
      <header className="site-header">
        <Link to="/" className="logo" aria-label="Imagebench home"><span className="logo-mark">i</span><span>imagebench</span></Link>
        <nav aria-label="Main navigation">
          <NavLink to="/" end>Home</NavLink>
          <a href="/#tools">All tools</a>
          <NavLink to="/about">About</NavLink>
        </nav>
        <Link to="/compress-image" className="header-cta">Get started <span>↗</span></Link>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/privacy" element={<Page eyebrow="YOUR PRIVACY" title="Privacy, made simple."><p>Imagebench is designed to process selected images directly in your browser. The image-processing tools in this project do not upload your selected image to an Imagebench server.</p><p>Your browser may store ordinary site data needed to load and operate the website. If advertising, analytics or other third-party services are added in the future, this policy should be updated to explain what those services collect and how they work.</p><p>For questions about this website, use the contact information provided in the footer.</p></Page>} />
          <Route path="/about" element={<Page eyebrow="ABOUT IMAGEBENCH" title="A little less hassle."><p>Imagebench brings a handy collection of everyday image tools together in one clean, easy-to-use website.</p><p>Whether you need to make an image smaller, change its dimensions, crop it or convert its format, choose a tool and follow the simple controls.</p><p>Image processing happens in your browser, so your selected images stay on your device.</p></Page>} />
          <Route path="/:slug" element={<ToolPage />} />
        </Routes>
      </main>
      <footer className="site-footer">
  <div className="footer-top">
    <Link to="/" className="logo">
      <span className="logo-mark">i</span>
      <span>imagebench</span>
    </Link>

    <p>Small tools for better images.</p>

    <div className="footer-links">
      <Link to="/about">About</Link>
      <Link to="/privacy">Privacy</Link>
      <a href="mailto:ryanrchirayil@gmail.com">Contact</a>
    </div>
  </div>

  <div className="footer-bottom">
    <span>© {new Date().getFullYear()} Imagebench. All rights reserved.</span>
    <span>Made for the images you work with.</span>
  </div>
</footer>
<Analytics />
    </div>
  )
}
