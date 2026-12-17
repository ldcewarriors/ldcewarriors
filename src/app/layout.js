
import './globals.css'
import { Toaster } from 'react-hot-toast'
import Script from 'next/script'
import JoinFamilyPopup from '@/components/join/JoinFamilyPopup'

export const metadata = {
  title: 'LDCE Warriors — Limited Departmental Competitive Examinations',
  description:
    'LDCE Warriors is an online preparation platform for Limited Departmental Competitive Examinations (LDCE), providing courses, video lectures, study materials and exam preparation resources.',
  keywords: [
    'LDCE',
    'Limited Departmental Competitive Examinations',
    'LDCE preparation',
    'Departmental competitive exams',
    'Government exam preparation',
  ],
}

export default function RootLayout({ children }) {
  const whatsappGroupURL = 'https://chat.whatsapp.com/LjeYIeJYdmE9nWU51wMA2n'

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />

        <style>{`
          /* WhatsApp Group Floating Button Styles */
          .whatsapp-float {
            position: fixed;
            bottom: 28px;
            right: 24px;
            z-index: 9999;
            display: flex;
            flex-direction: column;
            align-items: flex-end;
            gap: 10px;
          }

          .whatsapp-tooltip {
            background: #1B2A4A;
            color: #FFFFFF;
            font-family: 'DM Sans', sans-serif;
            font-size: 13px;
            font-weight: 700;
            padding: 8px 14px;
            border-radius: 20px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
            white-space: nowrap;
            opacity: 0;
            transform: translateX(10px);
            transition: all 0.3s ease;
            pointer-events: none;
            border: 1px solid rgba(232, 168, 56, 0.2);
            display: flex;
            align-items: center;
            gap: 6px;
          }

          .whatsapp-float:hover .whatsapp-tooltip {
            opacity: 1;
            transform: translateX(0px);
          }

          .whatsapp-btn {
            width: 58px;
            height: 58px;
            background: linear-gradient(135deg, #25D366 0%, #128C4A 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            text-decoration: none;
            box-shadow:
              0 6px 24px rgba(37, 211, 102, 0.45),
              0 2px 8px rgba(0, 0, 0, 0.12);
            transition: all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
            position: relative;
            cursor: pointer;
            border: 2px solid rgba(255, 255, 255, 0.2);
          }

          .whatsapp-btn:hover {
            transform: scale(1.12) translateY(-3px);
            box-shadow:
              0 12px 32px rgba(37, 211, 102, 0.55),
              0 4px 12px rgba(0, 0, 0, 0.15);
          }

          .whatsapp-btn:active {
            transform: scale(0.96);
          }

          .whatsapp-btn svg {
            width: 30px;
            height: 30px;
            fill: #ffffff;
            transition: transform 0.3s ease;
          }

          .whatsapp-btn:hover svg {
            transform: rotate(-10deg) scale(1.08);
          }

          /* Pulse Ring Animation */
          .whatsapp-btn::before {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 50%;
            background: rgba(37, 211, 102, 0.4);
            animation: whatsapp-pulse 2.2s ease-out infinite;
          }

          .whatsapp-btn::after {
            content: '';
            position: absolute;
            inset: 0;
            border-radius: 50%;
            background: rgba(37, 211, 102, 0.2);
            animation: whatsapp-pulse 2.2s ease-out infinite 0.7s;
          }

          @keyframes whatsapp-pulse {
            0% {
              transform: scale(1);
              opacity: 0.8;
            }
            70% {
              transform: scale(1.55);
              opacity: 0;
            }
            100% {
              transform: scale(1.55);
              opacity: 0;
            }
          }

          /* Responsive Adjustments */
          @media (max-width: 768px) {
            .whatsapp-float {
              bottom: 20px;
              right: 16px;
            }

            .whatsapp-btn {
              width: 52px;
              height: 52px;
            }

            .whatsapp-btn svg {
              width: 26px;
              height: 26px;
            }

            .whatsapp-tooltip {
              font-size: 12px;
              padding: 6px 12px;
            }
          }

          @media (max-width: 480px) {
            .whatsapp-float {
              bottom: 16px;
              right: 14px;
            }

            .whatsapp-btn {
              width: 48px;
              height: 48px;
            }

            .whatsapp-btn svg {
              width: 24px;
              height: 24px;
            }
          }

          /* Reduce motion for accessibility */
          @media (prefers-reduced-motion: reduce) {
            .whatsapp-btn::before,
            .whatsapp-btn::after {
              animation: none;
            }

            .whatsapp-btn {
              transition: none;
            }
          }
        `}</style>
      </head>

      <body>
        {/* ========================================= */}
        {/* GOOGLE TAG MANAGER */}
        {/* Container ID: GTM-P82BN6HX */}
        {/* ========================================= */}

        <Script
          id="google-tag-manager"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(w,d,s,l,i){
                w[l]=w[l]||[];
                w[l].push({
                  'gtm.start': new Date().getTime(),
                  event:'gtm.js'
                });
                var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),
                dl=l!='dataLayer'?'&l='+l:'';
                j.async=true;
                j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
                f.parentNode.insertBefore(j,f);
              })(window,document,'script','dataLayer','GTM-P82BN6HX');
            `,
          }}
        />

        {/* GOOGLE TAG MANAGER NOSCRIPT FALLBACK */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-P82BN6HX"
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
            title="Google Tag Manager"
          />
        </noscript>

        {/* ========================================= */}
        {/* MICROSOFT CLARITY */}
        {/* Project ID: z9vhz0p45j */}
        {/* ========================================= */}

        <Script
          id="microsoft-clarity"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){
                  (c[a].q=c[a].q||[]).push(arguments)
                };
                t=l.createElement(r);
                t.async=1;
                t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];
                y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "z9vhz0p45j");
            `,
          }}
        />

        {/* ========================================= */}
        {/* REACT HOT TOAST */}
        {/* ========================================= */}

        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#FFFFFF',
              color: '#1A1D23',
              border: '1px solid #E5E7EB',
              borderRadius: '12px',
              fontFamily: 'DM Sans, sans-serif',
              boxShadow: '0 10px 25px rgba(0,0,0,0.08)',
            },
            success: {
              iconTheme: { primary: '#2A9D8F', secondary: '#FFFFFF' },
            },
            error: {
              iconTheme: { primary: '#ef4444', secondary: '#FFFFFF' },
            },
            duration: 4000,
          }}
        />

        {/* ========================================= */}
        {/* WHATSAPP GROUP FLOATING BUTTON */}
        {/* ========================================= */}

        <div className="whatsapp-float">
          <span className="whatsapp-tooltip">
            <span style={{ color: '#E8A838' }}>⚡</span> Join WhatsApp Group
          </span>

          <a
            href={whatsappGroupURL}
            target="_blank"
            rel="noopener noreferrer"
            className="whatsapp-btn"
            aria-label="Join our WhatsApp group - LDCE Warriors"
            title="Join WhatsApp Group"
          >
            <svg viewBox="0 0 32 32" aria-hidden="true">
              <path d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.8-1.6l-.4-.2-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9 0-5.9 4.9-10.6 10.9-10.6S26.9 9.9 26.9 15.8 22 26.4 16 26.4zm6-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.6.1-.2 0-.4 0-.6l-1-2.3c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.5c.2.2 2.4 3.6 5.8 5 2.9 1.1 3.4.9 4 .8.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/>
            </svg>
          </a>
        </div>

        {/* ========================================= */}
        {/* PAGE CONTENT */}
        {/* ========================================= */}

        {children}

        {/* Join Our Family popup (opens from any Join Family link) */}
        <JoinFamilyPopup />
      </body>
    </html>
  )
}
