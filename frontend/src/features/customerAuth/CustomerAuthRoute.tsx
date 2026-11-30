import { useId, useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ApiError, type CustomerApi, type CustomerSession } from '../../application/contracts'
import { Button } from '../ui'
import { customerAuthCopy as copy } from '../../copy/customerAuth'
import { CustomerAuthShell } from './CustomerAuthShell'
import { safeCustomerNext } from './navigation'

export type CustomerAuthRouteProps = Readonly<{
  api: CustomerApi
  session: CustomerSession | null
  onSignIn: (session: CustomerSession) => void
  onSignOut?: () => void
  storeSlug?: string
  storeName?: string
}>

function PasswordField({
  label,
  value,
  visible,
  minLength,
  autoComplete,
  hint,
  onChange,
  onToggle,
}: Readonly<{
  label: string
  value: string
  visible: boolean
  minLength?: number
  autoComplete: string
  hint?: string
  onChange: (value: string) => void
  onToggle: () => void
}>) {
  const inputId = useId()
  const hintId = useId()
  return (
    <div className="customer-auth-field">
      <label htmlFor={inputId}>{label}</label>
      <div className="rp-login-password">
        <input
          className="rp-field"
          id={inputId}
          required
          minLength={minLength}
          type={visible ? 'text' : 'password'}
          autoComplete={autoComplete}
          aria-describedby={hint ? hintId : undefined}
          value={value}
          onChange={e => onChange(e.currentTarget.value)}
        />
        <button
          type="button"
          className="rp-icon-control"
          aria-label={visible ? copy.hidePassword : copy.showPassword}
          aria-pressed={visible}
          onClick={onToggle}
        >
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {hint && <small id={hintId} className="customer-auth-hint">{hint}</small>}
    </div>
  )
}

export function CustomerAuthRoute(props: CustomerAuthRouteProps) {
  const location = useLocation()
  // A new form instance clears credentials and feedback on auth route changes.
  return <CustomerAuthForm key={`${location.pathname}${location.search}`} {...props} />
}

function CustomerAuthForm({ api, session, onSignIn, onSignOut, storeSlug, storeName }: CustomerAuthRouteProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const query = new URLSearchParams(location.search)
  const next = safeCustomerNext(query.get('next'), '/customer/account')
  const inferredSlug = next.startsWith('/s/') ? next.split('/')[2] : undefined
  const slug = storeSlug ?? inferredSlug ?? copy.storeSlug
  const mode = location.pathname.endsWith('/register') ? 'register'
    : location.pathname.endsWith('/reset') || location.pathname.endsWith('/reset-password') ? 'reset'
      : location.pathname.endsWith('/recovery') || location.pathname.endsWith('/forgot-password') ? 'recovery' : 'login'
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [confirmVisible, setConfirmVisible] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(query.get('reset') === 'success' ? copy.resetSuccess : '')
  const [done, setDone] = useState(false)
  const title = mode === 'register' ? copy.registerTitle : mode === 'recovery' ? copy.recoveryTitle : mode === 'reset' ? copy.resetTitle : copy.loginTitle
  const description = mode === 'register' ? copy.registerDescription : mode === 'recovery' ? copy.recoveryDescription : mode === 'reset' ? copy.resetDescription : copy.loginDescription
  const authPath = (path: string) => `/customer/${path}?next=${encodeURIComponent(next)}`

  function submit(event: FormEvent) {
    event.preventDefault()
    setError('')
    setNotice('')
    try {
      if ((mode === 'register' || mode === 'reset') && password !== confirmPassword) {
        setError(copy.passwordMismatch)
        return
      }
      if (mode === 'recovery') {
        api.customerRequestPasswordReset(email)
        setNotice(copy.resetNeutral)
        setDone(true)
      } else if (mode === 'reset') {
        api.customerResetPassword({ token: query.get('token') ?? '', password })
        onSignOut?.()
        navigate(`${authPath('login')}&reset=success`, { replace: true })
      } else {
        const result = mode === 'register'
          ? api.customerRegister({ name, email, phone, password })
          : api.customerLogin(email, password)
        onSignIn(result.session)
        navigate(next, { replace: true })
      }
    } catch (failure) {
      setError(failure instanceof ApiError ? failure.message : copy.genericError)
    }
  }

  return <CustomerAuthShell title={title} description={description} storeName={storeName ?? copy.storeName} storeSlug={slug}>
    {session && mode === 'login' ? <div className="customer-auth-form">
      <p>{copy.accountLabel(session.name)}</p>
      {!session.emailVerified && <p className="customer-auth-notice">{copy.unverifiedNotice}</p>}
      <Button primary onClick={() => navigate(next)}>{copy.backToStore}</Button>
      <Button onClick={() => { api.customerSignOut(session); onSignOut?.() }}>{copy.signOut}</Button>
    </div> : <form className="customer-auth-form customer-form" onSubmit={submit}>
      {error && <p role="alert" className="customer-auth-error">{error}</p>}
      {notice && <p role="status" className="customer-auth-notice">{notice}</p>}
      {mode === 'register' && <div className="customer-auth-row">
        <label>{copy.name}<input required autoComplete="name" value={name} onChange={e => setName(e.currentTarget.value)} /></label>
        <label>{copy.phone}<input required type="tel" autoComplete="tel" value={phone} onChange={e => setPhone(e.currentTarget.value)} /></label>
      </div>}
      {mode !== 'reset' && <label>{copy.email}<input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.currentTarget.value)} /></label>}
      {mode !== 'recovery' && <>
        <PasswordField
          label={copy.password}
          value={password}
          visible={visible}
          minLength={mode === 'login' ? undefined : 8}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          hint={mode !== 'login' ? copy.passwordHint : undefined}
          onChange={setPassword}
          onToggle={() => setVisible(value => !value)}
        />
        {mode !== 'login' && (
          <PasswordField
            label={copy.confirmPassword}
            value={confirmPassword}
            visible={confirmVisible}
            minLength={8}
            autoComplete="new-password"
            onChange={setConfirmPassword}
            onToggle={() => setConfirmVisible(value => !value)}
          />
        )}
      </>}
      {mode === 'reset' && !query.get('token') && <p className="customer-auth-notice">{copy.resetTokenHint}</p>}
      <Button primary type="submit" disabled={done || (mode === 'reset' && !query.get('token'))}>{mode === 'register' ? copy.register : mode === 'recovery' ? copy.sendReset : mode === 'reset' ? copy.savePassword : copy.signIn}</Button>
      <nav className="customer-auth-links">
        {mode === 'login' ? <><Link to={authPath('register')}>{copy.createAccount}</Link><Link to={authPath('recovery')}>{copy.forgotPassword}</Link></> : <Link to={authPath('login')}>{copy.backToSignIn}</Link>}
      </nav>
    </form>}
  </CustomerAuthShell>
}
