'use client'

import { useState } from 'react'

// Students send their details on WhatsApp to join the family
const WHATSAPP_NUMBER = '9666887998'

const maroon = '#8A1538'
const navy = '#14215C'

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" strokeWidth="2" aria-hidden>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z" />
    </svg>
  )
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" strokeWidth="2" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="M3.5 6.5l8.5 7 8.5-7" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" strokeWidth="2" strokeLinejoin="round" aria-hidden>
      <path d="M6.6 3.5l2.6 3.2-1.6 2.4c1.1 2.4 3 4.3 5.3 5.4l2.4-1.6 3.2 2.6-1.3 3.2C11 19 5 13 4.3 4.8z" />
    </svg>
  )
}

function FamilyIcon() {
  return (
    <svg viewBox="0 0 72 48" className="jc-family-icon" fill={maroon} aria-hidden>
      <circle cx="15" cy="15" r="7" />
      <circle cx="57" cy="15" r="7" />
      <circle cx="36" cy="11" r="9" />
      <path d="M1 44c0-8 6-14 14-14s14 6 14 14z" />
      <path d="M43 44c0-8 6-14 14-14s14 6 14 14z" />
      <path d="M17 47c0-11 8-19 19-19s19 8 19 19z" />
    </svg>
  )
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 64 64" className="jc-wa-icon" aria-hidden>
      <path d="M32 5C17 5 5 16.6 5 31c0 5 1.5 9.7 4 13.6L6 59l14.8-3.8C24.2 57 28 58 32 58c15 0 27-11.6 27-26S47 5 32 5z" fill="#fff" />
      <path d="M32 10c-12.4 0-22 9.5-22 21 0 4.4 1.4 8.4 3.9 11.8L12 51.5l9.2-2.4C24.5 51 28.1 52 32 52c12.4 0 22-9.5 22-21S44.4 10 32 10z" fill="#1E9E3E" />
      <path d="M24.5 20.5c.6-.6 1.6-.6 2.1.1l2.6 3.5c.4.6.4 1.4-.1 1.9l-1.7 1.8c1.4 3 3.8 5.4 6.8 6.8l1.8-1.7c.5-.5 1.3-.5 1.9-.1l3.5 2.6c.7.5.7 1.5.1 2.1l-1.9 1.9c-1.2 1.2-3 1.6-4.6.9-6.2-2.6-10.6-7-13.2-13.2-.7-1.6-.3-3.4.9-4.6z" fill="#fff" />
    </svg>
  )
}

