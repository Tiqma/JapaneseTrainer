import { lazy, Suspense, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link, NavLink, Navigate, useLocation, useParams } from 'react-router-dom'
import { BookOpen, ChartNoAxesColumn, House, Languages, MessagesSquare, NotebookText } from 'lucide-react'
import { changeLanguage, lang, t } from './lib/language'
import CourseDashboard from './pages/CourseDashboard'

const PlacementTest = lazy(() => import('./pages/PlacementTest'))
const StudySession = lazy(() => import('./pages/StudySession'))
const CourseDictionary = lazy(() => import('./pages/CourseDictionary'))
const CourseCatalog = lazy(() => import('./pages/CourseCatalog'))
const BodyPartsMap = lazy(() => import('./components/BodyPartsMap'))
const DrivingDirectionsGame = lazy(() => import('./components/DrivingDirectionsGame'))
const Conversation = lazy(() => import('./pages/Conversation'))
const Progress = lazy(() => import('./pages/Progress'))
const Kana = lazy(() => import('./pages/Kana'))

function LessonStudyRoute() {
  const { lessonId } = useParams()
  if (lessonId === 'n5-body-parts') return <BodyPartsMap />
  if (lessonId === 'n5-driving-game') return <DrivingDirectionsGame />
  return <StudySession key={lessonId} />
}

const links = [
  ['/', House, t('Hem', 'Home')],
  ['/courses', BookOpen, t('Kurser', 'Courses')],
  ['/talk', MessagesSquare, t('Samtal', 'Talk')],
  ['/dictionary', NotebookText, t('Ordlista', 'Words')],
  ['/progress', ChartNoAxesColumn, t('Framsteg', 'Progress')],
] as const

function Layout() {
  const location = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    return () => window.speechSynthesis?.cancel()
  }, [location.pathname])

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/" aria-label={t('Tiqma Japanese Learner hem', 'Tiqma Japanese Learner home')}>
          <span className="brand-mark" lang="ja">
            日
          </span>
          <span>
            Tiqma <small>Japanese Learner</small>
          </span>
        </Link>
        <nav className="main-nav" aria-label={t('Huvudmeny', 'Main navigation')}>
          {links.map(([href, Icon, label]) => (
            <NavLink key={href} to={href}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="language" role="group" aria-label="Språk / Language">
          <Languages size={18} />
          {(['sv', 'en'] as const).map((code) => (
            <button
              key={code}
              lang={code}
              aria-label={code === 'sv' ? 'Svenska' : 'English'}
              aria-pressed={lang === code}
              onClick={() => {
                if (code !== lang) changeLanguage(code)
              }}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </header>
      <Suspense
        fallback={
          <div className="loading-screen" role="status">
            {t('Öppnar…', 'Loading…')}
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<CourseDashboard />} />
          <Route path="/courses" element={<CourseCatalog />} />
          <Route path="/placement" element={<PlacementTest />} />
          <Route path="/dictionary" element={<CourseDictionary />} />
          <Route path="/learn/:lessonId" element={<LessonStudyRoute />} />
          <Route path="/review" element={<StudySession key={location.key} review />} />
          <Route path="/practice/:focus" element={<StudySession key={location.key} />} />
          <Route path="/talk" element={<Conversation />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/kana" element={<Kana />} />
          <Route path="/hiragana" element={<Navigate to="/practice/hiragana" replace />} />
          {['te', 'ta', 'nai'].map((form) => (
            <Route key={form} path={'/' + form + '-form'} element={<Navigate to={'/learn/forms-' + form} replace />} />
          ))}
          {['add-word', 'word-list', 'words'].map((route) => (
            <Route
              key={route}
              path={'/' + route}
              element={<Navigate to={route === 'words' ? '/practice/custom' : '/dictionary?tab=mine'} replace />}
            />
          ))}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <footer className="site-footer">
        <span>Tiqma Japanese Learner &nbsp; · &nbsp; {t('Japanska i din takt', 'Japanese at your pace')}</span>
        <span>
          <a href="https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project">JMdict</a> ©{' '}
          <a href="https://www.edrdg.org/edrdg/licence.html">EDRDG</a> ·{' '}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>
        </span>
        <Link to="/progress">{t('Framsteg och säkerhetskopia', 'Progress and backup')}</Link>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}
