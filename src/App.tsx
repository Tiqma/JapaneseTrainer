import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, Navigate, useParams } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'

const Words = lazy(() => import('./pages/words'))
const Auth = lazy(() => import('./pages/Auth'))
const Hiragana = lazy(() => import('./pages/Hiragana'))
const TeFormTraining = lazy(() => import('./pages/TeFormTraining'))
const TaFormTraining = lazy(() => import('./pages/TaFormTraining'))
const NaiFormTraining = lazy(() => import('./pages/NaiFormTraining'))
const AddWord = lazy(() => import('./pages/AddWord'))
const WordList = lazy(() => import('./pages/WordList'))
const CourseDashboard = lazy(() => import('./pages/CourseDashboard.tsx'))
const PlacementTest = lazy(() => import('./pages/PlacementTest'))
const StudySession = lazy(() => import('./pages/StudySession'))
const CourseDictionary = lazy(() => import('./pages/CourseDictionary'))
const CourseCatalog = lazy(() => import('./pages/CourseCatalog'))
const BodyPartsMap = lazy(() => import('./components/BodyPartsMap'))
const SpatialDirectionsPractice = lazy(() => import('./components/SpatialDirectionsPractice'))
const DrivingDirectionsGame = lazy(() => import('./components/DrivingDirectionsGame'))

const isSupabaseConfigured = Boolean(import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY)

function LessonStudyRoute() {
  const { lessonId } = useParams()
  if (lessonId === 'n5-body-parts') return <BodyPartsMap />
  if (lessonId === 'n5-directions') return <SpatialDirectionsPractice />
  if (lessonId === 'n5-driving-game') return <DrivingDirectionsGame />
  return <StudySession key={lessonId} />
}

function AccountRequired({ session, children }: { session: Session | null; children: React.ReactNode }) {
  if (!session) {
    return (
      <main className="account-required">
        <span className="eyebrow">PERSONLIG ORDLISTA</span>
        <h1>Logga in för att fortsätta</h1>
        <p>Kurser och övningar är öppna för alla. Konto behövs bara för att synka egna ord mellan enheter.</p>
        <Link className="button button-primary" to="/account">Logga in eller skapa konto</Link>
      </main>
    )
  }
  return children
}

function AppLayout({ session }: { session: Session | null }) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Kotoba – startsida">
          <span className="brand-mark">こ</span><span>KOTOBA<span className="brand-period">.</span></span>
        </Link>
        <nav className="main-nav" aria-label="Huvudmeny">
          <Link to="/">Min kurs</Link>
          <Link to="/courses">Kurser</Link>
          <Link to="/dictionary">Ord &amp; kanji</Link>
        </nav>
        <div className="header-actions">
          {session ? (
            <button className="account-chip" onClick={() => { void import('./supabaseClient').then(({ supabase }) => supabase.auth.signOut()) }}>
              <span className="avatar">{session.user.email?.[0]?.toUpperCase() ?? '日'}</span>
              <span className="account-label">Logga ut</span>
            </button>
          ) : (
            <Link className="sign-in-link" to="/account">Logga in <span aria-hidden="true">↗</span></Link>
          )}
        </div>
      </header>
      <Routes>
        <Route path="/" element={<CourseDashboard />} />
        <Route path="/courses" element={<CourseCatalog />} />
        <Route path="/placement" element={<PlacementTest />} />
        <Route path="/dictionary" element={<CourseDictionary />} />
        <Route path="/learn/:lessonId" element={<LessonStudyRoute />} />
        <Route path="/review" element={<StudySession review />} />
        <Route path="/account" element={isSupabaseConfigured ? <Auth /> : <main className="account-required"><span className="eyebrow">KONTO</span><h1>Konton kommer snart</h1><p>Du kan redan nu använda kursen utan konto. Lägg till Supabase-inställningar för att aktivera synkroniserad ordlista.</p><Link className="button button-primary" to="/">Till kursen</Link></main>} />
        <Route path="/words" element={<AccountRequired session={session}><Words /></AccountRequired>} />
        <Route path="/hiragana" element={<Hiragana />} />
        <Route path="/te-form" element={<TeFormTraining />} />
        <Route path="/ta-form" element={<TaFormTraining />} />
        <Route path="/nai-form" element={<NaiFormTraining />} />
        <Route path="/add-word" element={<AccountRequired session={session}><AddWord /></AccountRequired>} />
        <Route path="/word-list" element={<AccountRequired session={session}><WordList /></AccountRequired>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="site-footer"><span>Små steg. Riktiga framsteg.</span><span>日本語を、あなたのペースで。</span></footer>
    </div>
  )
}


function App() {
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    let active = true
    let unsubscribe: (() => void) | undefined
    void import('./supabaseClient').then(({ supabase }) => {
      if (!active) return
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (active) {
          setSession(session)
          setLoading(false)
        }
      })
      const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
        if (active) setSession(session)
      })
      unsubscribe = () => listener.subscription.unsubscribe()
    }).catch(() => {
      if (active) setLoading(false)
    })

    return () => {
      active = false
      unsubscribe?.()
    }
  }, [])

  if (loading) return <div className="loading-screen"><span className="brand-mark">こ</span><p>Förbereder din kurs…</p></div>

  return (
    <BrowserRouter>
      <Suspense fallback={<div className="loading-screen"><span className="brand-mark">こ</span><p>Öppnar din kurs…</p></div>}>
        <AppLayout session={session} />
      </Suspense>
    </BrowserRouter>
  )
}

export default App
