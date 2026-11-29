import { useState } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { commonCopy } from '../copy'
import { DesignProvider } from './components'
import { AppShell } from './shells'
import { useModalFocus } from './useModalFocus'

function Shell() {
  return <MemoryRouter><DesignProvider><AppShell surface="platform" items={[{ to: '/platform', label: 'Platform' }]}
    account={{ name: 'Test Account', role: 'Admin' }} accountPath="/account" onSignOut={vi.fn()}>
    <button type="button">Outside</button>
  </AppShell></DesignProvider></MemoryRouter>
}

function ModalHarness() {
  const [open, setOpen] = useState(false)
  const [locked, setLocked] = useState(false)
  return <>
    <button onClick={() => setOpen(true)}>Open</button>
    <button>Outside</button>
    {open && <CustomModal close={locked ? undefined : () => setOpen(false)} lock={() => setLocked(!locked)} />}
  </>
}
function CustomModal({ close, lock }: { close?: () => void; lock: () => void }) {
  const ref = useModalFocus<HTMLDivElement>(close)
  return <div ref={ref} role="dialog" aria-label="Modal" tabIndex={-1}>
    <input aria-label="First" />
    <button onClick={lock}>Lock</button>
    <button onClick={close}>Last</button>
  </div>
}

describe('Navigation disclosure interaction', () => {
  it('closes account disclosure on Escape, outside pointer and focus departure', async () => {
    const user = userEvent.setup()
    render(<Shell />)
    const summary = screen.getByLabelText(commonCopy.shell.accountMenuAria('Test Account'))
    const details = summary.closest('details')!
    await user.click(summary)
    expect(details.open).toBe(true)
    await user.keyboard('{Escape}')
    expect(details.open).toBe(false)
    expect(summary).toHaveFocus()
    await user.click(summary)
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }))
    expect(details.open).toBe(false)
    await user.click(summary)
    screen.getByRole('button', { name: 'Outside' }).focus()
    expect(details.open).toBe(false)
  })
})

