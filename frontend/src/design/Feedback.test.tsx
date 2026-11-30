import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ErrorState, FormField, Toast } from './Feedback'
import { isValidEmail, isValidPhone, parseIntegerInRange } from './validation'

describe('validation helpers', () => {
  it('validates email addresses', () => {
    expect(isValidEmail('kasir@harapan.id')).toBe(true)
    expect(isValidEmail(' kasir@harapan.co.id ')).toBe(true)
    expect(isValidEmail('bukan-email')).toBe(false)
    expect(isValidEmail('kasir@localhost')).toBe(false)
    expect(isValidEmail('')).toBe(false)
  })

  it('validates phone numbers', () => {
    expect(isValidPhone('081234567890')).toBe(true)
    expect(isValidPhone('+62 812-3456-7890')).toBe(true)
    expect(isValidPhone('12345')).toBe(false)
    expect(isValidPhone('abc')).toBe(false)
  })

  it('parses integers with minimum bounds', () => {
    expect(parseIntegerInRange('1000', 1)).toBe(1000)
    expect(parseIntegerInRange('0', 0)).toBe(0)
    expect(parseIntegerInRange('0', 1)).toBeNull()
    expect(parseIntegerInRange('-5', 0)).toBeNull()
    expect(parseIntegerInRange('12.5', 0)).toBeNull()
    expect(parseIntegerInRange('abc', 0)).toBeNull()
  })
})

describe('FormField', () => {
  it('connects label, hint, and error via accessible attributes', () => {
    render(
      <FormField label="Email" hint="Gunakan email aktif" error="Format email belum valid" required>
        {(props) => <input {...props} />}
      </FormField>,
    )
    const input = screen.getByLabelText(/Email/)
    expect(input).toHaveAttribute('aria-invalid', 'true')
    const describedBy = input.getAttribute('aria-describedby')
    expect(describedBy).toBeTruthy()
    const errorEl = screen.getByRole('alert')
    expect(errorEl).toHaveTextContent('Format email belum valid')
    expect(describedBy).toContain(errorEl.id)
    expect(screen.getByText('Gunakan email aktif')).toBeInTheDocument()
  })

  it('omits aria-invalid when there is no error', () => {
    render(
      <FormField label="Nama lengkap">
        {(props) => <input {...props} />}
      </FormField>,
    )
    const input = screen.getByLabelText('Nama lengkap')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})

describe('Toast', () => {
  it('uses status role for success and supports dismissal', () => {
    const onDismiss = vi.fn()
    render(
      <Toast
        tone="success"
        message="Profil tersimpan"
        onDismiss={onDismiss}
        closeLabel="Tutup notifikasi"
        floating
      />,
    )
    const msg = screen.getByText('Profil tersimpan')
    expect(msg).toHaveAttribute('role', 'status')
    fireEvent.click(screen.getByRole('button', { name: 'Tutup notifikasi' }))
    expect(onDismiss).toHaveBeenCalledOnce()
  })

  it('uses alert role for error tone', () => {
    render(<Toast tone="error" message="Gagal menyimpan perubahan" />)
    expect(screen.getByText('Gagal menyimpan perubahan')).toHaveAttribute('role', 'alert')
  })
})

describe('ErrorState', () => {
  it('renders error panel and triggers retry handler', () => {
    const onRetry = vi.fn()
    render(
      <ErrorState
        title="Gagal memuat akun"
        description="Periksa koneksi lalu coba lagi."
        actionLabel="Coba lagi"
        onRetry={onRetry}
      />,
    )
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Gagal memuat akun' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })
})
