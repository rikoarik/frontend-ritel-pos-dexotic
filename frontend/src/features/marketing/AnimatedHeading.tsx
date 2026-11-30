export type SplitMode = 'chars' | 'words' | 'lines'
type MotionEngine = 'split' | 'blur' | 'scroll'

export function splitUnitsForTest(text: string, mode: 'chars' | 'words') {
  if (mode === 'chars') return Array.from(text)
  const parts = text.split(/(\s+)/)
  return parts.filter((part, index) => index % 2 === 0 || part === ' ')
}

function lineUnits(text: string): { key: string; value: string }[] {
  const words = text.split(/(\s+)/).filter(Boolean)
  return words.map((value, index) => ({ key: `word-${index}`, value }))
}

function charUnits(text: string): { key: string; value: string }[] {
  return Array.from(text).map((value, index) => ({ key: `char-${index}`, value }))
}

export function renderSplitUnits(text: string, mode: 'chars' | 'words', ariaHidden = true) {
  const units = mode === 'chars' ? charUnits(text) : lineUnits(text)
  return units.map(({ key, value }) => (
    <span
      className="mkt-motion-unit"
      data-motion-unit={key}
      data-motion-blank={/^\s+$/.test(value) ? 'true' : undefined}
      aria-hidden={ariaHidden ? 'true' : undefined}
      key={key}
    >
      {value}
    </span>
  ))
}

export function AnimatedHeading({
  text,
  className,
  tag = 'h1',
  mode = 'chars',
}: Readonly<{
  text: string
  className?: string
  tag?: 'h1' | 'h2' | 'p'
  mode?: SplitMode
  engine?: MotionEngine
}>) {
  if (tag === 'h1') {
    return (
      <h1 className={className} data-motion-split="chars" data-motion-trigger="">
        <span className="mkt-sr-only">{text}</span>
        {text.split('\n').map((line, lineIndex) => (
          <span className="mkt-split-line" data-motion-line={lineIndex} key={`line-${lineIndex}`}>
            {line.split(/(\s+)/).filter(Boolean).map((word, wordIndex) => (
              <span
                className="mkt-split-word"
                data-motion-word={`${lineIndex}-${wordIndex}`}
                data-motion-blank={/^\s+$/.test(word) ? 'true' : undefined}
                key={`word-${lineIndex}-${wordIndex}`}
              >
                {Array.from(word).map((char, charIndex) => (
                  <span
                    className="mkt-motion-unit"
                    data-motion-unit={`char-${lineIndex}-${wordIndex}-${charIndex}`}
                    data-motion-blank={char === ' ' ? 'true' : undefined}
                    aria-hidden="true"
                    key={`char-${lineIndex}-${wordIndex}-${charIndex}`}
                  >
                    {char}
                  </span>
                ))}
              </span>
            ))}
          </span>
        ))}
      </h1>
    )
  }

  const Tag = tag as 'h2'
  return (
    <Tag
      className={className}
      data-motion-split={mode}
      data-motion-trigger=""
    >
      <span className="mkt-sr-only">{text}</span>
      {renderSplitUnits(text, mode === 'lines' ? 'words' : mode)}
    </Tag>
  )
}
