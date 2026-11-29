import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { createMockApi } from '../../application/mock'
import { DesignProvider } from '../../design'
import { CrmScreens } from '../CrmScreens'
import { SupportChatsTab } from './CustomerRelationsTabs'

const scope = { organizationId: 'ksu-harapan', storeId: 'harapan-pusat' }

function setupCrm(section: string) {
  const api = createMockApi()
  const session = api.authenticate('dewi@harapan.test', 'Ritel-Demo-2026')
  const view = render(
    <DesignProvider>
      <MemoryRouter>
        <CrmScreens section={section} api={api} session={session} scope={scope} />
      </MemoryRouter>
    </DesignProvider>,
  )
  return { api, session, ...view }
}

describe('CRM Customer Relations & Interaction parity', () => {
  it('renders order summaries, status tabs, and colored timeline dots in PurchaseHistoryTab', async () => {
    const user = userEvent.setup()
    setupCrm('customers/ahmad-fauzi')

    expect(screen.getByText('Beras 5 kg + Minyak 2 L')).toBeInTheDocument()
    expect(screen.getByText('Gula Pasir 2 kg + Telur 1 kg')).toBeInTheDocument()

    const timeline = screen.getByText('Timeline Aktivitas Pelanggan').closest('section')!
    expect(timeline.querySelector('.crm-timeline-dot--warning')).not.toBeNull()
    expect(timeline.querySelector('.crm-timeline-dot--success')).not.toBeNull()

    const filterGroup = screen.getByRole('group', { name: 'Filter status bayar transaksi' })
    await user.click(within(filterGroup).getByRole('button', { name: 'Lunas' }))
    expect(within(screen.getByRole('table')).queryByText('ORD-2026-0211')).not.toBeInTheDocument()
    expect(within(screen.getByRole('table')).getByText('ORD-2026-0194')).toBeInTheDocument()
  })

  it('orders activity chronologically across purchases and complaint follow-ups without changing payment status', () => {
    setupCrm('customers/sri-wahyuni')
    const timeline = screen.getByText('Timeline Aktivitas Pelanggan').closest('section')!
    const entries = within(timeline).getAllByRole('listitem')
    expect(entries.map((entry) => entry.querySelector('strong')?.textContent)).toEqual(['KLH-2026-042', 'TRX-081-029'])
    expect(within(screen.getByRole('table')).getByText('Lunas')).toBeInTheDocument()
  })

  it('frames split chat sessions, redacts SES-881, and opens chat bubbles on selection', async () => {
    const user = userEvent.setup()
    setupCrm('customers/sri-wahyuni')

    await user.click(screen.getByRole('button', { name: 'Percakapan Bantuan' }))
    expect(screen.getByText('Batasan Privasi Percakapan Pelanggan')).toBeInTheDocument()
    expect(screen.getByText('Sesi Percakapan Tersambung (2)')).toBeInTheDocument()
    expect(screen.getByText('Pilih sesi yang terhubung ke keluhan untuk melihat transkrip read-only.')).toBeInTheDocument()

    const ses881Row = screen.getByText('SES-881').closest('tr')!
    expect(within(ses881Row).getByText('Disamarkan')).toBeInTheDocument()
    expect(within(ses881Row).queryByRole('button', { name: 'Baca Transkrip' })).not.toBeInTheDocument()

    const ses904Row = screen.getByText('SES-904').closest('tr')!
    await user.click(within(ses904Row).getByRole('button', { name: 'Baca Transkrip' }))
    expect(ses904Row.querySelector('[data-active="true"]')).not.toBeNull()
    const transcriptHeading = screen.getByRole('heading', { name: 'Transkrip Sesi SES-904' })
    const transcriptPanel = transcriptHeading.closest('section')!
    expect(within(transcriptPanel).getByText('Pelanggan')).toBeInTheDocument()
    expect(within(transcriptPanel).getByText('Asisten AI')).toBeInTheDocument()
    expect(within(transcriptPanel).getByRole('link', { name: 'Buka Keluhan' })).toHaveAttribute(
      'href',
      '/workspace/harapan-pusat/complaints/KLH-2026-042',
    )

    await user.click(screen.getByRole('button', { name: 'Tutup' }))
    expect(screen.queryByRole('heading', { name: 'Transkrip Sesi SES-904' })).not.toBeInTheDocument()
    expect(screen.getByText('Pilih sesi yang terhubung ke keluhan untuk melihat transkrip read-only.')).toBeInTheDocument()
  })

  it('masks linked-session excerpts without transcript permission', () => {
    render(<DesignProvider><MemoryRouter><SupportChatsTab scopeId={scope.storeId} sessions={[{
      id: 'SES-PRIVATE', customerId: 'sri-wahyuni', complaintId: 'KLH-2026-042', excerpt: 'Sensitive draft',
    }]} /></MemoryRouter></DesignProvider>)
    const row = screen.getByText('SES-PRIVATE').closest('tr')!
    expect(within(row).getByText('Disamarkan')).toBeInTheDocument()
    expect(within(row).queryByText('Sensitive draft')).not.toBeInTheDocument()
    expect(within(row).queryByRole('link')).not.toBeInTheDocument()
    expect(within(row).queryByRole('button')).not.toBeInTheDocument()
  })

  it('shows disabled new complaint button and isolation notice on Complaints directory', () => {
    setupCrm('complaints')

    expect(screen.getByRole('button', { name: 'Catat Keluhan Baru' })).toHaveAttribute('aria-disabled', 'true')
    expect(screen.getByText('Isolasi Catatan Internal & Mutasi Operasional')).toBeInTheDocument()
    expect(screen.getByText('Menampilkan 1 dari 1 keluhan')).toBeInTheDocument()
  })

  it('supports mobile follow-up bottom sheet Escape focus restore and follow-up submission', async () => {
    const user = userEvent.setup()
    const original = window.matchMedia
    window.matchMedia = vi.fn().mockReturnValue({ matches: true, addEventListener: () => {}, removeEventListener: () => {} })
    try {
      setupCrm('complaints/KLH-2026-042')

      const customerLink = screen.getByRole('link', { name: 'Lihat Pelanggan' })
      expect(customerLink).toHaveAttribute('href', '/workspace/harapan-pusat/customers/sri-wahyuni')
      expect(screen.getByRole('button', { name: 'Tandai Selesai' })).toHaveAttribute('aria-disabled', 'true')

      const trigger = screen.getByRole('button', { name: 'Catat Tindak Lanjut' })
      await user.click(trigger)

      const sheet = screen.getByRole('dialog', { name: 'Catat Tindak Lanjut · KLH-2026-042' })
      expect(sheet).toBeInTheDocument()

      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(trigger).toHaveFocus()

      await user.click(trigger)
      await user.type(screen.getByLabelText('Catatan Internal', { exact: true }), 'Sudah disiapkan di loket serah terima.')
      await user.click(screen.getByRole('button', { name: 'Simpan Tindak Lanjut' }))

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      const appended = screen.getByText('Sudah disiapkan di loket serah terima.').closest('li')
      expect(appended).toHaveClass('crm-note-card--internal')
      expect(appended).toHaveTextContent('Catatan Internal · Tersembunyi')
      expect(screen.getByText('Tindak lanjut tersimpan.')).toHaveAttribute('role', 'status')
    } finally {
      window.matchMedia = original
    }
  })

  it('releases mobile modal ownership when viewport changes to desktop', async () => {
    const user = userEvent.setup()
    const listeners = new Set<() => void>()
    let mobile = true
    const original = window.matchMedia
    window.matchMedia = vi.fn().mockImplementation(() => ({
      get matches() { return mobile },
      addEventListener: (_event: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_event: string, listener: () => void) => listeners.delete(listener),
    }))
    try {
      setupCrm('complaints/KLH-2026-042')
      await user.click(screen.getByRole('button', { name: 'Catat Tindak Lanjut' }))
      expect(screen.getByRole('dialog')).toBeInTheDocument()
      mobile = false
      act(() => { listeners.forEach((listener) => listener()) })
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(document.body.style.overflow).not.toBe('hidden')
      expect(screen.getByLabelText('Catatan Internal', { exact: true })).toBeVisible()
    } finally {
      window.matchMedia = original
    }
  })
})
