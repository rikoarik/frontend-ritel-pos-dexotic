import { useEffect, useId, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { AuthShell, Button, FormField, isValidEmail, StatusBadge } from '../design'
import { safeReturnPath, workspaceHome } from '../application/access'
import { ApiError } from '../application/contracts'
import type { CandidateApi, Session } from '../application/contracts'
import { commonCopy } from '../copy'
import type { PageProps } from './types'

export function defaultLanding(session: Session | null) {
  if (!session) return '/staff/login'
  return session.role === 'superadmin' ? '/platform' : '/select-workspace'
}

export function SignIn({
  api, onSignIn, session, signedOut, onClearSignedOut,
}: {
  api: CandidateApi
  onSignIn: (session: Session) => void
  session: Session | null
  signedOut: boolean
  onClearSignedOut: () => void
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [touched, setTouched] = useState<{ email?: boolean; password?: boolean }>({})
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const formId = useId()
  const location = useLocation()

  useEffect(() => {
    if (signedOut) onClearSignedOut()
  }, [signedOut, onClearSignedOut])

  if (session) {
    const returnPath = safeReturnPath(location.state?.returnPath, session.role)
    return <Navigate replace to={returnPath ?? defaultLanding(session)} />
  }

  const emailError = (touched.email || submitted)
    ? (!email.trim() ? commonCopy.validation.required(commonCopy.auth.emailLabel) : !isValidEmail(email) ? commonCopy.validation.invalidEmail : undefined)
    : undefined
  const passwordError = (touched.password || submitted)
    ? (!password ? commonCopy.validation.required(commonCopy.auth.passwordLabel) : undefined)
    : undefined

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setError('')
    const hasEmailErr = !email.trim() || !isValidEmail(email)
    const hasPassErr = !password
    if (hasEmailErr || hasPassErr) {
      queueMicrotask(() => {
        document.getElementById(formId)?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }
    try {
      const nextSession = api.authenticate(email, password)
      onSignIn(nextSession)
    } catch (cause) {
      if (!(cause instanceof ApiError)) throw cause
      setError(cause.message)
    }
  }

  return (
    <AuthShell title={commonCopy.auth.signInTitle} description={commonCopy.auth.signInDescription}>
      <form id={formId} onSubmit={submit} className="rp-stack" noValidate>
        <FormField label={commonCopy.auth.emailLabel} error={emailError} className="rp-field">
          {(fieldProps) => (
            <input
              {...fieldProps}
              type="email"
              name="email"
              placeholder={commonCopy.auth.emailPlaceholder}
              autoComplete="username"
              value={email}
              onBlur={() => setTouched((current) => ({ ...current, email: true }))}
              onChange={(event) => { setEmail(event.currentTarget.value); setError('') }}
              required
            />
          )}
        </FormField>
        <FormField label={commonCopy.auth.passwordLabel} error={passwordError} className="rp-field">
          {(fieldProps) => (
            <div className="rp-login-password">
              <input
                {...fieldProps}
                className="rp-field"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="current-password"
                value={password}
                onBlur={() => setTouched((current) => ({ ...current, password: true }))}
                onChange={(event) => { setPassword(event.currentTarget.value); setError('') }}
                required
              />
              <button
                type="button"
                className="rp-icon-control"
                aria-label={showPassword ? commonCopy.auth.hidePasswordAria : commonCopy.auth.showPasswordAria}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </div>
          )}
        </FormField>
        {error && <p role="alert" className="rp-login-error">{error}</p>}
        <Button type="submit" variant="primary">{commonCopy.actions.signIn}</Button>
      </form>
    </AuthShell>
  )
}

export function SessionRequired({ session, signedOut, children }: { session: Session | null; signedOut: boolean; children: ReactNode }) {
  const location = useLocation()
  if (!session) return <Navigate replace to="/staff/login" state={signedOut ? undefined : { returnPath: location.pathname }} />
  return children
}

export function MessagePage({ forbidden, session }: { forbidden?: boolean; session: Session | null }) {
  const title = forbidden ? commonCopy.auth.forbiddenTitle : commonCopy.auth.notFoundTitle
  const description = forbidden ? commonCopy.auth.forbiddenDescription : commonCopy.auth.notFoundDescription
  return (
    <AuthShell title={title} description={description}>
      <div className="rp-auth-action">
        <Link to={defaultLanding(session)}>{session ? commonCopy.auth.backToWorkspace : commonCopy.auth.backToSignIn}</Link>
      </div>
    </AuthShell>
  )
}

export function WorkspacePicker({ api, session, onSignOut }: PageProps) {
  if (!session) return null
  if (session.role === 'superadmin') return <Navigate replace to="/platform" />

  const stores = api.availableStores(session)
  return (
    <AuthShell
      title={commonCopy.workspacePicker.title}
      description={commonCopy.workspacePicker.signedInAs(session.name, session.roleLabel)}
      footer={<Button type="button" variant="ghost" onClick={onSignOut}>{commonCopy.actions.signOutAccount}</Button>}
    >
      <div className="rp-workspace-results">
        {stores.length ? stores.map((store) => (
          <Link key={store.id} to={workspaceHome(session.role, store.id)}>
            <span>{store.name}</span>
            <StatusBadge tone={store.publication === commonCopy.statuses.public ? 'success' : 'neutral'}>{store.publication}</StatusBadge>
          </Link>
        )) : <p>{commonCopy.workspacePicker.noAccessibleStores}</p>}
      </div>
    </AuthShell>
  )
}

