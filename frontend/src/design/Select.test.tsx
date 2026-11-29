import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Select } from './Select'

const options = [
  { value: 'all', label: 'Semua' },
  { value: 'kasir', label: 'Kasir' },
  { value: 'crm', label: 'Petugas CRM' },
  { value: 'locked', label: 'Terkunci', disabled: true },
]

describe('Custom Select component', () => {
  it('opens on click, selects an option, and closes menu cleanly', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Select aria-label="Pilih peran" options={options} value="all" onChange={onChange} />)

    const trigger = screen.getByRole('combobox', { name: 'Pilih peran' })
    expect(trigger).toHaveTextContent('Semua')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const listbox = screen.getByRole('listbox')
    expect(listbox).toBeInTheDocument()

    await user.click(screen.getByRole('option', { name: 'Kasir' }))
    expect(onChange).toHaveBeenCalledWith('kasir')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('supports keyboard ArrowDown/Enter navigation, skips disabled options, and stops Escape propagation', async () => {
    const user = userEvent.setup()
    const parentEscape = vi.fn()
    function Harness() {
      const [val, setVal] = useState('all')
      return (
        <div onKeyDown={(event) => { if (event.key === 'Escape') parentEscape() }}>
          <Select aria-label="Pilih peran" options={options} value={val} onChange={setVal} />
        </div>
      )
    }

    render(<Harness />)
    const trigger = screen.getByRole('combobox', { name: 'Pilih peran' })
    trigger.focus()

    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    expect(parentEscape).not.toHaveBeenCalled()
    expect(trigger).toHaveFocus()

    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}{Enter}')
    expect(trigger).toHaveTextContent('Petugas CRM')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('ignores disabled options and blocks opening when disabled', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const { rerender } = render(<Select aria-label="Pilih peran" options={options} value="all" onChange={onChange} />)

    await user.click(screen.getByRole('combobox', { name: 'Pilih peran' }))
    await user.click(screen.getByRole('option', { name: 'Terkunci' }))
    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    rerender(<Select aria-label="Pilih peran" options={options} value="all" disabled onChange={onChange} />)
    expect(screen.getByRole('combobox', { name: 'Pilih peran' })).toBeDisabled()
  })

  it('supports uncontrolled defaultValue with hidden form input and outside pointer dismissal', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <div>
        <button type="button">Outside</button>
        <Select aria-label="Pilih peran" name="role" defaultValue="kasir" options={options} />
      </div>,
    )

    const trigger = screen.getByRole('combobox', { name: 'Pilih peran' })
    expect(trigger).toHaveTextContent('Kasir')
    expect((container.querySelector('input[type="hidden"][name="role"]') as HTMLInputElement).value).toBe('kasir')

    await user.click(trigger)
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Outside' }))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('closes cleanly without re-opening when wrapped inside a <label>', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(
      <label>
        Pilih peran
        <Select options={options} value="all" onChange={onChange} />
      </label>,
    )

    const trigger = screen.getByRole('combobox', { name: /Pilih peran/ })
    await user.click(trigger)
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.click(screen.getByRole('option', { name: 'Kasir' }))
    expect(onChange).toHaveBeenCalledWith('kasir')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
