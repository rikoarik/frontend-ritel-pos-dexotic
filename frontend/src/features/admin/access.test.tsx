import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { afterEach, beforeAll, describe, expect, it } from 'vitest'
import { createMockApi } from '../../application/mock'
import type { CandidateApi, Session, StoreScope } from '../../application/contracts'
import { DesignProvider } from '../../design'
import { AdminScreens } from '../AdminScreens'

const primary: StoreScope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }
const draft: StoreScope = { organizationId: 'ksu-harapan', storeId: 'sembako-barat' }

beforeAll(() => {
  if (!HTMLDialogElement.prototype.showModal) HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); this.querySelector<HTMLElement>('button, input')?.focus() }
  if (!HTMLDialogElement.prototype.close) HTMLDialogElement.prototype.close = function () { this.removeAttribute('open') }
})
afterEach(cleanup)

function Routed({ api, session, scope }: { api: CandidateApi; session: Session; scope: StoreScope }) {
  const { '*': section = '' } = useParams()
  return <AdminScreens section={section} api={api} session={session} scope={scope} />
}
function mount(section: string, scope: StoreScope = primary, email = 'ratna@harapan.test') {
  const api = createMockApi()
  const session = api.authenticate(email, 'Ritel-Demo-2026')
  return render(<DesignProvider><MemoryRouter initialEntries={[`/workspace/${scope.storeId}/${section}`]}><Routes><Route path="/workspace/:storeId/*" element={<Routed api={api} session={session} scope={scope} />} /></Routes></MemoryRouter></DesignProvider>)
}

describe('Admin access parity and guards', () => {
  it('shows counted staff states, active-shift guard and disabled revocation', async () => {
    const user = userEvent.setup()
    mount('settings/team')
    expect(screen.getByRole('button', { name: 'Aktif (4)' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Undangan Tertunda (1)' })).toBeInTheDocument()
    expect(screen.getByRole('row', { name: /Andi Wijaya/ })).toHaveTextContent('Shift #SHF-081')
    await user.click(within(screen.getByRole('row', { name: /Andi Wijaya/ })).getByRole('link', { name: 'Atur Akses' }))
    const dialog = screen.getByRole('dialog', { name: 'Andi Wijaya' })
    expect(dialog).toHaveTextContent('Shift #SHF-081')
    expect(within(dialog).getByRole('button', { name: 'Nonaktifkan' })).toHaveAttribute('aria-disabled', 'true')
    expect(within(dialog).getByRole('button', { name: 'Simpan Perubahan' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('keeps invite submission unavailable while role preview and store assignment respond', async () => {
    const user = userEvent.setup()
    mount('settings/team')
    await user.click(screen.getByRole('button', { name: 'Undang Staf' }))
    const dialog = screen.getByRole('dialog', { name: 'Undang Staf Baru' })
    expect(within(dialog).getByText('Ringkasan Kewenangan Peran: Kasir')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('combobox', { name: 'Peran operasional' }))
    await user.click(within(dialog).getByRole('option', { name: 'Petugas CRM' }))
    expect(within(dialog).getByText('Ajukan Verifikasi')).toBeInTheDocument()
    expect(within(dialog).getByRole('button', { name: 'Kirim Undangan' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('keeps stale opname and held return non-postable and isolates another store', () => {
    const opname = mount('approvals/OPN-2026-019')
    expect(screen.getByText('Perlu hitung ulang sebelum stok diperbarui')).toBeInTheDocument()
    expect(within(screen.getByRole('row', { name: /Direservasi Pesanan Aktif/ })).getAllByText('3 sak')).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Tinjau Konflik Stok' })).toHaveAttribute('aria-disabled', 'true')
    opname.unmount()
    const held = mount('approvals/RET-2026-004')
    expect(screen.getAllByText('Belum Diposting', { selector: 'td' })).toHaveLength(2)
    expect(screen.getByRole('button', { name: 'Setujui Pengajuan' })).toHaveAttribute('aria-disabled', 'true')
    held.unmount()
    mount('approvals', draft)
    expect(screen.queryByText('OPN-2026-019')).not.toBeInTheDocument()
    expect(screen.queryByText('RET-2026-004')).not.toBeInTheDocument()
  })

  it('denies cross-tenant access without disclosing staff or approval data', () => {
    mount('settings/team', primary, 'hendra@tani.test')
    expect(screen.getByRole('heading', { name: 'Akses Tidak Tersedia' })).toBeInTheDocument()
    expect(screen.queryByText('Andi Wijaya')).not.toBeInTheDocument()
  })
})
