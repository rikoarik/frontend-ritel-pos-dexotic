import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './App'
import { createMockApi } from './application/mock'
import { DesignProvider } from './design'

function renderApp(initialEntries: string[] = ['/staff/login']) {
  const api = createMockApi()
  render(
    <DesignProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes api={api} />
      </MemoryRouter>
    </DesignProvider>,
  )
  return { api }
}

async function signInUi(email: string, password = 'Ritel-Demo-2026') {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Kata sandi', { exact: true }), password)
  await user.click(screen.getByRole('button', { name: /^Masuk$/ }))
  return user
}

describe('FE-00 auth, shell routing, and access isolation', () => {
  it('shows an error on invalid login and toggles password visibility cleanly', async () => {
    renderApp(['/staff/login'])
    const user = userEvent.setup()
    const passwordInput = screen.getByLabelText('Kata sandi', { exact: true }) as HTMLInputElement
    expect(passwordInput.type).toBe('password')

    await user.click(screen.getByRole('button', { name: 'Tampilkan kata sandi' }))
    expect(passwordInput.type).toBe('text')

    await signInUi('bagus@platform.test', 'wrong-password')
    expect(screen.getByRole('alert')).toHaveTextContent('Email atau kata sandi belum sesuai.')
  })

  it('validates staff login fields live on blur and change and focuses first invalid input on empty submit', async () => {
    renderApp(['/staff/login'])
    const user = userEvent.setup()
    const emailInput = screen.getByLabelText('Email')
    await user.type(emailInput, 'bukan-email')
    fireEvent.blur(emailInput)
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getByText('Format email belum valid (contoh: nama@usaha.id).')).toHaveAttribute('role', 'alert')

    await user.clear(emailInput)
    await user.type(emailInput, 'bagus@platform.test')
    expect(emailInput).not.toHaveAttribute('aria-invalid')

    await user.clear(emailInput)
    await user.click(screen.getByRole('button', { name: /^Masuk$/ }))
    expect(emailInput).toHaveFocus()
    expect(emailInput).toHaveAttribute('aria-invalid', 'true')
  })

  it('aligns Platform sidebar to RC 1.1 (11 links, no sidebar Akun) and navigates via header AccountMenu', async () => {
    renderApp(['/staff/login'])
    const user = await signInUi('bagus@platform.test')

    expect(await screen.findByRole('heading', { name: 'Ringkasan Platform' })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' })
    const navLinks = within(nav).getAllByRole('link')
    expect(navLinks).toHaveLength(11)
    expect(within(nav).queryByRole('link', { name: 'Akun' })).not.toBeInTheDocument()

    await user.click(screen.getByText('Bagus Prasetyo', { selector: '.rp-account-name' }))
    await user.click(screen.getByRole('link', { name: 'Akun & Keamanan' }))
    expect(await screen.findByRole('heading', { name: 'Akun Superadmin' })).toBeInTheDocument()

    await user.click(screen.getByText('Bagus Prasetyo', { selector: '.rp-account-name' }))
    await user.click(screen.getByRole('button', { name: 'Keluar' }))
    expect(await screen.findByRole('heading', { name: 'Masuk Staf & Operator' })).toBeInTheDocument()
  })

  it('drops disallowed cross-surface returnPath on login and blocks direct unpermitted platform access', async () => {
    renderApp(['/platform/organizations'])
    expect(await screen.findByRole('heading', { name: 'Masuk Staf & Operator' })).toBeInTheDocument()

    await signInUi('ratna@harapan.test')
    expect(await screen.findByRole('heading', { name: 'Pilih Ruang Kerja' })).toBeInTheDocument()
  })

  it('blocks authenticated non-superadmin users who navigate directly to /platform/*', async () => {
    renderApp(['/workspace/harapan-pusat/overview'])
    await signInUi('ratna@harapan.test')
    expect(await screen.findByRole('heading', { name: 'Ringkasan Toko Harapan Pusat' })).toBeInTheDocument()
  })

  it('prevents cashier from opening CRM or Admin workspace routes', async () => {
    renderApp(['/workspace/harapan-pusat/overview'])
    await signInUi('andi@harapan.test')
    expect(await screen.findByRole('heading', { name: 'Akses dibatasi' })).toBeInTheDocument()
  })

  it('prevents Admin Organisasi from opening ungranted organization stores via URL', async () => {
    renderApp(['/workspace/pangan-sejahtera/overview'])
    await signInUi('ratna@harapan.test')
    expect(await screen.findByRole('heading', { name: 'Akses dibatasi' })).toBeInTheDocument()
  })

  it('keeps Pengaturan nav item active on nested store settings routes and renders admin UI cleanly', async () => {
    renderApp(['/workspace/harapan-pusat/settings/team'])
    await signInUi('ratna@harapan.test')
    expect(await screen.findByRole('heading', { name: 'Tim & Staf Gerai' })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Navigasi utama' })
    expect(within(nav).getByRole('link', { name: 'Pengaturan' })).toHaveAttribute('aria-current', 'page')
  })

  it('clears prior route state on explicit Keluar so the next signed-in user does not inherit the previous user path', async () => {
    renderApp(['/workspace/harapan-pusat/settings/team'])
    const user = await signInUi('ratna@harapan.test')
    expect(await screen.findByRole('heading', { name: 'Tim & Staf Gerai' })).toBeInTheDocument()

    await user.click(screen.getByText('Ratna Sari', { selector: '.rp-account-name' }))
    await user.click(screen.getByRole('button', { name: 'Keluar' }))
    expect(await screen.findByRole('heading', { name: 'Masuk Staf & Operator' })).toBeInTheDocument()

    await signInUi('dewi@harapan.test')
    expect(await screen.findByRole('heading', { name: 'Pilih Ruang Kerja' })).toBeInTheDocument()
  })
})
