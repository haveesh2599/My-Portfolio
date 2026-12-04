import { useEffect, useState } from 'react'
import { Routes, Route, Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Github, Linkedin, Menu, X, ExternalLink, Send, MessageCircle, LockKeyhole } from 'lucide-react'
import {
  addDoc,
  collection,
  serverTimestamp,
  getDocs,
  query,
  where
} from 'firebase/firestore'
import { db, firebaseConfigured } from './firebase'
import Admin from './Admin'
import Hero from './Hero'

const profile = {
  name: 'HAVEESH B A',
  email: 'haveesh1213@gmail.com',
  linkedin: 'https://www.linkedin.com/in/haveeshba/',
  github: 'https://github.com/haveesh2599',
  phone: '9902246485',
  summary: 'I’m an AIML undergraduate who enjoys building useful things with code, exploring AI, and turning ideas into practical projects.',
  education: [
    { school: 'REVA University, Bengaluru', course: 'B.Tech — Artificial Intelligence and Machine Learning', period: '2025 — 2029', detail: 'CGPA: 8.055' },
    { school: 'New Horizon Pre University College, Bengaluru', course: 'Pre-University Course — PCMC (Physics, Chemistry, Mathematics & Computer Science)', period: '2023 — 2025', detail: 'Karnataka State Board' },
  ],
  skills: [
    ['Programming', 'Python, C, JavaScript, SQL'],
    ['Web Development', 'HTML, CSS, React.js, Vite'],
    ['Frameworks & Tools', 'Flask, Streamlit, Git, GitHub, VS Code'],
    ['Databases', 'MySQL, Supabase, Firebase'],
    ['AI & Data', 'Gemini API, Generative AI, NumPy, Pandas, Jupyter Notebook'],
    ['Core Concepts', 'OOP, Data Structures, DBMS, REST API Integration'],
  ],
  activities: [
    { title: 'Vertex Club', role: 'Core Editor', detail: 'Social media coordination, video editing, content creation and event media coverage.' },
    { title: 'AiFi - An AIML Community', role: 'Social Media Co-ordinator', detail: 'A student community focused on Artificial Intelligence and Machine Learning.' },
    { title: 'Indian Data Club (IDC)', role: 'Media Member', detail: 'A separate student community centred on data, analytics and learning.' },
    { title: 'Google Developer Group on Campus REVA University (GDGoC)', role: 'Former Media Team Member', detail: 'Media and event-related activities.' },
  ],
  certifications: [
    'IBM — Python-related courses',
    'GUVI x HCL — Generative AI',
    'Simplilearn — Google Cloud and AWS courses',
    'Udemy — DSA in Python',
    'Be10x — ChatGPT Workshop',
    'Outskill — Generative AI Mastermind Workshop',
  ],
  hackathons: [
    'Build with Sarvam AI — 24-hour hackathon',
    'College hackathon (October 2026) — SubTrack',
  ],
}

function Header() {
  const [open, setOpen] = useState(false)
  const leftLinks = [['About', '#about'], ['Education', '#education'], ['Skills', '#skills'], ['Work', '#work'], ['Experience', '#experience']]
  return <header className="site-header">
    <a className="wordmark" href="#top" onClick={() => setOpen(false)}>H<span>.</span></a>
    <nav className={open ? 'nav-links nav-open' : 'nav-links'}>
      <div className="nav-left">{leftLinks.map(([label, href]) => <a key={label} href={href} onClick={() => setOpen(false)}>{label}</a>)}</div>
      <div className="nav-right">
        <a className="nav-resume" href="/Haveesh_BA_Resume.pdf" target="_blank" rel="noreferrer">Resume <ExternalLink size={13} /></a>
        <a className="nav-contact" href="#contact" onClick={() => setOpen(false)}>Let's talk <ArrowUpRight size={14} /></a>
      </div>
    </nav>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
  </header>
}

function SectionHead({ number, title, kicker }) {
  return <div className="section-head"><span>{number} / {kicker}</span><h2>{title}</h2></div>
}

function About() {
  return <section className="section about-section" id="about">
    <SectionHead number="01" kicker="A LITTLE ABOUT ME" title="Curious by nature." />
    <div className="about-grid">
      <div className="about-portrait-frame"><img src="/images/about-portrait.png" alt="Haveesh in a black and white editorial portrait" /></div>
      <div className="about-content">
        <p className="about-lead">I like building things that make ideas useful.</p>
        <div className="about-copy"><p>A B.Tech AIML student at REVA University, exploring software development, AI and creative problem-solving.</p><a className="text-link" href={profile.linkedin} target="_blank" rel="noreferrer">Connect on LinkedIn <ArrowUpRight size={15} /></a></div>
      </div>
    </div>
  </section>
}

