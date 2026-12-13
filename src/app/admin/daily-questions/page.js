'use client'

import { useCallback, useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import adminFetch from '@/lib/adminFetch'
import { uploadQuizMedia } from '@/lib/quizUpload'

const navy = '#1B2A4A'
const LETTERS = ['A', 'B', 'C', 'D']

function todayIST() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 10)
}

function nextFreeDate(questions) {
  const used = new Set(questions.map(q => q.date))
  const d = new Date(todayIST() + 'T00:00:00Z')
  while (used.has(d.toISOString().slice(0, 10))) d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

function blankForm(date) {
  return {
    date,
    question: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
    explanationVideoKey: '',
    explanationVideoName: '',
    isPublished: true,
  }
}

function formatDate(date) {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
}

export default function AdminDailyQuestionsPage() {
  const [questions, setQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState(() => blankForm(todayIST()))
  const [editingId, setEditingId] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await adminFetch('/api/admin/daily-questions', { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setQuestions(data.questions || [])
    } catch (err) {
      toast.error(err.message || 'Unable to load questions')
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  function openNew() {
    setEditingId(null)
    setForm(blankForm(nextFreeDate(questions)))
    setFormOpen(true)
  }

  function openEdit(q) {
    setEditingId(q.id)
    setForm({
      date: q.date,
      question: q.question,
      options: [...q.options],
      correctIndex: q.correctIndex,
      explanation: q.explanation || '',
      explanationVideoKey: q.explanationVideoKey || '',
      explanationVideoName: q.explanationVideoName || '',
      isPublished: q.isPublished,
    })
    setFormOpen(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function update(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  function updateOption(index, value) {
    setForm(prev => {
      const options = [...prev.options]
      options[index] = value
      return { ...prev, options }
    })
  }

  async function handleVideo(e) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadProgress(0)
    try {
      const uploaded = await uploadQuizMedia(file, 'quiz-explanations', setUploadProgress)
      setForm(prev => ({
        ...prev,
        explanationVideoKey: uploaded.key,
        explanationVideoName: uploaded.name,
      }))
      toast.success('Video uploaded')
    } catch (err) {
      toast.error(err.message || 'Video upload failed')
    }
    setUploadProgress(null)
  }

  async function save(e) {
    e.preventDefault()
    if (uploadProgress !== null) {
      toast.error('Wait for the video to finish uploading')
      return
    }
    setSaving(true)
    try {
      const res = await adminFetch(
        editingId ? `/api/admin/daily-questions/${editingId}` : '/api/admin/daily-questions',
        {
          method: editingId ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        }
      )
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success(editingId ? 'Question updated' : 'Question added')
      setFormOpen(false)
      setEditingId(null)
      load()
    } catch (err) {
      toast.error(err.message || 'Unable to save')
    }
    setSaving(false)
  }

  async function remove(q) {
    if (!window.confirm(`Delete the question for ${formatDate(q.date)}? This cannot be undone.`)) return
    try {
      const res = await adminFetch(`/api/admin/daily-questions/${q.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      toast.success('Question deleted')
      load()
    } catch (err) {
      toast.error(err.message || 'Unable to delete')
    }
  }

  const today = todayIST()

  return (
    <div className="dq-admin">
      <div className="dq-top">
        <div>
          <h1>Question of the Day</h1>
          <p>
            Add one question per day with its explanation video. Today&apos;s question is free
            for everyone; earlier questions are for Join Family members only.
          </p>
        </div>
        {!formOpen && (
          <button type="button" className="dq-btn" onClick={openNew}>+ Add Question</button>
        )}
      </div>

      {formOpen && (
        <form className="dq-card dq-form" onSubmit={save}>
          <h2>{editingId ? 'Edit Question' : 'New Question'}</h2>

          <label>
            Date
            <input
              type="date"
              value={form.date}
              onChange={e => update('date', e.target.value)}
              required
            />
            <small>The question goes live on this date (India time).</small>
          </label>

          <label>
            Question
            <textarea
              rows={3}
              value={form.question}
              onChange={e => update('question', e.target.value)}
              placeholder="Which component in a CASNUB bogie…"
              required
            />
          </label>

          <fieldset>
            <legend>Options — select the correct one</legend>
            {form.options.map((opt, i) => (
              <div key={i} className={`dq-opt${form.correctIndex === i ? ' is-correct' : ''}`}>
                <input
                  type="radio"
                  name="correct"
                  checked={form.correctIndex === i}
                  onChange={() => update('correctIndex', i)}
                  aria-label={`Option ${LETTERS[i]} is correct`}
                />
                <span className="dq-letter">{LETTERS[i]}</span>
                <input
                  type="text"
                  value={opt}
                  onChange={e => updateOption(i, e.target.value)}
                  placeholder={`Option ${LETTERS[i]}`}
                  required
                />
              </div>
            ))}
          </fieldset>

          <label>
            Explanation (optional)
            <textarea
              rows={3}
              value={form.explanation}
              onChange={e => update('explanation', e.target.value)}
              placeholder="Shown after the student submits."
            />
          </label>

          <div className="dq-video">
            <span className="dq-label">Explanation video (MP4 or WebM)</span>
            {form.explanationVideoKey ? (
              <div className="dq-video-row">
                <span>🎬 {form.explanationVideoName || 'Uploaded video'}</span>
                <button
                  type="button"
                  className="dq-link"
                  onClick={() => setForm(prev => ({ ...prev, explanationVideoKey: '', explanationVideoName: '' }))}
                >
                  Remove
                </button>
              </div>
            ) : uploadProgress !== null ? (
              <div className="dq-progress">
                <div style={{ width: `${uploadProgress}%` }} />
                <span>Uploading… {uploadProgress}%</span>
              </div>
            ) : (
              <input type="file" accept="video/mp4,video/webm" onChange={handleVideo} />
            )}
          </div>

          <label className="dq-check">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={e => update('isPublished', e.target.checked)}
            />
            Published
          </label>

          <div className="dq-actions">
            <button type="submit" className="dq-btn" disabled={saving}>
              {saving ? 'Saving…' : editingId ? 'Save Changes' : 'Add Question'}
            </button>
            <button
              type="button"
              className="dq-btn dq-btn-ghost"
              onClick={() => { setFormOpen(false); setEditingId(null) }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="dq-list">
        {loading ? (
          <p className="dq-muted">Loading…</p>
        ) : questions.length === 0 ? (
          <div className="dq-card dq-muted">No questions yet. Add today&apos;s question to show the banner on the home page.</div>
        ) : (
          questions.map(q => {
            const status = q.date === today ? 'Today' : q.date > today ? 'Upcoming' : 'Past'
            return (
              <div key={q.id} className="dq-card dq-item">
                <div className="dq-item-head">
                  <strong>{formatDate(q.date)}</strong>
                  <span className={`dq-badge dq-${status.toLowerCase()}`}>{status}</span>
                  {!q.isPublished && <span className="dq-badge dq-draft">Hidden</span>}
                  {q.explanationVideoKey && <span className="dq-badge dq-video-badge">🎬 Video</span>}
                </div>
                <p className="dq-q">{q.question}</p>
                <p className="dq-muted">
                  Answer: {LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                </p>
                <div className="dq-actions">
                  <button type="button" className="dq-btn dq-btn-small" onClick={() => openEdit(q)}>Edit</button>
                  <button type="button" className="dq-btn dq-btn-small dq-btn-danger" onClick={() => remove(q)}>Delete</button>
                </div>
              </div>
            )
          })
        )}
      </div>

      <style>{`
        .dq-admin { max-width: 900px; }
        .dq-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; }
        .dq-top h1 { font-size: 24px; font-weight: 800; color: ${navy}; margin-bottom: 4px; }
        .dq-top p { color: #6B7280; font-size: 14px; max-width: 560px; }
        .dq-card { background: #FFFFFF; border: 1px solid #E5E7EB; border-radius: 16px; padding: 20px; }
        .dq-form { display: flex; flex-direction: column; gap: 16px; margin-bottom: 24px; }
        .dq-form h2 { font-size: 18px; font-weight: 800; color: ${navy}; }
        .dq-form label, .dq-label { display: flex; flex-direction: column; gap: 6px; font-size: 13px; font-weight: 700; color: ${navy}; }
        .dq-form small { font-weight: 500; color: #9CA3AF; }
        .dq-form input[type=text], .dq-form input[type=date], .dq-form textarea {
          width: 100%; padding: 11px 12px; border: 1px solid #E5E7EB; border-radius: 10px;
          font-size: 14px; color: ${navy}; background: #FFFFFF; font-family: inherit;
        }
        .dq-form input[type=date] { max-width: 220px; }
        .dq-form fieldset { border: 0; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
        .dq-form legend { font-size: 13px; font-weight: 700; color: ${navy}; margin-bottom: 6px; }
        .dq-opt { display: flex; align-items: center; gap: 10px; padding: 6px 10px; border: 1px solid #E5E7EB; border-radius: 12px; }
        .dq-opt.is-correct { border-color: #16A34A; background: #F0FDF4; }
        .dq-opt input[type=text] { border: 0; padding: 8px 4px; }
        .dq-letter { font-weight: 800; color: ${navy}; width: 16px; }
        .dq-video { display: flex; flex-direction: column; gap: 8px; }
        .dq-video-row { display: flex; align-items: center; gap: 12px; font-size: 14px; color: ${navy}; }
        .dq-progress { position: relative; height: 30px; border-radius: 8px; background: #F3F4F6; overflow: hidden; }
        .dq-progress div { height: 100%; background: #E8A838; transition: width .2s; }
        .dq-progress span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; color: ${navy}; }
        .dq-check { flex-direction: row !important; align-items: center; }
        .dq-actions { display: flex; gap: 10px; flex-wrap: wrap; }
        .dq-btn { padding: 11px 18px; border-radius: 10px; background: ${navy}; color: #FFFFFF; font-weight: 700; border: 0; cursor: pointer; font-size: 14px; }
        .dq-btn:disabled { opacity: .6; cursor: default; }
        .dq-btn-ghost { background: #F3F4F6; color: ${navy}; }
        .dq-btn-small { padding: 7px 14px; font-size: 13px; }
        .dq-btn-danger { background: #FEE2E2; color: #B91C1C; }
        .dq-link { background: none; border: 0; color: #B91C1C; font-weight: 700; cursor: pointer; }
        .dq-list { display: flex; flex-direction: column; gap: 12px; }
        .dq-item { display: flex; flex-direction: column; gap: 8px; }
        .dq-item-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; color: ${navy}; }
        .dq-q { color: ${navy}; font-size: 15px; }
        .dq-muted { color: #6B7280; font-size: 13px; }
        .dq-badge { font-size: 11px; font-weight: 800; padding: 3px 9px; border-radius: 999px; }
        .dq-today { background: #DCFCE7; color: #166534; }
        .dq-upcoming { background: #DBEAFE; color: #1E40AF; }
        .dq-past { background: #F3F4F6; color: #4B5563; }
        .dq-draft { background: #FEF3C7; color: #92400E; }
        .dq-video-badge { background: #EDE9FE; color: #5B21B6; }
      `}</style>
    </div>
  )
}
