import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell, PageSkeleton } from './design'
import type { CandidateApi, Session } from './application/contracts'
import { createMockApi } from './application/mock'
import type { CustomerApi, CustomerPreviewApi } from './application/contracts'
import { commonCopy } from './copy'
import { SignIn, SessionRequired, MessagePage, WorkspacePicker } from './app/AuthPages'
import './application/application.css'

const CustomerWorkspace = lazy(() => import('./app/CustomerWorkspace').then(({ CustomerWorkspace }) => ({ default: CustomerWorkspace })))
const MarketingLanding = lazy(() => import('./features/marketing/LandingPage').then(({ LandingPage }) => ({ default: LandingPage })))
const PlatformPage = lazy(() => import('./app/WorkspacePages').then(({ PlatformPage }) => ({ default: PlatformPage })))
const WorkspacePage = lazy(() => import('./app/WorkspacePages').then(({ WorkspacePage }) => ({ default: WorkspacePage })))

export function AppRoutes({ api }: { api: CandidateApi & CustomerPreviewApi & CustomerApi }) {
  const [session, setSession] = useState<Session | null>(null)
  const [signedOut, setSignedOut] = useState(false)
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const previousPath = useRef(pathname)
  const landingStore = api.customerPreview.stores()[0]
  const landingProducts = api.customerPreview.products(landingStore?.slug ?? 'harapan-pusat')

  useEffect(() => {
    if (previousPath.current === pathname) return
    previousPath.current = pathname
    const target = document.getElementById('main-content') ?? document.getElementById('auth-title') ?? document.getElementById('customer-auth-title') ?? document.getElementById('mkt-hero-title') ?? document.querySelector<HTMLElement>('h1')
    if (target) {
      target.tabIndex = -1
      target.focus({ preventScroll: true })
    }
  }, [pathname])

  function onSignOut() {
    if (session) api.signOut(session)
    setSignedOut(true)
    setSession(null)
    navigate('/staff/login', { replace: true, state: null })
  }

  const props = { api, session, onSignOut }
  return (
    <Suspense fallback={<PageSkeleton variant="page" label={commonCopy.loading} />}>
    <Routes>
      <Route path="/" element={<MarketingLanding products={landingProducts} onRequestDemo={() => navigate('/staff/login')} onOpenDemo={() => navigate(landingStore ? `/s/${landingStore.slug}/chat` : '/stores')} onOpenProduct={(id) => navigate(landingStore ? `/s/${landingStore.slug}/products/${encodeURIComponent(id)}` : '/stores')} />} />
      <Route path="/staff/login" element={<SignIn api={api} session={session} onSignIn={setSession} signedOut={signedOut} onClearSignedOut={() => setSignedOut(false)} />} />
      <Route path="/select-workspace" element={<SessionRequired session={session} signedOut={signedOut}><WorkspacePicker {...props} /></SessionRequired>} />
      <Route path="/platform/*" element={<SessionRequired session={session} signedOut={signedOut}><PlatformPage {...props} /></SessionRequired>} />
      <Route path="/workspace/:storeId/*" element={<SessionRequired session={session} signedOut={signedOut}><WorkspacePage {...props} /></SessionRequired>} />
      <Route path="/*" element={<CustomerWorkspace api={api} preview={api.customerPreview} />} />
      <Route path="*" element={<MessagePage session={session} />} />
    </Routes>
    </Suspense>
  )
}

const mockApi = import.meta.env.DEV || import.meta.env.MODE === 'mock-preview' || import.meta.env.MODE === 'test'
  ? createMockApi()
  : null

export default function App() {
  if (!mockApi) {
    return (
      <AuthShell title={commonCopy.auth.unavailableTitle} description={commonCopy.auth.unavailableDescription}>
        <p>{commonCopy.auth.unavailableMessage}</p>
      </AuthShell>
    )
  }
  return <BrowserRouter><AppRoutes api={mockApi} /></BrowserRouter>
}
