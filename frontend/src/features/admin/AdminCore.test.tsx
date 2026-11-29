import { cleanup, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { createMockApi } from '../../application/mock'
import type { AdminData, StoreScope } from '../../application/contracts'
import { DesignProvider } from '../../design'
import { Dashboard } from './Dashboard'
import { Organization } from './Organization'
import { StoreProfile } from './StoreProfile'
import { ActivityHistory } from './ActivityHistory'

const api = createMockApi()
const session = api.authenticate('ratna@harapan.test', 'Ritel-Demo-2026')
const central: StoreScope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }
const west: StoreScope = { organizationId: 'ksu-harapan', storeId: 'sembako-barat' }
const show = (node: React.ReactNode) => render(<DesignProvider><MemoryRouter>{node}</MemoryRouter></DesignProvider>)

afterEach(cleanup)

describe('Admin core', () => {
  it('keeps paid revenue distinct from unpaid orders and shows stale opname as held, never approved', () => {
    show(<Dashboard data={api.admin(session, central)} onInvite={() => {}} />)
    expect(screen.getAllByText('Rp 4.825.000').length).toBeGreaterThan(0)
    expect(screen.getByText(/9 pesanan belum dibayar \(Rp 542\.000\)/)).toBeInTheDocument()
    const opname = screen.getByRole('row', { name: /OPN-2026-019/ })
    expect(within(opname).getByText('Tertahan')).toBeInTheDocument()
    expect(within(opname).getByRole('link', { name: 'Tinjau' })).toHaveAttribute('href', '/workspace/harapan-pusat/approvals/OPN-2026-019')
    expect(screen.getByText('3 prioritas')).toBeInTheDocument()
    expect(screen.queryByText('Disetujui')).not.toBeInTheDocument()
  })

  it('does not leak central KPIs or alerts into a different authorized store', () => {
    show(<Dashboard data={api.admin(session, west)} onInvite={() => {}} />)
    expect(screen.getByText('0 Pengajuan')).toBeInTheDocument()
    expect(screen.queryByText('OPN-2026-019')).not.toBeInTheDocument()
    expect(screen.queryByText('Rp 4.825.000')).not.toBeInTheDocument()
  })

  it('keeps the store publication command held and distinguishes public and draft state', () => {
    const current = show(<StoreProfile data={api.admin(session, central)} />)
    expect(screen.getByRole('switch', { name: 'Publikasi etalase' })).toBeDisabled()
    expect(screen.getByRole('switch', { name: 'Publikasi etalase' })).toBeChecked()
    expect(screen.getByRole('button', { name: 'Simpan Perubahan' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText(/Pelanggan dapat melihat produk tersedia/)).toBeInTheDocument()
    current.unmount()
    show(<StoreProfile data={api.admin(session, west)} />)
    expect(screen.getByRole('switch', { name: 'Publikasi etalase' })).not.toBeChecked()
    expect(screen.getByText(/Non-publik memblokir pesanan baru/)).toBeInTheDocument()
    expect(screen.getByText('/s/sembako-barat')).toBeInTheDocument()
  })

  it('links only authorized organization stores and filters mismatched stores defensively', () => {
    const data = api.admin(session, central)
    const foreign = { ...data.organization.stores[0], id: 'foreign', organizationId: 'other', name: 'Foreign', slug: 'foreign' }
    show(<Organization data={{ ...data, organization: { ...data.organization, stores: [...data.organization.stores, foreign] } } as AdminData} />)
    expect(screen.getByRole('link', { name: 'Pindah & Kelola' })).toHaveAttribute('href', '/workspace/sembako-barat/settings/store')
    expect(screen.getByText('4 staf aktif + 1 undangan')).toBeInTheDocument()
    expect(screen.getByText('1 staf aktif')).toBeInTheDocument()
    expect(screen.getAllByRole('columnheader')).toHaveLength(5)
    expect(screen.queryByText('Foreign')).not.toBeInTheDocument()
  })

  it('renders all scoped activity when no search is entered and does not display another store', () => {
    show(<ActivityHistory data={api.admin(session, central)} />)
    expect(screen.getByText('Menampilkan 3 dari 3 aktivitas')).toBeInTheDocument()
    expect(screen.getAllByRole('row')).toHaveLength(4)
  })
})
