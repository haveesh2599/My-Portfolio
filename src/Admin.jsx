
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from 'firebase/auth'
import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { auth, db, firebaseConfigured } from './firebase'
import { supabase } from './supabase'
import {
  ArrowLeft, LogOut, Inbox, RefreshCw, Plus,
  Pencil, Trash2, X, LayoutDashboard, Upload,
} from 'lucide-react'

const sections = [
  'Projects',
  'Certificates',
  'Achievements',
  'Hackathons',
  'Experience & Clubs',
  'Education',
  'Technical Skills',
]

const emptyForm = {
  type: 'Projects',
  title: '',
  subtitle: '',
  description: '',
  date: '',
  link: '',
  imageUrl: '',
  published: false,
}

export default function Admin() {
  const [user, setUser] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [activeTab, setActiveTab] = useState('Overview')
  const [content, setContent] = useState([])
  const [enquiries, setEnquiries] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  const [selectedFile, setSelectedFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [status, setStatus] = useState('')

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, setUser)
  }, [])

  async function login(e) {
    e.preventDefault()
    setError('')
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch {
      setError('Unable to sign in. Check your credentials.')
    }
  }

  async function loadData() {
    if (!db) return
    setLoading(true)
    setError('')

    try {
      const [contentSnap, enquirySnap] = await Promise.all([
        getDocs(collection(db, 'portfolioContent')),
        getDocs(query(collection(db, 'enquiries'), orderBy('createdAt', 'desc'))),
      ])

      setContent(contentSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      setEnquiries(enquirySnap.docs.map(d => ({ id: d.id, ...d.data() })))
    } catch (err) {
      console.error(err)
      setError('Could not load dashboard data. Check Firestore rules.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (user) loadData()
  }, [user])

  function openNewForm(type = 'Projects') {
    setEditingId(null)
    setForm({ ...emptyForm, type })
    setSelectedFile(null)
    setStatus('')
    setShowForm(true)
  }

  function openEditForm(item) {
    setEditingId(item.id)
    setForm({
      type: item.type || 'Projects',
      title: item.title || '',
      subtitle: item.subtitle || '',
      description: item.description || '',
      date: item.date || '',
      link: item.link || '',
      imageUrl: item.imageUrl || '',
      published: Boolean(item.published),
    })
    setSelectedFile(null)
    setStatus('')
    setShowForm(true)
  }

  async function uploadFile() {
    if (!selectedFile) return form.imageUrl

    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

    if (!allowed.includes(selectedFile.type)) {
      throw new Error('Only JPG, PNG, WEBP and PDF files are allowed.')
    }

    if (selectedFile.size <= 0 || selectedFile.size > 10 * 1024 * 1024) {
      throw new Error('File must be smaller than 10 MB.')
    }

    const token = await user.getIdToken()

    const response = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mimeType: selectedFile.type,
        fileSize: selectedFile.size,
      }),
    })

    const result = await response.json()

    if (!response.ok) {
      throw new Error(result.error || 'Could not prepare upload.')
    }

    const { error } = await supabase.storage
      .from('portfolio-assets')
      .uploadToSignedUrl(result.path, result.token, selectedFile, {
        contentType: selectedFile.type,
        cacheControl: '3600',
      })

    if (error) throw new Error(error.message)

    return result.publicUrl
  }

  async function saveContent(e) {
    e.preventDefault()
    if (!form.title.trim()) {
      setStatus('Please enter a title.')
      return
    }

    setSaving(true)
    setStatus('')

    try {
      const imageUrl = await uploadFile()

      const payload = {
        ...form,
        title: form.title.trim(),
        subtitle: form.subtitle.trim(),
        description: form.description.trim(),
        link: form.link.trim(),
        imageUrl,
        updatedAt: serverTimestamp(),
      }

      if (editingId) {
        await updateDoc(doc(db, 'portfolioContent', editingId), payload)
      } else {
        await addDoc(collection(db, 'portfolioContent'), {
          ...payload,
          createdAt: serverTimestamp(),
        })
      }

      setShowForm(false)
      setForm(emptyForm)
      setSelectedFile(null)
      await loadData()
    } catch (err) {
      console.error(err)
      setStatus(err.message || 'Could not save content.')
    } finally {
      setSaving(false)
    }
  }

  async function togglePublished(item) {
    try {
      await updateDoc(doc(db, 'portfolioContent', item.id), {
        published: !item.published,
        updatedAt: serverTimestamp(),
      })
      await loadData()
    } catch {
      setError('Could not update publishing status.')
    }
  }

  async function removeContent(item) {
    if (!window.confirm(`Delete "${item.title}" permanently?`)) return

    try {
      await deleteDoc(doc(db, 'portfolioContent', item.id))
      await loadData()
    } catch {
      setError('Could not delete this item.')
    }
  }

  async function markRead(item) {
    try {
      await updateDoc(doc(db, 'enquiries', item.id), { status: 'read' })
      await loadData()
    } catch {
      setError('Could not update enquiry.')
    }
  }

  const unread = enquiries.filter(x => x.status === 'new').length
  const visibleItems = activeTab === 'Overview'
    ? content
    : content.filter(x => x.type === activeTab)

  if (!firebaseConfigured) {
    return (
      <div className="admin-page">
        <Link to="/" className="admin-back"><ArrowLeft size={15} /> Back</Link>
        <div className="admin-card">
          <h1>Firebase setup required</h1>
          <p>Check your .env.local configuration.</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="admin-page">
        <Link to="/" className="admin-back"><ArrowLeft size={15} /> Back to portfolio</Link>
        <form className="admin-card" onSubmit={login}>
          <span className="admin-kicker">PRIVATE AREA</span>
          <h1>Admin sign in.</h1>
          <p>Sign in with your authorised Firebase account.</p>
          <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} required /></label>
          <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} required /></label>
          <button className="submit-button">Sign in</button>
          {error && <p className="form-status">{error}</p>}
        </form>
      </div>
    )
  }

  return (
    <div className="admin-page">
      <aside className="admin-sidebar">
        <Link to="/" className="wordmark">H<span>.</span></Link>

        <button className={activeTab === 'Overview' ? 'admin-side-link active' : 'admin-side-link'} onClick={() => { setActiveTab('Overview'); setShowForm(false) }}>
          <LayoutDashboard size={16} /> Overview
        </button>

        {sections.map(section => (
          <button key={section} className={activeTab === section ? 'admin-side-link active' : 'admin-side-link'} onClick={() => { setActiveTab(section); setShowForm(false) }}>
            {section}
          </button>
        ))}

        <button className={activeTab === 'Enquiries' ? 'admin-side-link active' : 'admin-side-link'} onClick={() => { setActiveTab('Enquiries'); setShowForm(false) }}>
          <Inbox size={16} /> Enquiries <b>{unread}</b>
        </button>

        <button onClick={() => signOut(auth)}><LogOut size={16} /> Sign out</button>
      </aside>

      <main className="admin-main">
        <div className="admin-top">
          <div>
            <span className="admin-kicker">PORTFOLIO MANAGEMENT</span>
            <h1>{activeTab}</h1>
            <p>Manage your portfolio content.</p>
          </div>
          <button className="refresh-button" onClick={loadData}><RefreshCw size={15} /> Refresh</button>
        </div>

        {error && <p className="form-status">{error}</p>}

        {activeTab === 'Overview' && (
          <div className="admin-stats">
            <div><strong>{content.length}</strong><span>Total content items</span></div>
            <div><strong>{content.filter(x => x.published).length}</strong><span>Published</span></div>
            <div><strong>{unread}</strong><span>Unread enquiries</span></div>
          </div>
        )}

        {activeTab !== 'Enquiries' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, margin: '25px 0' }}>
              <h2>{activeTab === 'Overview' ? 'All content' : activeTab}</h2>
              <button className="submit-button" onClick={() => openNewForm(activeTab === 'Overview' ? 'Projects' : activeTab)}>
                <Plus size={15} /> Add new
              </button>
            </div>

            {showForm && (
              <form className="admin-card" onSubmit={saveContent} style={{ marginBottom: 25 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2>{editingId ? 'Edit content' : 'Add content'}</h2>
                  <button type="button" onClick={() => setShowForm(false)}><X size={18} /></button>
                </div>

                <label>Content section
                  <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                    {sections.map(s => <option key={s}>{s}</option>)}
                  </select>
                </label>

                <label>Title *
                  <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                </label>

                <label>Subtitle / role / organisation
                  <input value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} />
                </label>

                <label>Description
                  <textarea rows="4" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </label>

                <label>Date / period
                  <input value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} placeholder="2026 or 2025–2029" />
                </label>

                <label>External link
                  <input type="url" value={form.link} onChange={e => setForm({ ...form, link: e.target.value })} placeholder="https://" />
                </label>

                <label>Image or PDF
                  <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" onChange={e => setSelectedFile(e.target.files?.[0] || null)} />
                </label>

                {form.imageUrl && <p>Existing file: <a href={form.imageUrl} target="_blank" rel="noreferrer">View file</a></p>}

                <label style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input type="checkbox" checked={form.published} onChange={e => setForm({ ...form, published: e.target.checked })} />
                  Publish this item
                </label>

                <button className="submit-button" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Save changes' : 'Add content'}
                </button>
                {status && <p className="form-status">{status}</p>}
              </form>
            )}

            {loading ? <p>Loading...</p> : visibleItems.length === 0 ? (
              <div className="empty-state"><span>NO CONTENT YET</span><h3>Nothing here yet.</h3><p>Add your first portfolio item.</p></div>
            ) : (
              <div className="enquiry-list">
                {visibleItems.map(item => (
                  <article className="enquiry-card" key={item.id}>
                    <div className="enquiry-meta">
                      <strong>{item.title}</strong>
                      <span className={item.published ? 'status-read' : 'status-new'}>{item.published ? 'Published' : 'Draft'}</span>
                    </div>
                    <p>{item.type} {item.subtitle ? `· ${item.subtitle}` : ''}</p>
                    {item.description && <p>{item.description}</p>}
                    {item.imageUrl && <a href={item.imageUrl} target="_blank" rel="noreferrer">View attached file</a>}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
                      <button className="mark-read" onClick={() => openEditForm(item)}><Pencil size={14} /> Edit</button>
                      <button className="mark-read" onClick={() => togglePublished(item)}>{item.published ? 'Unpublish' : 'Publish'}</button>
                      <button className="mark-read" onClick={() => removeContent(item)}><Trash2 size={14} /> Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'Enquiries' && (
          loading ? <p>Loading enquiries...</p> : enquiries.length === 0 ? (
            <div className="empty-state"><span>INBOX EMPTY</span><h3>No enquiries yet.</h3></div>
          ) : (
            <div className="enquiry-list">
              {enquiries.map(item => (
                <article className="enquiry-card" key={item.id}>
                  <div className="enquiry-meta">
                    <strong>{item.email}</strong>
                    <span className={item.status === 'new' ? 'status-new' : 'status-read'}>{item.status || 'new'}</span>
                  </div>
                  <p>{item.message}</p>
                  <div className="enquiry-details">
                    {item.phone && <span>Phone: {item.phone}</span>}
                    {item.linkedin && <a href={item.linkedin} target="_blank" rel="noreferrer">LinkedIn profile</a>}
                    <span>{item.createdAt?.toDate?.().toLocaleString() || 'Recently submitted'}</span>
                  </div>
                  {item.status === 'new' && <button className="mark-read" onClick={() => markRead(item)}>Mark as read</button>}
                </article>
              ))}
            </div>
          )
        )}
      </main>
    </div>
  )
}
