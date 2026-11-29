import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export type SelectOption = Readonly<{
  value: string
  label: string
  disabled?: boolean
}>

export type SelectProps = Readonly<{
  options: readonly SelectOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  placeholder?: string
  disabled?: boolean
  required?: boolean
  name?: string
  id?: string
  className?: string
  'aria-label'?: string
  'aria-labelledby'?: string
  'aria-invalid'?: boolean
}>

function nextEnabledIndex(options: readonly SelectOption[], start: number, step: 1 | -1) {
  if (!options.length) return -1
  for (let offset = 0; offset < options.length; offset++) {
    const index = (start + step * offset + options.length) % options.length
    if (!options[index]?.disabled) return index
  }
  return -1
}

export function Select({
  options,
  value,
  defaultValue,
  onChange,
  placeholder,
  disabled = false,
  required,
  name,
  id,
  className,
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  'aria-invalid': ariaInvalid,
}: SelectProps) {
  const generatedId = useId()
  const triggerId = id ?? generatedId
  const listboxId = `${generatedId}-listbox`
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const [internalValue, setInternalValue] = useState(() => {
    if (defaultValue !== undefined) return defaultValue
    if (placeholder !== undefined) return ''
    return options[0]?.value ?? ''
  })
  const currentValue = value !== undefined ? value : internalValue

  const selectedIndex = options.findIndex((option) => option.value === currentValue)
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : undefined
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(() =>
    selectedIndex >= 0 && !options[selectedIndex]?.disabled
      ? selectedIndex
      : nextEnabledIndex(options, 0, 1),
  )

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open])

  function openMenu(initialIndex?: number) {
    if (disabled) return
    const fallbackIndex =
      selectedIndex >= 0 && !options[selectedIndex]?.disabled
        ? selectedIndex
        : nextEnabledIndex(options, 0, 1)
    setActiveIndex(initialIndex ?? fallbackIndex)
    setOpen(true)
  }

  function commitIndex(index: number) {
    const option = options[index]
    if (!option || option.disabled) return
    if (value === undefined) setInternalValue(option.value)
    onChange?.(option.value)
    setOpen(false)
    triggerRef.current?.focus()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
    if (event.key === 'Escape') {
      if (!open) return
      event.preventDefault()
      event.stopPropagation()
      setOpen(false)
      triggerRef.current?.focus()
      return
    }
    if (event.key === 'Tab') {
      if (open) setOpen(false)
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (!open) {
        openMenu(
          selectedIndex >= 0 && !options[selectedIndex]?.disabled
            ? selectedIndex
            : nextEnabledIndex(options, 0, 1),
        )
      } else {
        setActiveIndex((prev) => nextEnabledIndex(options, prev + 1, 1))
      }
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        openMenu(
          selectedIndex >= 0 && !options[selectedIndex]?.disabled
            ? selectedIndex
            : nextEnabledIndex(options, options.length - 1, -1),
        )
      } else {
        setActiveIndex((prev) => nextEnabledIndex(options, prev - 1, -1))
      }
      return
    }
    if (event.key === 'Home' && open) {
      event.preventDefault()
      setActiveIndex(nextEnabledIndex(options, 0, 1))
      return
    }
    if (event.key === 'End' && open) {
      event.preventDefault()
      setActiveIndex(nextEnabledIndex(options, options.length - 1, -1))
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!open) openMenu()
      else if (activeIndex >= 0) commitIndex(activeIndex)
    }
  }

  const displayLabel = selectedOption ? selectedOption.label : placeholder ?? options[0]?.label ?? ''
  const isPlaceholder = !selectedOption && placeholder !== undefined
  const activeOptionId = open && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined

  return (
    <div
      ref={rootRef}
      className={['rp-select', className].filter(Boolean).join(' ')}
      data-open={open ? 'true' : undefined}
      onKeyDown={handleKeyDown}
    >
      {name && <input type="hidden" name={name} value={currentValue} />}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={activeOptionId}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-invalid={ariaInvalid || undefined}
        aria-required={required || undefined}
        disabled={disabled}
        className="rp-select-trigger"
        onClick={() => (open ? setOpen(false) : openMenu())}
      >
        <span className="rp-select-value" data-placeholder={isPlaceholder ? 'true' : undefined}>
          {displayLabel}
        </span>
        <ChevronDown className="rp-select-chevron" size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
      {open && (
        <ul
          id={listboxId}
          role="listbox"
          className="rp-select-menu"
          aria-label={ariaLabel}
          onClick={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
        >
          {options.map((option, index) => {
            const isSelected = option.value === currentValue
            const isActive = index === activeIndex
            return (
              <li
                key={option.value}
                id={`${listboxId}-opt-${index}`}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                data-active={isActive ? 'true' : undefined}
                className="rp-select-option"
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => {
                  if (!option.disabled) setActiveIndex(index)
                }}
                onClick={(event) => {
                  event.preventDefault()
                  event.stopPropagation()
                  commitIndex(index)
                }}
              >
                <span className="rp-select-option-label">{option.label}</span>
                {isSelected && <Check className="rp-select-check" size={15} strokeWidth={1.75} aria-hidden="true" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
