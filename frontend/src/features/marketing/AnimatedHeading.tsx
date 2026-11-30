import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { MOTION_TOKENS } from './motionTokens'

export const TOKENS = MOTION_TOKENS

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
      data-motion-blank={value === ' ' ? 'true' : undefined}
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
  engine = 'split',
}: Readonly<{
  text: string
  className?: string
  tag?: 'h1' | 'h2' | 'p'
  mode?: SplitMode
  engine?: MotionEngine
}>) {
  const ref = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const units = Array.from(element.querySelectorAll<HTMLElement>('[data-motion-unit]'))
    if (reduced || !units.length) return
    gsap.registerPlugin(ScrollTrigger)
    const trigger = element.closest('[data-motion-trigger]') ?? element
    if (engine === 'split') {
      gsap.set(units, { opacity: 0, y: 40, willChange: 'transform, opacity' })
      const tween = gsap.to(units, {
        opacity: 1,
        y: 0,
        duration: 1.25,
        ease: MOTION_TOKENS.standard,
        stagger: 0.05,
        force3D: true,
        scrollTrigger: { trigger, start: 'top 88%', once: true, fastScrollEnd: true, anticipatePin: 0.4 },
        onComplete: () => element.classList.add('mkt-motion-entered'),
      })
      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
        gsap.set(units, { clearProps: 'transform,opacity,willChange' })
      }
    }
    if (engine === 'blur') {
      gsap.set(units, { filter: 'blur(10px)', opacity: 0, y: -50, willChange: 'filter, transform, opacity' })
      const tween = gsap.to(units, {
        filter: 'blur(5px)',
        opacity: 0.5,
        y: 5,
        duration: 0.35,
        ease: MOTION_TOKENS.enter,
        stagger: 0.2,
        scrollTrigger: { trigger, start: 'top 88%', once: true, fastScrollEnd: true },
        onComplete: () => {
          gsap.to(units, {
            filter: 'blur(0px)',
            opacity: 1,
            y: 0,
            duration: 0.35,
            ease: MOTION_TOKENS.enter,
            onComplete: () => element.classList.add('mkt-motion-entered'),
          })
        },
      })
      return () => {
        tween.scrollTrigger?.kill()
        tween.kill()
        gsap.set(units, { clearProps: 'filter,opacity,transform,willChange' })
      }
    }
    gsap.set(units, { opacity: 0.1, filter: 'blur(4px)', willChange: 'filter, opacity' })
    const tween = gsap.to(units, {
      opacity: 1,
      filter: 'blur(0px)',
      duration: 0.5,
      ease: MOTION_TOKENS.linear,
      stagger: 0.05,
      scrollTrigger: {
        trigger,
        start: 'top bottom-=20%',
        end: 'bottom bottom',
        scrub: true,
      },
      onComplete: () => element.classList.add('mkt-motion-entered'),
    })
    return () => {
      tween.scrollTrigger?.kill()
      tween.kill()
      gsap.set(units, { clearProps: 'filter,opacity,willChange' })
    }
  }, [engine, mode, text])

  if (tag === 'h1') {
    return (
      <h1 ref={ref as React.RefObject<HTMLHeadingElement>} className={className} data-motion-split="chars" data-motion-trigger="">
        <span className="mkt-sr-only">{text}</span>
        {text.split('\n').map((line, lineIndex) => (
          <span className="mkt-split-line" data-motion-line={lineIndex} key={`line-${lineIndex}`}>
            {line.split(/(\s+)/).filter(Boolean).map((word, wordIndex) => (
              <span className="mkt-split-word" data-motion-word={`${lineIndex}-${wordIndex}`} key={`word-${lineIndex}-${wordIndex}`}>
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
      ref={ref as React.RefObject<HTMLHeadingElement>}
      className={className}
      data-motion-split={mode}
      data-motion-trigger=""
      style={{ display: 'inline-block', overflow: 'hidden', willChange: 'transform, opacity' }}
    >
      <span className="mkt-sr-only">{text}</span>
      {renderSplitUnits(text, mode === 'lines' ? 'words' : mode)}
    </Tag>
  )
}