describe('Custom modal focus ownership', () => {
  it('traps Tab, restores focus and previous scroll overflow through repeated opens', async () => {
    const user = userEvent.setup()
    document.body.style.overflow = 'auto'
    render(<ModalHarness />)
    for (let attempt = 0; attempt < 2; attempt += 1) {
      await user.click(screen.getByRole('button', { name: 'Open' }))
      expect(screen.getByLabelText('First')).toHaveFocus()
      expect(document.body.style.overflow).toBe('hidden')
      await user.keyboard('{Shift>}{Tab}{/Shift}')
      expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus()
      await user.tab()
      expect(screen.getByLabelText('First')).toHaveFocus()
      screen.getByRole('button', { name: 'Outside' }).focus()
      expect(screen.getByLabelText('First')).toHaveFocus()
      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus()
      expect(document.body.style.overflow).toBe('auto')
    }
    document.body.style.overflow = ''
  })

  it('uses the latest dismiss callback while keeping a locked modal trapped', async () => {
    const user = userEvent.setup()
    render(<ModalHarness />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    await user.click(screen.getByRole('button', { name: 'Lock' }))
    await user.keyboard('{Escape}')
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Lock' }))
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})


function PersistentHarness() {
  const [open, setOpen] = useState(false)
  const ref = useModalFocus<HTMLDivElement>(() => setOpen(false), open)
  return <>
    <button onClick={() => setOpen(true)}>Open One</button>
    <button onClick={() => setOpen(true)}>Open Two</button>
    <aside inert>Already Inert</aside>
    {open && <div ref={ref} role="dialog" aria-label="Persistent" tabIndex={-1}><button>Inside</button></div>}
  </>
}

it('restores the current trigger per activation and restores background inert ownership', async () => {
  const user = userEvent.setup()
  render(<PersistentHarness />)
  for (const label of ['Open One', 'Open Two']) {
    const trigger = screen.getByRole('button', { name: label })
    await user.click(trigger)
    expect(screen.getByRole('button', { name: 'Inside' })).toHaveFocus()
    expect(trigger).toHaveAttribute('inert')
    await user.keyboard('{Escape}')
    expect(trigger).toHaveFocus()
    expect(trigger).not.toHaveAttribute('inert')
    expect(screen.getByText('Already Inert')).toHaveAttribute('inert')
  }
})

function NestedModal({ close }: { close: () => void }) {
  const ref = useModalFocus<HTMLDivElement>(close)
  return <div ref={ref} role="dialog" aria-label="Nested" tabIndex={-1}><button>Nested Action</button></div>
}
function ParentModal({ close }: { close: () => void }) {
  const [nested, setNested] = useState(false)
  const ref = useModalFocus<HTMLDivElement>(close)
  return <div ref={ref} role="dialog" aria-label="Parent" tabIndex={-1}>
    <button onClick={() => setNested(true)}>Open Nested</button>
    {nested && <NestedModal close={() => setNested(false)} />}
  </div>
}
function NestedHarness() {
  const [open, setOpen] = useState(false)
  return <><button onClick={() => setOpen(true)}>Open Parent</button>{open && <ParentModal close={() => setOpen(false)} />}</>
}

it('keeps Escape, focus and scroll ownership with the topmost custom modal', async () => {
  const user = userEvent.setup()
  render(<NestedHarness />)
  const parentTrigger = screen.getByRole('button', { name: 'Open Parent' })
  await user.click(parentTrigger)
  const nestedTrigger = screen.getByRole('button', { name: 'Open Nested' })
  await user.click(nestedTrigger)
  expect(screen.getByRole('button', { name: 'Nested Action' })).toHaveFocus()
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog', { name: 'Nested' })).not.toBeInTheDocument()
  expect(screen.getByRole('dialog', { name: 'Parent' })).toBeInTheDocument()
  expect(nestedTrigger).toHaveFocus()
  expect(document.body.style.overflow).toBe('hidden')
  await user.keyboard('{Escape}')
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(parentTrigger).toHaveFocus()
  expect(document.body.style.overflow).toBe('')
})

function AutofocusModal() {
  const ref = useModalFocus<HTMLDivElement>()
  return <><button>Background</button><div ref={ref} role="dialog" aria-label="Initial focus" tabIndex={-1}>
    <button>Close first</button>
    <input aria-label="Search first" autoFocus data-rp-autofocus />
  </div></>
}

it('keeps the explicit search entry target when restoring escaped focus', () => {
  render(<AutofocusModal />)
  expect(screen.getByLabelText('Search first')).toHaveFocus()
  // Native inert blocks background focus in browsers; a synthetic focusin also exercises the recovery target.
  fireEvent.focusIn(screen.getByText('Background'))
  expect(screen.getByLabelText('Search first')).toHaveFocus()
})

function WorkspaceShell() {
  return (
    <MemoryRouter initialEntries={['/workspace/harapan-pusat/overview']}>
      <DesignProvider>
        <AppShell
          surface="workspace"
          items={[
            { to: '/workspace/harapan-pusat/overview', label: 'Ringkasan', group: 'Utama' },
            { to: '/workspace/harapan-pusat/approvals', label: 'Persetujuan', group: 'Utama', badge: 3 },
            { to: '/workspace/harapan-pusat/settings/store', label: 'Pengaturan', group: 'Laporan & Kontrol' },
          ]}
          account={{ name: 'Ratna Sari', role: 'Admin Organisasi' }}
          accountPath="/workspace/harapan-pusat/account"
          organizationName="KSU Harapan"
          publication="Publik"
          notificationPreview={[
            { id: 'opname-019', title: 'Opname perlu hitung ulang', description: 'OPN-2026-019 · Stok telah berubah', targetPath: 'approvals/OPN-2026-019' },
            { id: 'shift-081', title: 'Shift kasir dibuka', description: 'Andi Wijaya · Shift #SHF-081' },
          ]}
          onSignOut={vi.fn()}
        >
          <p>Konten ringkasan</p>
        </AppShell>
      </DesignProvider>
    </MemoryRouter>
  )
}

describe('Workspace shell command palette and notification popover', () => {
  it('filters navigation, opens the highlighted result and restores trigger focus on close', async () => {
    const user = userEvent.setup()
    render(<WorkspaceShell />)
    const trigger = screen.getByRole('button', { name: /Cari menu, organisasi, gerai/ })
    await user.click(trigger)
    const dialog = screen.getByRole('dialog', { name: 'Menu ruang kerja' })
    expect(dialog).toBeInTheDocument()
    const input = screen.getByLabelText('Cari halaman')
    await user.type(input, 'Persetujuan')
    expect(within(dialog).getAllByRole('link', { name: 'Persetujuan' })).toHaveLength(1)
    await user.keyboard('{Escape}')
    await vi.waitFor(() => expect(screen.queryByRole('dialog', { name: 'Menu ruang kerja' })).not.toBeInTheDocument())
    await vi.waitFor(() => expect(trigger).toHaveFocus())
    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'Tutup pencarian' }))
    await vi.waitFor(() => expect(trigger).toHaveFocus())
  })

  it('navigates with ArrowDown and Enter without leaving the palette open', async () => {
    const user = userEvent.setup()
    render(<WorkspaceShell />)
    await user.click(screen.getByRole('button', { name: /Cari menu, organisasi, gerai/ }))
    screen.getByLabelText('Cari halaman').focus()
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}')
    await vi.waitFor(() => expect(screen.queryByRole('dialog', { name: 'Menu ruang kerja' })).not.toBeInTheDocument())
    expect(screen.getByText('Konten ringkasan')).toBeInTheDocument()
  })

  it('closes palette and notification layers when the viewport becomes mobile', async () => {
    const listeners: ((event: Partial<MediaQueryListEvent>) => void)[] = []
    const original = window.matchMedia
    vi.spyOn(window, 'matchMedia').mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: (event: Partial<MediaQueryListEvent>) => void) => listeners.push(listener),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }) as unknown as MediaQueryList)
    const user = userEvent.setup()
    render(<WorkspaceShell />)
    await user.click(screen.getByRole('button', { name: /Cari menu, organisasi, gerai/ }))
    expect(screen.getByRole('dialog', { name: 'Menu ruang kerja' })).toBeInTheDocument()
    act(() => listeners.forEach((listener) => listener({ matches: true })))
    await vi.waitFor(() => expect(screen.queryByRole('dialog', { name: 'Menu ruang kerja' })).not.toBeInTheDocument())
    window.matchMedia = original
  })

  it('tracks unread previews, marks them read and links notices to their store route', async () => {
    const user = userEvent.setup()
    render(<WorkspaceShell />)
    const bell = screen.getByRole('button', { name: 'Notifikasi operasional' })
    expect(bell).toHaveTextContent('2')
    await user.click(bell)
    expect(screen.getByRole('dialog', { name: 'Notifikasi Terbaru' })).toBeInTheDocument()
    const notice = screen.getByRole('link', { name: /Opname perlu hitung ulang/ })
    expect(notice).toHaveAttribute('href', '/workspace/harapan-pusat/approvals/OPN-2026-019')
    await user.click(screen.getByRole('button', { name: 'Tandai Dibaca' }))
    expect(bell).not.toHaveTextContent('2')
    await user.click(notice)
    await vi.waitFor(() => expect(screen.queryByRole('dialog', { name: 'Notifikasi Terbaru' })).not.toBeInTheDocument())
    await vi.waitFor(() => expect(bell).toHaveFocus())
  })
})
