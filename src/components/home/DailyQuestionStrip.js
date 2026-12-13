'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

// "Question of the Day" strip on the home page; hidden when there is no question today
export default function DailyQuestionStrip() {
  const [hasQuestion, setHasQuestion] = useState(false)

  useEffect(() => {
    let cancelled = false
    fetch('/api/daily-question', { cache: 'no-store' })
      .then(r => r.json())
      .then(data => !cancelled && setHasQuestion(Boolean(data.success && data.question)))
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  if (!hasQuestion) return null

  return (
    <div className="qod-wrap">
      <Link href="/daily-question" className="qod">
        <span className="qod-tag">
          <svg viewBox="0 0 48 48" className="qod-horn" aria-hidden>
            <path d="M6 20h7l18-10v28L13 28H6z" fill="#FFFFFF" />
            <path d="M13 28l3 12h6l-3-12" fill="#FFFFFF" />
            <path d="M36 16l5-4M37 24h6M36 32l5 4" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span>Question<br />of the Day</span>
        </span>

        <span className="qod-mid">
          <svg viewBox="0 0 48 48" className="qod-cal" aria-hidden>
            <rect x="5" y="9" width="38" height="34" rx="7" fill="#FFFFFF" stroke="#D3111B" strokeWidth="4" />
            <path d="M5 18h38" stroke="#D3111B" strokeWidth="4" />
            <path d="M15 4v9M33 4v9" stroke="#D3111B" strokeWidth="4" strokeLinecap="round" />
            <text x="24" y="37" textAnchor="middle" fontSize="17" fontWeight="800" fill="#D3111B">?</text>
          </svg>
          <span className="qod-text">
            <span><b className="navy">Today&apos;s</b> <b className="red">Railway</b></span>
            <span><b className="red">Question</b> <b className="navy">is Live!</b></span>
          </span>
        </span>

        <span className="qod-btn">Attempt Now →</span>
      </Link>

      <style>{`
        .qod-wrap { padding: 14px 16px 4px; background: #F5F3EF; }
        .qod {
          max-width: 1100px; margin: 0 auto;
          display: flex; align-items: stretch;
          border-radius: 18px; overflow: hidden;
          background: #FFF6E4; border: 2px solid #F6C453;
          box-shadow: 0 6px 18px rgba(211, 17, 27, .12);
          text-decoration: none;
          transition: transform .2s ease, box-shadow .2s ease;
        }
        .qod:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(211, 17, 27, .18); }
        .qod-tag {
          display: flex; align-items: center; gap: 10px;
          padding: 12px 34px 12px 18px;
          background: linear-gradient(135deg, #E3171E, #A80C14);
          clip-path: polygon(0 0, calc(100% - 20px) 0, 100% 50%, calc(100% - 20px) 100%, 0 100%);
          color: #FFFFFF; font-weight: 800; font-size: 19px; line-height: 1.1;
        }
        .qod-horn { width: 40px; height: 40px; flex-shrink: 0; }
        .qod-mid { flex: 1; display: flex; align-items: center; gap: 14px; padding: 10px 16px; min-width: 0; }
        .qod-cal { width: 44px; height: 44px; flex-shrink: 0; }
        .qod-text { display: flex; flex-direction: column; font-size: 22px; font-weight: 900; line-height: 1.15; }
        .qod-text .navy { color: #14215C; }
        .qod-text .red { color: #D3111B; font-style: italic; }
        .qod-btn {
          align-self: center; margin-right: 16px; flex-shrink: 0;
          padding: 11px 22px; border-radius: 999px;
          background: linear-gradient(#F0262E, #B80D16);
          color: #FFFFFF; font-weight: 800; font-size: 15px; text-transform: uppercase;
          box-shadow: 0 5px 12px rgba(211, 17, 27, .3);
          white-space: nowrap;
        }
        @media (max-width: 640px) {
          .qod-wrap { padding: 12px 10px 2px; }
          .qod { border-radius: 14px; }
          .qod-tag { padding: 8px 20px 8px 10px; gap: 5px; font-size: 12px; clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 50%, calc(100% - 12px) 100%, 0 100%); }
          .qod-horn { width: 24px; height: 24px; }
          .qod-mid { gap: 6px; padding: 6px 6px; }
          .qod-cal { width: 22px; height: 22px; }
          .qod-text { font-size: 12px; }
          .qod-text > span { white-space: nowrap; }
          .qod-btn { margin-right: 8px; padding: 7px 10px; font-size: 10.5px; }
        }
        @media (max-width: 380px) {
          .qod-cal { display: none; }
          .qod-tag { font-size: 11px; }
          .qod-text { font-size: 11.5px; }
          .qod-btn { padding: 7px 8px; font-size: 10px; }
        }
      `}</style>
    </div>
  )
}