function Education({ content }) {
  const items = content.length
    ? content
    : profile.education.map(e => ({
      title: e.school,
      subtitle: e.course,
      description: e.detail,
      date: e.period
    }))

  return (
    <section className="section" id="education">
      <SectionHead number="02" kicker="LEARNING" title="Education." />
      <div className="timeline">
        {items.map((e, i) => (
          <div className="timeline-row" key={e.id || i}>
            <span className="timeline-date">{e.date}</span>
            <div>
              <h3>{e.title}</h3>
              <p>{e.subtitle}</p>
              <small>{e.description}</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

const skillGroups = [
  { name: 'Programming', items: [['Python', 'python'], ['C', 'c'], ['JavaScript', 'javascript'], ['SQL', 'mysql']] },
  { name: 'Web development', items: [['HTML5', 'html5'], ['CSS3', 'css3'], ['React', 'react'], ['Vite', 'vite']] },
  { name: 'Frameworks & tools', items: [['Flask', 'flask'], ['Streamlit', 'streamlit'], ['Git', 'git'], ['GitHub', 'github'], ['VS Code', 'vscode']] },
  { name: 'Databases', items: [['MySQL', 'mysql'], ['Supabase', 'supabase'], ['Firebase', 'firebase']] },
  { name: 'AI & data', items: [['Gemini API', 'google'], ['NumPy', 'numpy'], ['Pandas', 'pandas'], ['Jupyter', 'jupyter']] },
  { name: 'Core concepts', items: [['OOP', 'code'], ['Data structures', 'code'], ['DBMS', 'database'], ['REST APIs', 'api']] },
]
const skillLogo = {
  python: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', c: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/c/c-original.svg', javascript: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', mysql: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg', html5: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg', css3: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg', react: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', vite: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg', flask: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flask/flask-original.svg', streamlit: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/streamlit/streamlit-original.svg', git: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg', github: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg', vscode: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg', supabase: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg', firebase: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg', google: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/google/google-original.svg', numpy: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/numpy/numpy-original.svg', pandas: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/pandas/pandas-original.svg', jupyter: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jupyter/jupyter-original.svg'
}
function Skills() {
  return <section className="section skills-section" id="skills"><SectionHead number="03" kicker="TOOLKIT" title="Things I work with." />
    <div className="skills-grid">{skillGroups.map(group => <div className="skill-row" key={group.name}><h3>{group.name}</h3><div className="skill-items">{group.items.map(([label, key]) => <div className="skill-item" key={label}><span className="skill-logo">{skillLogo[key] ? <img src={skillLogo[key]} alt="" loading="lazy" /> : <span>{label.slice(0, 2)}</span>}</span><span>{label}</span></div>)}</div></div>)}</div>
  </section>
}

function EmptyCollection({ title, description }) {
  return <div className="empty-state"><span>CONTENT COMING SOON</span><h3>{title}</h3><p>{description}</p></div>
}

function Work({ content }) {
  return (
    <section className="section" id="work">
      <SectionHead number="04" kicker="SELECTED WORK" title="Projects & experiments." />

      {content.length ? (
        <div className="activity-list">
          {content.map((project, i) => (
            <article className="activity-row" key={project.id}>
              <span>{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3>{project.title}</h3>
                {project.subtitle && <p>{project.subtitle}</p>}
                {project.description && <small>{project.description}</small>}
                {project.date && <small>{project.date}</small>}
                {project.imageUrl && (
                  <p><a className="text-link" href={project.imageUrl} target="_blank" rel="noreferrer">View attached file <ExternalLink size={14} /></a></p>
                )}
                {project.link && (
                  <p><a className="text-link" href={project.link} target="_blank" rel="noreferrer">View project <ArrowUpRight size={14} /></a></p>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyCollection
          title="Projects will live here."
          description="I'm preparing detailed project stories, including the problem, approach, technology and outcomes. Check back soon."
        />
      )}
    </section>
  )
}
function Experience({ content }) {
  const activities = content.filter(item => item.type === 'Experience & Clubs')
  const certificates = content.filter(item => item.type === 'Certificates')
  const hackathons = content.filter(item => item.type === 'Hackathons')
  const achievements = content.filter(item => item.type === 'Achievements')

  const activityItems = activities.length
    ? activities
    : profile.activities.map(a => ({
      title: a.title,
      subtitle: a.role,
      description: a.detail
    }))

  return (
    <section className="section" id="experience">
      <SectionHead number="05" kicker="BEYOND THE CLASSROOM" title="Experience & community." />

      <div className="activity-list">
        {activityItems.map((a, i) => (
          <div className="activity-row" key={a.id || i}>
            <span>{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h3>{a.title}</h3>
              {a.subtitle && <p>{a.subtitle}</p>}
              {a.description && <small>{a.description}</small>}
            </div>
          </div>
        ))}
      </div>

      <div className="subsection">
        <h3>Certifications & development</h3>
        {certificates.length ? (
          <div className="activity-list">
            {certificates.map((item, i) => (
              <div className="activity-row" key={item.id}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{item.title}</h3>
                  {item.subtitle && <p>{item.subtitle}</p>}
                  {item.description && <small>{item.description}</small>}

                  {item.imageUrl && (
                    <div style={{ marginTop: '16px' }}>
                      {/\.pdf(?:$|\?)/i.test(item.imageUrl) ? (
                        <a
                          className="text-link"
                          href={item.imageUrl}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View certificate PDF <ExternalLink size={14} />
                        </a>
                      ) : (
                        <a href={item.imageUrl} target="_blank" rel="noreferrer">
                          <img
                            src={item.imageUrl}
                            alt={`${item.title} certificate`}
                            loading="lazy"
                            style={{
                              display: 'block',
                              width: '100%',
                              maxWidth: '420px',
                              maxHeight: '300px',
                              objectFit: 'contain',
                              objectPosition: 'left center',
                              marginTop: '12px',
                              borderRadius: '8px'
                            }}
                          />
                        </a>
                      )}
                    </div>
                  )}

                  {item.link && (
                    <p>
                      <a className="text-link" href={item.link} target="_blank" rel="noreferrer">
                        View certificate link <ExternalLink size={14} />
                      </a>
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyCollection title="Certificates will be added here." description="A growing collection of courses, workshops and certifications." />
        )}
      </div>

      <div className="subsection">
        <h3>Hackathons & activities</h3>
        {[...hackathons, ...achievements].length ? (
          <div className="activity-list">
            {[...hackathons, ...achievements].map((item, i) => (
              <div className="activity-row" key={item.id}>
                <span>{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{item.title}</h3>
                  {item.subtitle && <p>{item.subtitle}</p>}
                  {item.description && <small>{item.description}</small>}
                  {item.link && <p><a className="text-link" href={item.link} target="_blank" rel="noreferrer">View details <ExternalLink size={14} /></a></p>}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyCollection title="More highlights coming soon." description="Hackathon projects, recognitions and activities will be added here." />
        )}
      </div>
    </section>
  )
}

function SocialStats() {
  const [started, setStarted] = useState(false)
  const [linkedinCount, setLinkedinCount] = useState(0)
  const [repoCount, setRepoCount] = useState(0)
  useEffect(() => {
    const node = document.querySelector('.social-stats')
    if (!node) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting) && !started) {
        setStarted(true)
        const duration = 1300, start = performance.now()
        const tick = now => { const t = Math.min((now - start) / duration, 1); const eased = 1 - Math.pow(1 - t, 3); setLinkedinCount(Math.round(800 * eased)); setRepoCount(Math.round(20 * eased)); if (t < 1) requestAnimationFrame(tick) }
        requestAnimationFrame(tick)
      }
    }, { threshold: .35 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [started])
  return <div className="social-stats">
    <a href={profile.linkedin} target="_blank" rel="noreferrer"><Linkedin size={17} /><span><strong>{linkedinCount.toLocaleString()}+</strong><small>LinkedIn connections</small></span><ArrowUpRight size={14} /></a>
    <a href={profile.github} target="_blank" rel="noreferrer"><Github size={18} /><span><strong>{repoCount}+</strong><small>GitHub repositories</small></span><ArrowUpRight size={14} /></a>
  </div>
}

function Contact() {
  const [form, setForm] = useState({ email: '', phone: '', linkedin: '', message: '' })
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const update = e => setForm({ ...form, [e.target.name]: e.target.value })
  async function submit(e) {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setStatus('Please enter a valid email address.'); return }
    if (form.message.trim().length < 10) { setStatus('Please write a little more in your message (at least 10 characters).'); return }
    if (!firebaseConfigured || !db) { setStatus('The contact form is being configured. Please email me directly for now.'); return }
    setBusy(true); setStatus('')
    try {
      await addDoc(collection(db, 'enquiries'), { ...form, email: form.email.trim(), phone: form.phone.trim(), linkedin: form.linkedin.trim(), message: form.message.trim(), status: 'new', createdAt: serverTimestamp() })
      setForm({ email: '', phone: '', linkedin: '', message: '' })
      setStatus("Message submitted successfully! Thank you for reaching out. I'll review your message and get back to you soon.")
    } catch (err) { setStatus('Something went wrong while sending your message. Please try again or email me directly.') }
    finally { setBusy(false) }
  }
  return <section className="section contact-section" id="contact"><SectionHead number="06" kicker="GET IN TOUCH" title="Let's talk." />
    <div className="contact-grid">
      <div><p className="contact-intro">Have a question, an opportunity, or an idea to discuss? Send me a message.</p><a className="email-link" href={`mailto:${profile.email}`}>{profile.email}<ArrowUpRight size={18} /></a><SocialStats /></div>
      <form className="contact-form" onSubmit={submit}>
        <label>Email address <em>Required</em><input name="email" type="email" required value={form.email} onChange={update} placeholder="you@example.com" /></label>
        <label>Contact number <span>Optional</span><input name="phone" type="tel" value={form.phone} onChange={update} placeholder="+91 XXXXX XXXXX" /></label>
        <label>LinkedIn profile <span>Optional</span><input name="linkedin" type="url" value={form.linkedin} onChange={update} placeholder="https://linkedin.com/in/yourprofile" /></label>
        <label>Your message <em>Required</em><textarea name="message" required minLength="10" value={form.message} onChange={update} placeholder="Tell me what you'd like to discuss..." rows="5" /></label>
        <button className="submit-button" disabled={busy}>{busy ? 'Sending…' : 'Submit enquiry'} <Send size={15} /></button>
        {status && <p className={`form-status ${status.startsWith('Message submitted') ? 'success' : ''}`} role="status">{status}</p>}
        <small className="privacy-note">Your details are used only to respond to your enquiry.</small>
      </form>
    </div>
  </section>
}

function Footer() {
  return <footer className="footer"><div className="footer-cta">LET'S BUILD SOMETHING<br /><span>MEANINGFUL.</span></div><div className="footer-bottom"><span>© {new Date().getFullYear()} HAVEESH B A</span><div><a href={profile.github}>GitHub</a><a href={profile.linkedin}>LinkedIn</a><a href={`mailto:${profile.email}`}>Email</a><Link to="/admin"><LockKeyhole size={12} /> Admin</Link></div><a href="#top">BACK TO TOP ↑</a></div></footer>
}

function RiderAI() {
  const [open, setOpen] = useState(false)
  return <><button className="rider-button" onClick={() => setOpen(!open)} aria-label="Open Rider AI"><span className="rider-orb"><MessageCircle size={16} /></span><span>Rider AI</span><span className="rider-online" /></button>{open && <motion.aside className="rider-panel" initial={{ opacity: 0, y: 18, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }}>
    <div className="rider-panel-head"><div className="rider-brand"><span className="rider-avatar">R.</span><span><strong>Rider AI</strong><small>PORTFOLIO ASSISTANT</small></span></div><button onClick={() => setOpen(false)} aria-label="Close"><X size={16} /></button></div>
    <div className="rider-welcome"><span className="rider-status"><i /> READY TO EXPLORE</span><h3>What would you like to know?</h3><p>Get to know Haveesh, his skills, education and work.</p></div>
    <div className="rider-suggestions"><span>EXPLORE</span><div><span>Education & background</span><span>Technical skills</span><span>Projects & hackathons</span></div></div>
    <div className="rider-footer-note">AI responses will be enabled after secure backend setup.</div>
  </motion.aside>}</>
}

function Home() {
  const [portfolioItems, setPortfolioItems] = useState([])

  useEffect(() => {
    let active = true

    async function loadPortfolioContent() {
      if (!db || !firebaseConfigured) return

      try {
        const publishedQuery = query(
          collection(db, 'portfolioContent'),
          where('published', '==', true)
        )

        const snapshot = await getDocs(publishedQuery)

        if (active) {
          setPortfolioItems(
            snapshot.docs.map(document => ({
              id: document.id,
              ...document.data()
            }))
          )
        }
      } catch (error) {
        console.error('Unable to load portfolio content:', error)
      }
    }

    loadPortfolioContent()

    if (location.hash) {
      setTimeout(() => {
        document.querySelector(location.hash)?.scrollIntoView()
      }, 100)
    }

    return () => {
      active = false
    }
  }, [])

  const getItems = type =>
    portfolioItems.filter(item => item.type === type)

  return (
    <>
      <Header />
      <main>
        <Hero />
        <About />
        <Education content={getItems('Education')} />
        <Skills />
        <Work content={getItems('Projects')} />
        <Experience content={portfolioItems} />
        <Contact />
      </main>
      <Footer />
      <RiderAI />
    </>
  )
}

export default function App() {
  const location = useLocation()
  return <AnimatePresence mode="wait"><Routes location={location} key={location.pathname}><Route path="/" element={<Home />} /><Route path="/admin/*" element={<Admin />} /></Routes></AnimatePresence>
}
