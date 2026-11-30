import { useId, useState, type FormEvent } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ApiError, type CustomerApi, type CustomerSession } from '../../application/contracts'
import { FormField, isValidEmail, isValidPhone, Toast } from '../../design'
import { Button } from '../ui'
import { customerAuthCopy as copy } from '../../copy/customerAuth'
import { commonCopy } from '../../copy/common'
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
  error,
  onChange,
  onBlur,
  onToggle,
}: Readonly<{
  label: string
  value: string
  visible: boolean
  minLength?: number
  autoComplete: string
  hint?: string
  error?: string
  onChange: (value: string) => void
  onBlur?: () => void
  onToggle: () => void
}>) {
  return (
    <FormField label={label} hint={hint} error={error}>
      {(fieldProps) => (
        <div className="rp-login-password">
          <input
            {...fieldProps}
            className="rp-field"
            required
            minLength={minLength}
            type={visible ? 'text' : 'password'}
            autoComplete={autoComplete}
            value={value}
            onBlur={onBlur}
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
      )}
    </FormField>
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
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(query.get('reset') === 'success' ? copy.resetSuccess : '')
  const [done, setDone] = useState(false)
  const formId = useId()
  const title = mode === 'register' ? copy.registerTitle : mode === 'recovery' ? copy.recoveryTitle : mode === 'reset' ? copy.resetTitle : copy.loginTitle
  const description = mode === 'register' ? copy.registerDescription : mode === 'recovery' ? copy.recoveryDescription : mode === 'reset' ? copy.resetDescription : copy.loginDescription
  const authPath = (path: string) => `/customer/${path}?next=${encodeURIComponent(next)}`

  const rawErrors = {
    name: mode === 'register' && !name.trim() ? copy.fieldRequired(copy.name) : '',
    phone: mode === 'register' ? (!phone.trim() ? copy.fieldRequired(copy.phone) : !isValidPhone(phone) ? copy.phoneInvalid : '') : '',
    email: mode !== 'reset' ? (!email.trim() ? copy.fieldRequired(copy.email) : !isValidEmail(email) ? copy.emailInvalid : '') : '',
    password: mode !== 'recovery' ? (!password ? copy.fieldRequired(copy.password) : mode !== 'login' && password.length < 8 ? copy.passwordTooShort : '') : '',
    confirmPassword: mode === 'register' || mode === 'reset' ? (!confirmPassword ? copy.fieldRequired(copy.confirmPassword) : confirmPassword !== password ? copy.passwordMismatch : '') : '',
  }
  const fieldError = (key: keyof typeof rawErrors) =>
    (touched[key] || submitted || (key === 'confirmPassword' && confirmPassword.length > 0)) ? rawErrors[key] || undefined : undefined
  const markTouched = (key: keyof typeof rawErrors) => setTouched(current => ({ ...current, [key]: true }))

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    setError('')
    setNotice('')
    const hasInvalid = Object.values(rawErrors).some(Boolean)
    if (hasInvalid) {
      queueMicrotask(() => {
        const form = document.getElementById(formId)
        form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      })
      return
    }
    try {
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
    </div> : <form id={formId} className="customer-auth-form customer-form" noValidate onSubmit={submit}>
      {error && <p role="alert" className="customer-auth-error">{error}</p>}
      {notice && <Toast tone={done || query.get('reset') === 'success' ? 'success' : 'info'} message={notice} onDismiss={() => setNotice('')} closeLabel={commonCopy.feedback.closeToast} />}
      {mode === 'register' && <div className="customer-auth-row">
        <FormField label={copy.name} error={fieldError('name')}>
          {(fieldProps) => <input {...fieldProps} required autoComplete="name" value={name} onBlur={() => markTouched('name')} onChange={e => setName(e.currentTarget.value)} />}
        </FormField>
        <FormField label={copy.phone} error={fieldError('phone')}>
          {(fieldProps) => <input {...fieldProps} required type="tel" autoComplete="tel" value={phone} onBlur={() => markTouched('phone')} onChange={e => setPhone(e.currentTarget.value)} />}
        </FormField>
      </div>}
      {mode !== 'reset' && (
        <FormField label={copy.email} error={fieldError('email')}>
          {(fieldProps) => <input {...fieldProps} required type="email" autoComplete="email" value={email} onBlur={() => markTouched('email')} onChange={e => setEmail(e.currentTarget.value)} />}
        </FormField>
      )}
      {mode !== 'recovery' && <>
        <PasswordField
          label={copy.password}
          value={password}
          visible={visible}
          minLength={mode === 'login' ? undefined : 8}
          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
          hint={mode !== 'login' ? copy.passwordHint : undefined}
          error={fieldError('password')}
          onBlur={() => markTouched('password')}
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
            error={fieldError('confirmPassword')}
            onBlur={() => markTouched('confirmPassword')}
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
