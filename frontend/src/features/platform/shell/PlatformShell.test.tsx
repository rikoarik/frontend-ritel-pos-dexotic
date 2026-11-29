import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation, useParams } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { platformMobileLinks } from '../../../app/navigation'
import { createMockApi } from '../../../application/mock'
import { commonCopy } from '../../../copy'
import { DesignProvider, type NavItem } from '../../../design'
import { PlatformShell } from './PlatformShell'

const testPlatformItems: readonly NavItem[] = [
  { to: '/platform', label: commonCopy.navLabels.overview, group: commonCopy.navGroups.main },
  { to: '/platform/analytics', label: commonCopy.navLabels.platformAnalytics, group: commonCopy.navGroups.main },
  { to: '/platform/organizations', label: commonCopy.navLabels.organizations, group: commonCopy.navGroups.orgAndUsers },
  { to: '/platform/stores', label: commonCopy.navLabels.stores, group: commonCopy.navGroups.orgAndUsers },
  { to: '/platform/users', label: commonCopy.navLabels.usersAndAccess, group: commonCopy.navGroups.orgAndUsers },
  { to: '/platform/support', label: commonCopy.navLabels.supportCenter, group: commonCopy.navGroups.featuresAiAndSupport },
]

function ShellHarness({ initialPath = '/platform', onSignOut = vi.fn() }: { initialPath?: string; onSignOut?: () => void }) {
  const api = createMockApi()
  const session = api.authenticate('bagus@platform.test', 'Ritel-Demo-2026')
  const data = api.platform(session)

  function ShellPage() {
    const params = useParams()
    const { pathname } = useLocation()
    const section = (params['*'] ?? '').replace(/\/+$/, '')
    return (
      <PlatformShell
        data={data}
        session={session}
        section={section}
        items={testPlatformItems}
        mobileItems={platformMobileLinks}
        onSignOut={onSignOut}
      >
        <div data-testid="shell-path">{pathname}</div>
        <h1>{commonCopy.navLabels.overview}</h1>
      </PlatformShell>
    )
  }

  return (
    <DesignProvider>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/platform" element={<ShellPage />} />
          <Route path="/platform/*" element={<ShellPage />} />
        </Routes>
      </MemoryRouter>
    </DesignProvider>
  )
}

describe('PlatformShell overlays and keyboard interactions', () => {
  it('supports org switcher, command palette (Ctrl+K & Arrow/Enter/Escape), notifications read state, and account signOut', async () => {
    const user = userEvent.setup()
    const onSignOut = vi.fn()
    render(<ShellHarness onSignOut={onSignOut} />)

    const railBtn = screen.getByRole('button', { name: 'Ciutkan atau perluas navigasi' })
    expect(railBtn).toHaveAttribute('aria-expanded', 'true')
    await user.click(railBtn)
    expect(railBtn).toHaveAttribute('aria-expanded', 'false')

    const switcherBtn = screen.getByRole('button', { name: 'Pengalih organisasi' })
    await user.click(switcherBtn)
    const orgLayer = screen.getByRole('dialog', { name: 'Cakupan Konsol Platform' })
    expect(within(orgLayer).getByText('Data transaksi & stok tiap organisasi tetap terisolasi')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Cakupan Konsol Platform' })).not.toBeInTheDocument()
    expect(switcherBtn).toHaveFocus()

    const searchBtn = screen.getByRole('button', { name: 'Pencarian Cepat Platform' })
    await user.click(searchBtn)
    const palette = screen.getByRole('dialog', { name: 'Pencarian Cepat Platform' })
    expect(within(palette).getByText('Konsol Platform Terisolasi')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog', { name: 'Pencarian Cepat Platform' })).not.toBeInTheDocument()
    expect(searchBtn).toHaveFocus()

    await user.keyboard('{Control>}k{/Control}')
    const paletteReopened = screen.getByRole('dialog', { name: 'Pencarian Cepat Platform' })
    const cmdInput = within(paletteReopened).getByRole('combobox')
    await user.type(cmdInput, 'Unit Sembako Barat')
    await user.keyboard('{Enter}')
    expect(screen.getByTestId('shell-path')).toHaveTextContent('/platform/stores/sembako-barat')

    const bellBtn = screen.getByRole('button', { name: /Notifikasi Platform \(3 belum dibaca\)/ })
    await user.click(bellBtn)
    const notifLayer = screen.getByRole('dialog', { name: /Notifikasi Platform/ })
    await user.click(within(notifLayer).getByRole('button', { name: 'Tandai Dibaca' }))
    await user.keyboard('{Escape}')
    expect(screen.getByRole('button', { name: 'Notifikasi Platform' })).toBeInTheDocument()

    const summary = screen.getAllByText('Bagus Prasetyo')[0].closest('summary')!
    await user.click(summary)
    await user.click(screen.getByRole('button', { name: /Keluar/ }))
    expect(onSignOut).toHaveBeenCalledTimes(1)
  })
})