// The Join Our Family card: used on /join-family and in the site-wide popup
export default function JoinFamilyForm({ titleId }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [errors, setErrors] = useState({})

  function connect(e) {
    e.preventDefault()

    const digits = phone.replace(/\D/g, '')
    const next = {}
    if (!name.trim()) next.name = 'Please enter your full name'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Please enter a valid email ID'
    if (digits.length < 10 || digits.length > 12) next.phone = 'Please enter a valid 10-digit phone number'
    setErrors(next)
    if (Object.keys(next).length) return

    const message = encodeURIComponent(
      `🙏 *New LDCE Family Member*\n\n` +
        `*Name:* ${name.trim()}\n` +
        `*Email:* ${email.trim()}\n` +
        `*Phone:* ${phone.trim()}\n\n` +
        `I would like to be a part of the LDCE Warriors Family and want to utilize the all full length lectures.\n\n` +
        `Please guide me.\n` +
        `Thank you.`
    )
    window.open(`https://wa.me/91${WHATSAPP_NUMBER}?text=${message}`, '_blank', 'noopener')
  }

  return (
    <>
        <form className="jc-card" onSubmit={connect} noValidate>
          <span className="jc-swoosh jc-swoosh-tl" aria-hidden />
          <span className="jc-swoosh jc-swoosh-br" aria-hidden />

          {/* WORDMARK */}
          <div className="jc-brand">
            <span className="jc-brand-text">
              <span className="jc-ldce">LDCE</span> <span className="jc-warriors">Warriors</span>
            </span>
            <span className="jc-brand-line" aria-hidden />
          </div>

          {/* TITLE */}
          <div className="jc-title-row">
            <FamilyIcon />
            <h1 id={titleId}>Join Our Family</h1>
          </div>
          <span className="jc-title-line" aria-hidden />

          <p className="jc-sub">
            Please join our family to watch <strong>Full-Length Lectures.</strong>
          </p>

          {/* FIELDS */}
          <div className="jc-fields">
            <label className={`jc-field${errors.name ? ' has-error' : ''}`}>
              <span className="jc-field-icon"><UserIcon /></span>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Full Name *"
                autoComplete="name"
                aria-label="Full Name"
                aria-invalid={Boolean(errors.name)}
                required
              />
            </label>
            {errors.name && <span className="jc-error">{errors.name}</span>}

            <label className={`jc-field${errors.email ? ' has-error' : ''}`}>
              <span className="jc-field-icon"><MailIcon /></span>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="Email ID *"
                autoComplete="email"
                aria-label="Email ID"
                aria-invalid={Boolean(errors.email)}
                required
              />
            </label>
            {errors.email && <span className="jc-error">{errors.email}</span>}

            <label className={`jc-field${errors.phone ? ' has-error' : ''}`}>
              <span className="jc-field-icon"><PhoneIcon /></span>
              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Phone Number *"
                autoComplete="tel"
                aria-label="Phone Number"
                aria-invalid={Boolean(errors.phone)}
                required
              />
            </label>
            {errors.phone && <span className="jc-error">{errors.phone}</span>}
          </div>

          {/* WHATSAPP BUTTON */}
          <button type="submit" className="jc-wa">
            <ChatIcon />
            <span className="jc-wa-divider" aria-hidden />
            <span className="jc-wa-text">
              <span className="jc-wa-small">Connect on</span>
              <span className="jc-wa-big">WhatsApp <span aria-hidden>»</span></span>
              <span className="jc-wa-pill">to Join Our Family</span>
            </span>
          </button>
        </form>

      <style>{`
        .jc-card {
          position: relative;
          overflow: hidden;
          width: 100%;
          max-width: 600px;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 34px 36px 40px;
          background: #FCF6EE;
          border: 3px solid ${maroon};
          border-radius: 34px;
          box-shadow: 0 18px 44px rgba(138, 21, 56, 0.14);
        }

        /* corner swooshes */
        .jc-swoosh {
          position: absolute;
          width: 150px;
          height: 150px;
          pointer-events: none;
        }
        .jc-swoosh-tl {
          top: 0;
          left: 0;
          background: radial-gradient(circle at 100% 100%,
            transparent 80%, #F5B70A 81%, #F5B70A 85%, ${maroon} 86%);
        }
        .jc-swoosh-br {
          bottom: 0;
          right: 0;
          background: radial-gradient(circle at 0% 0%,
            transparent 80%, #F5B70A 81%, #F5B70A 85%, ${maroon} 86%);
        }

        /* wordmark */
        .jc-brand {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          margin-bottom: 18px;
        }
        .jc-brand-text {
          font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
          font-style: italic;
          font-weight: 900;
          font-size: 34px;
          letter-spacing: -0.5px;
        }
        .jc-ldce { color: ${navy}; }
        .jc-warriors { color: ${maroon}; }
        .jc-brand-line {
          width: 78%;
          height: 5px;
          margin-top: 2px;
          border-radius: 50%;
          background: linear-gradient(90deg, transparent, #F5B70A 20%, #F5B70A 80%, transparent);
        }

        /* title */
        .jc-title-row {
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .jc-family-icon { width: 76px; height: auto; flex-shrink: 0; }
        .jc-title-row h1 {
          margin: 0;
          font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
          font-size: clamp(30px, 6vw, 44px);
          font-weight: 900;
          letter-spacing: -1px;
          color: ${navy};
          line-height: 1.1;
        }
        .jc-title-line {
          width: 60%;
          height: 4px;
          margin: 8px 0 20px;
          border-radius: 50%;
          background: linear-gradient(90deg, transparent, ${maroon} 25%, ${maroon} 75%, transparent);
        }
        .jc-sub {
          width: 100%;
          margin: 0 0 24px;
          padding: 12px 18px;
          border-radius: 999px;
          background: #FBE7CC;
          color: #1F2937;
          text-align: center;
          font-size: 16px;
        }
        .jc-sub strong { color: ${maroon}; }

        /* fields */
        .jc-fields {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 14px;
          margin-bottom: 30px;
        }
        .jc-field {
          display: flex;
          align-items: stretch;
          border: 2px solid ${maroon};
          border-radius: 18px;
          overflow: hidden;
          background: #FFFFFF;
          box-shadow: 0 4px 10px rgba(138, 21, 56, 0.08);
          cursor: text;
        }
        .jc-field.has-error { border-color: #DC2626; }
        .jc-field:focus-within { box-shadow: 0 0 0 4px rgba(138, 21, 56, 0.15); }
        .jc-field-icon {
          width: 74px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg, #A01A43, #6E0F2C);
          border-radius: 0 16px 16px 0;
        }
        .jc-field input {
          flex: 1;
          min-width: 0;
          border: 0;
          outline: none;
          padding: 16px 18px;
          font-size: 18px;
          font-weight: 600;
          color: ${navy};
          background: transparent;
        }
        .jc-field input::placeholder { color: ${navy}; opacity: 0.85; }
        .jc-error {
          margin: -8px 0 0 10px;
          color: #DC2626;
          font-size: 13px;
          font-weight: 600;
        }

        /* whatsapp button */
        .jc-wa {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          padding: 16px 26px;
          border: 4px solid #FFFFFF;
          border-radius: 999px;
          background: linear-gradient(to bottom, #2BB24C, #12771F);
          box-shadow: 0 10px 24px rgba(18, 119, 31, 0.35);
          cursor: pointer;
          transition: transform .2s ease, filter .2s ease;
        }
        .jc-wa:hover { transform: translateY(-2px); filter: brightness(1.06); }
        .jc-wa-icon { width: 76px; height: 76px; flex-shrink: 0; }
        .jc-wa-divider { width: 2px; align-self: stretch; background: rgba(255, 255, 255, 0.7); }
        .jc-wa-text {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          color: #FFFFFF;
          font-family: 'Segoe UI', 'Helvetica Neue', Arial, sans-serif;
        }
        .jc-wa-small { font-size: 22px; font-weight: 800; }
        .jc-wa-big { font-size: 38px; font-weight: 900; line-height: 1.05; }
        .jc-wa-pill {
          margin-top: 6px;
          padding: 5px 20px;
          border-radius: 999px;
          background: #F7C928;
          color: #6E0F2C;
          font-size: 18px;
          font-weight: 900;
        }

        @media (max-width: 600px) {
          .jc-card { padding: 26px 18px 30px; border-radius: 26px; }
          .jc-swoosh { width: 100px; height: 100px; }
          .jc-brand-text { font-size: 26px; }
          .jc-family-icon { width: 54px; }
          .jc-title-row { gap: 10px; }
          .jc-sub { font-size: 13.5px; padding: 10px 14px; border-radius: 18px; }
          .jc-field-icon { width: 56px; }
          .jc-field input { font-size: 16px; padding: 14px; }
          .jc-wa { gap: 12px; padding: 12px 16px; }
          .jc-wa-icon { width: 54px; height: 54px; }
          .jc-wa-small { font-size: 16px; }
          .jc-wa-big { font-size: 27px; }
          .jc-wa-pill { font-size: 14px; padding: 4px 14px; }
        }
      `}</style>
    </>
  )
}
