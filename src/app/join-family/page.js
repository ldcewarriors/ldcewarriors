import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import JoinFamilyForm from '@/components/join/JoinFamilyForm'

export const metadata = {
  title: 'Join Our Family | LDCE Warriors',
}

export default function JoinFamilyPage() {
  return (
    <>
      <Navbar />
      <main className="jc-page">
        <JoinFamilyForm />
      </main>
      <Footer />
      <style>{`
        .jc-page {
          min-height: 100vh;
          background: #F5F3EF;
          padding: 120px 16px 70px;
          display: flex;
          justify-content: center;
        }
        @media (max-width: 600px) {
          .jc-page { padding: 92px 12px 50px; }
        }
      `}</style>
    </>
  )
}
