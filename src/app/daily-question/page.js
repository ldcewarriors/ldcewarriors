'use client'

import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import toast from 'react-hot-toast'
import { openJoinFamily } from '@/lib/joinFamily'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'

const LETTERS = ['A', 'B', 'C', 'D']
const TIME_LIMIT = 60

function formatDate(date) {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
}

function CalendarIcon({ size = 40 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden>
      <rect x="5" y="9" width="38" height="34" rx="7" fill="#FFFFFF" stroke="#D3111B" strokeWidth="4" />
      <path d="M5 18h38" stroke="#D3111B" strokeWidth="4" />
      <path d="M15 4v9M33 4v9" stroke="#D3111B" strokeWidth="4" strokeLinecap="round" />
      <text x="24" y="37" textAnchor="middle" fontSize="17" fontWeight="800" fill="#D3111B">?</text>
    </svg>
  )
}

function DailyQuestionInner() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const selectedId = searchParams.get('id')

  const [overview, setOverview] = useState(null)
  const [question, setQuestion] = useState(null)
  const [locked, setLocked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [choice, setChoice] = useState(null)
  const [result, setResult] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [timeLeft, setTimeLeft] = useState(TIME_LIMIT)
  const [videoUrl, setVideoUrl] = useState('')
  const [videoLoading, setVideoLoading] = useState(false)

  const submittedRef = useRef(false)

  /* Today's question and the list of earlier days */
  useEffect(() => {
    fetch('/api/daily-question', { cache: 'no-store' })
      .then(r => r.json())
      .then(data => {
        if (!data.success) throw new Error(data.error)
        setOverview(data)
      })
      .catch(() => setError('Unable to load the question right now.'))
  }, [])

  /* The question being shown: today's, or the one picked from the list */
  useEffect(() => {
    if (!overview) return
    let cancelled = false

    setChoice(null)
    setResult(null)
    setVideoUrl('')
    setTimeLeft(TIME_LIMIT)
    setLocked(false)
    submittedRef.current = false

    if (!selectedId || selectedId === overview.question?.id) {
      setQuestion(overview.question)
      setLoading(false)
      return
    }

    setLoading(true)
    fetch(`/api/daily-question/${selectedId}`, { cache: 'no-store' })
      .then(async r => ({ status: r.status, data: await r.json() }))
      .then(({ status, data }) => {
        if (cancelled) return
        if (status === 403) {
          // Not a family member: go straight to Join Family
          setLocked(true)
          setQuestion(null)
          openJoinFamily()
        } else if (!data.success) {
          throw new Error(data.error)
        } else {
          setQuestion(data.question)
        }
      })
      .catch(() => !cancelled && setError('Unable to load this question.'))
      .finally(() => !cancelled && setLoading(false))

    return () => { cancelled = true }
  }, [overview, selectedId])

  const submit = useCallback(async (answer) => {
    if (!question || submittedRef.current) return
    submittedRef.current = true
    setSubmitting(true)
    try {
      const res = await fetch(`/api/daily-question/${question.id}/check`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setResult({ ...data, answer })
    } catch (err) {
      submittedRef.current = false
      toast.error(err.message || 'Unable to submit. Please try again.')
    }
    setSubmitting(false)
  }, [question])

  /* One-minute timer; submits automatically when it runs out */
  useEffect(() => {
    if (!question || result) return
    if (timeLeft <= 0) {
      toast("Time's up!", { icon: '⏰' })
      submit(choice)
      return
    }
    const t = setTimeout(() => setTimeLeft(s => s - 1), 1000)
    return () => clearTimeout(t)
  }, [question, result, timeLeft, choice, submit])

  async function playVideo() {
    if (!question) return
    setVideoLoading(true)
    try {
      const res = await fetch(`/api/daily-question/${question.id}/video`, { cache: 'no-store' })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setVideoUrl(data.streamUrl)
    } catch (err) {
      toast.error(err.message || 'Unable to load video')
    }
    setVideoLoading(false)
  }

  function openPrevious(item) {
    // Previous questions are for family members only; everyone else goes to Join Family
    if (item.locked) {
      openJoinFamily()
      return
    }
    router.push(`/daily-question?id=${item.id}`)
  }

  const isToday = question && overview && question.date === overview.today
  const progress = timeLeft / TIME_LIMIT
  const circumference = 2 * Math.PI * 52
  const mm = String(Math.floor(Math.max(timeLeft, 0) / 60)).padStart(2, '0')
  const ss = String(Math.max(timeLeft, 0) % 60).padStart(2, '0')

  return (
    <main className="dq-page">
      <div className="dq-shell">
        <header className="dq-header">
          <CalendarIcon />
          <h1>
            {question && !isToday ? (
              <>Question of <span>{formatDate(question.date)}</span></>
            ) : (
              <>Today&apos;s <span>Question</span></>
            )}
          </h1>
          <Link href="/" className="dq-close" aria-label="Close">×</Link>
        </header>

        {error ? (
          <p className="dq-empty">{error}</p>
        ) : !overview || loading ? (
          <p className="dq-empty">Loading…</p>
        ) : (
          <div className="dq-grid">
            {/* QUESTION */}
            <section className="dq-card dq-question">
              {locked ? (
                <div className="dq-locked">
                  <div className="dq-lock-icon">🔒</div>
                  <h2>Previous questions are for family members</h2>
                  <p>Today&apos;s question is free for everyone. Join our family to open every earlier question and its video explanation.</p>
                  <Link href="/join-family" className="dq-submit">⭐ Join Family</Link>
                  {overview.question && (
                    <Link href="/daily-question" className="dq-text-link">Back to today&apos;s question</Link>
                  )}
                </div>
              ) : !question ? (
                <div className="dq-locked">
                  <CalendarIcon size={56} />
                  <h2>Today&apos;s question is coming soon</h2>
                  <p>Check back later today for a new railway question.</p>
                </div>
              ) : (
                <>
                  <div className="dq-q-row">
                    <span className="dq-q-badge">Q.</span>
                    <p className="dq-q-text">{question.question}</p>
                  </div>
                  <div className="dq-options" role="radiogroup">
                    {question.options.map((opt, i) => {
                      let state = ''
                      if (result) {
                        if (i === result.correctIndex) state = ' is-correct'
                        else if (i === result.answer) state = ' is-wrong'
                      } else if (choice === i) {
                        state = ' is-chosen'
                      }
                      return (
                        <button
                          key={i}
                          type="button"
                          role="radio"
                          aria-checked={choice === i}
                          className={`dq-option${state}`}
                          onClick={() => !result && setChoice(i)}
                          disabled={Boolean(result)}
                        >
                          <span className="dq-radio" />
                          <strong>{LETTERS[i]}.</strong>
                          <span>{opt}</span>
                          {result && i === result.correctIndex && <em>✓</em>}
                          {result && i === result.answer && i !== result.correctIndex && <em>✗</em>}
                        </button>
                      )
                    })}
                  </div>

                  {result && (
                    <div className={`dq-result${result.correct ? ' ok' : ' bad'}`}>
                      <strong>
                        {result.correct
                          ? '🎉 Correct! Well done.'
                          : result.answer === null
                            ? `⏰ Time's up. The answer is ${LETTERS[result.correctIndex]}.`
                            : `Not quite. The answer is ${LETTERS[result.correctIndex]}.`}
                      </strong>
                      {result.explanation && <p>{result.explanation}</p>}
                    </div>
                  )}
                </>
              )}
            </section>

            {/* TIMER */}
            {question && !locked && (
              <aside className="dq-card dq-timer">
                <div className="dq-timer-head">⏱</div>
                <div className="dq-ring">
                  <svg viewBox="0 0 120 120">
                    <circle cx="60" cy="60" r="52" className="dq-ring-bg" />
                    <circle
                      cx="60" cy="60" r="52"
                      className="dq-ring-fg"
                      strokeDasharray={circumference}
                      strokeDashoffset={circumference * (1 - (result ? 0 : progress))}
                    />
                  </svg>
                  <span>{result ? 'Done' : `${mm}:${ss}`}</span>
                </div>
                {result ? (
                  <p className="dq-timer-note">
                    {result.correct ? 'Great job!' : 'Watch the explanation below.'}
                  </p>
                ) : (
                  <button
                    type="button"
                    className="dq-submit"
                    onClick={() => {
                      if (choice === null) { toast.error('Pick an option first'); return }
                      submit(choice)
                    }}
                    disabled={submitting}
                  >
                    ➤ {submitting ? 'Submitting…' : 'Submit Answer'}
                  </button>
                )}
              </aside>
            )}

            {/* VIDEO EXPLANATION */}
            {question && !locked && (
              <section className="dq-panel dq-video">
                <div className="dq-panel-head">
                  <span className="dq-play-badge">▶</span>
                  Video Explanation
                </div>
                <div className="dq-video-body">
                  {!question.hasVideo ? (
                    <p className="dq-video-note">The video explanation will be added soon.</p>
                  ) : !result ? (
                    <p className="dq-video-note">🔒 Submit your answer to watch the explanation.</p>
                  ) : videoUrl ? (
                    <video
                      src={videoUrl}
                      controls
                      autoPlay
                      playsInline
                      controlsList="nodownload"
                      onContextMenu={e => e.preventDefault()}
                    />
                  ) : (
                    <button type="button" className="dq-video-play" onClick={playVideo} disabled={videoLoading}>
                      <span>{videoLoading ? '…' : '▶'}</span>
                      Watch Explanation
                    </button>
                  )}
                </div>
              </section>
            )}

            {/* PREVIOUS QUESTIONS */}
            <section className="dq-panel dq-previous">
              <div className="dq-panel-head">
                <span className="dq-stack">☰</span>
                Previous Questions
              </div>
              <div className="dq-prev-list">
                {overview.previous.length === 0 ? (
                  <p className="dq-video-note">No previous questions yet.</p>
                ) : (
                  overview.previous.map(item => (
                    <button
                      key={item.id}
                      type="button"
                      className={`dq-prev${item.id === selectedId ? ' is-active' : ''}`}
                      onClick={() => openPrevious(item)}
                    >
                      <CalendarIcon size={26} />
                      <span>{formatDate(item.date)}</span>
                      <em>{item.locked ? '🔒' : ''}</em>
                      <b>›</b>
                    </button>
                  ))
                )}
              </div>
              {!overview.isFamily && overview.previous.length > 0 && (
                <Link href="/join-family" className="dq-family-note">⭐ Join Family to unlock all previous questions</Link>
              )}
            </section>
          </div>
        )}
      </div>

      <style>{`
        .dq-page { min-height: 100vh; background: linear-gradient(#EEF1F8, #F5F3EF); padding: 110px 16px 60px; }
        .dq-shell { max-width: 1080px; margin: 0 auto; background: #FFFBF6; border-radius: 28px; padding: 22px; box-shadow: 0 18px 50px rgba(27,42,74,.12); }
        .dq-header { position: relative; display: flex; align-items: center; gap: 14px; padding: 6px 50px 18px 6px; border-bottom: 2px solid #F1E7DC; margin-bottom: 20px; }
        .dq-header h1 { font-family: 'Segoe UI','Helvetica Neue',Arial,sans-serif; font-style: italic; font-weight: 900; font-size: clamp(24px, 4vw, 38px); color: #14215C; }
        .dq-header h1 span { color: #D3111B; }
        .dq-close { position: absolute; right: 6px; top: 4px; font-size: 34px; line-height: 1; color: #14215C; text-decoration: none; }
        .dq-grid { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 20px; }
        .dq-card { background: #FFFFFF; border-radius: 20px; padding: 20px; box-shadow: 0 6px 20px rgba(27,42,74,.07); }
        .dq-q-row { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 18px; }
        .dq-q-badge { flex-shrink: 0; width: 52px; height: 52px; border-radius: 14px; background: #FDEEE6; color: #D3111B; font-size: 24px; font-weight: 900; display: flex; align-items: center; justify-content: center; }
        .dq-q-text { color: #14215C; font-size: clamp(16px, 2vw, 20px); font-weight: 800; line-height: 1.4; }
        .dq-options { display: flex; flex-direction: column; gap: 10px; }
        .dq-option { display: flex; align-items: center; gap: 12px; width: 100%; text-align: left; padding: 12px 16px; border: 2px solid #D8DEEE; border-radius: 999px; background: #FFFFFF; color: #14215C; font-size: 15px; font-weight: 600; cursor: pointer; transition: border-color .15s, background .15s; }
        .dq-option:hover:not(:disabled) { border-color: #9AA8D6; }
        .dq-option:disabled { cursor: default; }
        .dq-option strong { width: 20px; }
        .dq-option em { margin-left: auto; font-style: normal; font-weight: 900; }
        .dq-radio { flex-shrink: 0; width: 20px; height: 20px; border-radius: 50%; border: 2px solid #8B93A8; }
        .dq-option.is-chosen { border-color: #1546C0; background: #EEF3FF; }
        .dq-option.is-chosen .dq-radio { border: 6px solid #1546C0; }
        .dq-option.is-correct { border-color: #16A34A; background: #ECFDF3; color: #166534; }
        .dq-option.is-correct .dq-radio { border: 6px solid #16A34A; }
        .dq-option.is-wrong { border-color: #DC2626; background: #FEF2F2; color: #991B1B; }
        .dq-option.is-wrong .dq-radio { border: 6px solid #DC2626; }
        .dq-result { margin-top: 16px; padding: 14px 16px; border-radius: 14px; font-size: 14px; line-height: 1.5; }
        .dq-result.ok { background: #ECFDF3; color: #166534; }
        .dq-result.bad { background: #FEF2F2; color: #991B1B; }
        .dq-result p { margin-top: 6px; color: #374151; }
        .dq-timer { display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 0 0 20px; overflow: hidden; }
        .dq-timer-head { width: 100%; background: #14215C; color: #F5C211; text-align: center; font-size: 28px; padding: 10px 0; }
        .dq-ring { position: relative; width: 150px; height: 150px; }
        .dq-ring svg { width: 100%; height: 100%; transform: rotate(-90deg); }
        .dq-ring-bg { fill: none; stroke: #E5E7EB; stroke-width: 9; }
        .dq-ring-fg { fill: none; stroke: #F5C211; stroke-width: 9; stroke-linecap: round; transition: stroke-dashoffset 1s linear; }
        .dq-ring span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 36px; font-weight: 900; color: #D3111B; }
        .dq-timer-note { color: #4B5563; font-weight: 600; }
        .dq-submit { display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 13px 26px; border: 0; border-radius: 999px; background: linear-gradient(#F0262E, #B80D16); color: #FFFFFF; font-size: 17px; font-weight: 800; cursor: pointer; text-decoration: none; box-shadow: 0 6px 14px rgba(211,17,27,.3); }
        .dq-submit:disabled { opacity: .7; }
        .dq-panel { border-radius: 20px; overflow: hidden; background: #FFFFFF; box-shadow: 0 6px 20px rgba(27,42,74,.07); }
        .dq-panel-head { display: flex; align-items: center; gap: 12px; padding: 14px 18px; background: #14215C; color: #FFFFFF; font-size: 18px; font-weight: 800; }
        .dq-play-badge { width: 34px; height: 34px; border-radius: 9px; background: #F5C211; color: #14215C; display: flex; align-items: center; justify-content: center; font-size: 15px; }
        .dq-stack { font-size: 20px; }
        .dq-video-body { aspect-ratio: 16 / 9; background: #0F172A; display: flex; align-items: center; justify-content: center; border: 6px solid #14215C; border-top: 0; }
        .dq-video-body video { width: 100%; height: 100%; background: #000; }
        .dq-video-note { color: #CBD5E1; font-size: 14px; text-align: center; padding: 16px; }
        .dq-previous .dq-video-note { color: #6B7280; }
        .dq-video-play { display: flex; flex-direction: column; align-items: center; gap: 10px; background: none; border: 0; color: #FFFFFF; font-weight: 700; font-size: 15px; cursor: pointer; }
        .dq-video-play span { width: 70px; height: 70px; border-radius: 50%; border: 3px solid #FFFFFF; display: flex; align-items: center; justify-content: center; font-size: 26px; }
        .dq-prev-list { display: flex; flex-direction: column; padding: 6px 14px; }
        .dq-prev { display: flex; align-items: center; gap: 12px; padding: 12px 4px; background: none; border: 0; border-bottom: 1px solid #EEF0F4; color: #14215C; font-size: 16px; font-weight: 700; cursor: pointer; text-align: left; }
        .dq-prev:last-child { border-bottom: 0; }
        .dq-prev.is-active { color: #D3111B; }
        .dq-prev span { flex: 1; }
        .dq-prev em { font-style: normal; background: #FDF1DE; border-radius: 8px; padding: 2px 6px; min-width: 30px; text-align: center; }
        .dq-prev em:empty { background: none; }
        .dq-prev b { font-size: 22px; }
        .dq-family-note { display: block; margin: 4px 14px 14px; padding: 10px; border-radius: 12px; background: #FFF7E6; color: #92400E; font-size: 13px; font-weight: 700; text-align: center; text-decoration: none; }
        .dq-locked { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 12px; padding: 30px 10px; }
        .dq-locked h2 { color: #14215C; font-size: 20px; font-weight: 800; }
        .dq-locked p { color: #6B7280; max-width: 420px; }
        .dq-lock-icon { font-size: 44px; }
        .dq-text-link { color: #1546C0; font-weight: 700; font-size: 14px; }
        .dq-empty { text-align: center; color: #6B7280; padding: 40px 0; }

        @media (max-width: 860px) {
          .dq-grid { grid-template-columns: 1fr; }
          .dq-timer { flex-direction: row; flex-wrap: wrap; justify-content: center; padding: 0 0 16px; }
          .dq-timer-head { display: none; }
          .dq-ring { width: 110px; height: 110px; }
          .dq-ring span { font-size: 26px; }
        }
        @media (max-width: 600px) {
          .dq-page { padding: 90px 10px 40px; }
          .dq-shell { padding: 14px; border-radius: 22px; }
          .dq-card { padding: 16px; }
          .dq-q-badge { width: 42px; height: 42px; font-size: 20px; }
          .dq-option { font-size: 14px; padding: 11px 14px; }
          .dq-submit { font-size: 15px; padding: 12px 20px; }
        }
      `}</style>
    </main>
  )
}

export default function DailyQuestionPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<main style={{ minHeight: '100vh', background: '#F5F3EF' }} />}>
        <DailyQuestionInner />
      </Suspense>
      <Footer />
    </>
  )
}
