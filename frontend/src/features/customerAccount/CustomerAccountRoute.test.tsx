import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { DesignProvider } from '../../design'
import { createMockApi } from '../../application/mock'
import { demoPassword } from '../../application/fixtures/identity'
import { customerAccountCopy as copy } from '../../copy/customerAccount'
import { CustomerAccountRoute } from './CustomerAccountRoute'
import { CustomerAccountScreens } from './CustomerAccountScreens'

describe('customer owner account route', () => {
  function setup(path: string) {
    const api = createMockApi()
    const session = api.customerLogin('siti.aminah@wargamandiri.id', demoPassword).session
    const onSignOut = vi.fn()
    const onSessionExpired = vi.fn()
    const view = render(<DesignProvider><MemoryRouter initialEntries={[path]}><CustomerAccountRoute api={api} session={session} onSignOut={onSignOut} onSessionExpired={onSessionExpired} /></MemoryRouter></DesignProvider>)
    return { ...view, api, session, onSignOut, onSessionExpired }
  }
  it('uses absolute links without appending duplicate route segments', () => {
    setup('/customer/account')
    expect(screen.getByRole('link', { name: /Ubah Profil/ })).toHaveAttribute('href', '/customer/account/edit')
    expect(screen.getByText('Ibu Siti Aminah')).toBeInTheDocument()
    expect(screen.getByText(copy.account.active)).toBeInTheDocument()
  })
  it('keeps email read-only and saves only the supported profile fields', () => {
    const { api, session } = setup('/customer/account/edit')
    const email = screen.getByLabelText(copy.profile.email)
    expect(email).toHaveAttribute('readonly')
    fireEvent.change(screen.getByLabelText(copy.profile.name), { target: { value: 'Nama Baru' } })
    fireEvent.submit(screen.getByRole('button', { name: copy.profile.save }).closest('form')!)
    expect(api.customerProfile(session).name).toBe('Nama Baru')
    expect(api.customerProfile(session).email).toBe(session.email)
    expect(screen.getByText(copy.profile.saved)).toHaveAttribute('role', 'status')
  })
  it('does not expose an order merely from an arbitrary route ID', () => {
    setup('/customer/orders/ORD-2026-0194')
    expect(screen.getByRole('alert')).toHaveTextContent(copy.loadFailed)
    expect(screen.queryByText('Rp 142.000')).not.toBeInTheDocument()
    expect(screen.queryByText('KSU-ANG-0019')).not.toBeInTheDocument()
  })
  it('revokes API access before notifying the root to sign out', () => {
    const { api, session, onSignOut } = setup('/customer/account')
    fireEvent.click(screen.getByRole('button', { name: copy.account.signOut }))
    expect(onSignOut).toHaveBeenCalledOnce()
    expect(() => api.customerProfile(session)).toThrow()
  })
  it('supports store-specific account base paths', () => {
    render(<DesignProvider><MemoryRouter initialEntries={['/s/demo/account/history']}><CustomerAccountScreens section="account" basePath="/s/demo" profile={{ name: 'Pelanggan', email: 'pelanggan@example.test', phone: '08000' }} /></MemoryRouter></DesignProvider>)
    expect(screen.getByRole('link', { name: /Ubah Profil/ })).toHaveAttribute('href', '/s/demo/account/edit')
  })
})
