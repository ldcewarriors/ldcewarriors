'use client'

import { useEffect, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import JoinFamilyForm from '@/components/join/JoinFamilyForm'
import { JOIN_FAMILY_EVENT } from '@/lib/joinFamily'

/*
  Shows the Join Our Family card as a popup over the current page.
  It opens from:
  - any link to /join-family on the site (buttons, menus, locked items), and
  - openJoinFamily() for places that used to redirect in code.
  The /join-family page itself still works for direct visits and shared links.
*/
export default function JoinFamilyPopup() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const closeRef = useRef(null)
  const lastFocus = useRef(null)

  // Open from code
  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener(JOIN_FAMILY_EVENT, show)
    return () => window.removeEventListener(JOIN_FAMILY_EVENT, show)
  }, [])

  // Open instead of following a link to /join-family
  useEffect(() => {
    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = e.target.closest?.('a[href]')
      if (!a || (a.target && a.target !== '_self')) return
      let url
      try {
        url = new URL(a.href, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin || url.pathname !== '/join-family') return
      if (window.location.pathname === '/join-family') return
      e.preventDefault()
      setOpen(true)
    }
    // Capture phase, so this runs before the link navigates
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])

  // Close when the page changes
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // While open: Esc closes, page behind doesn't scroll, focus moves into the popup
  useEffect(() => {
    if (!open) return
    lastFocus.current = document.activeElement
    const onKey = e => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      lastFocus.current?.focus?.()
    }
  }, [open])

  if (!open) return null

  return (
    <div
      className="jf-overlay"
      onMouseDown={e => e.target === e.currentTarget && setOpen(false)}
    >
      <div className="jf-dialog" role="dialog" aria-modal="true" aria-labelledby="jf-title">
        <button
          ref={closeRef}
          type="button"
          className="jf-close"
          onClick={() => setOpen(false)}
          aria-label="Close"
        >
          ×
        </button>
        <JoinFamilyForm titleId="jf-title" />
      </div>

      <style>{`
        .jf-overlay {
          position: fixed;
          inset: 0;
          z-index: 10000;
          display: flex;
          align-items: flex-start;
          justify-content: center;
          overflow-y: auto;
          padding: 40px 16px;
          background: rgba(18, 24, 48, 0.6);
          backdrop-filter: blur(3px);
          animation: jf-fade .2s ease;
        }
        .jf-dialog {
          position: relative;
          width: 100%;
          max-width: 600px;
          margin: auto 0;
          animation: jf-pop .25s ease;
        }
        .jf-close {
          position: absolute;
          top: 14px;
          right: 16px;
          z-index: 2;
          width: 40px;
          height: 40px;
          border: 0;
          border-radius: 50%;
          background: #FFFFFF;
          color: #8A1538;
          font-size: 28px;
          line-height: 1;
          cursor: pointer;
          box-shadow: 0 3px 10px rgba(0, 0, 0, 0.18);
        }
        .jf-close:hover { background: #FBE7CC; }
        @keyframes jf-fade { from { opacity: 0 } to { opacity: 1 } }
        @keyframes jf-pop { from { opacity: 0; transform: translateY(14px) scale(.97) } to { opacity: 1; transform: none } }
        @media (max-width: 600px) {
          .jf-overlay { padding: 16px 10px; }
          .jf-close { top: 10px; right: 10px; width: 36px; height: 36px; font-size: 24px; }
        }
      `}</style>
    </div>
  )
}
