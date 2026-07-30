'use client'

import { useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  as?: ElementType
  index?: number
  delayMs?: number
  className?: string
  style?: CSSProperties
  once?: boolean
}

/*
  Scroll-driven fade + slide-up reveal.
  The hidden state is applied AFTER mount so JS-off visitors always see content.
  Per-item stagger via the `index` prop.
*/
export function EditableReveal({
  children,
  as,
  index = 0,
  delayMs,
  className = '',
  style,
  once = true,
}: Props) {
  const Tag = (as || 'div') as ElementType
  const ref = useRef<HTMLElement | null>(null)
  const [armed, setArmed] = useState(false)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setArmed(true)
    const node = ref.current
    if (!node) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true)
            if (once) observer.unobserve(entry.target)
          } else if (!once) {
            setVisible(false)
          }
        })
      },
      { threshold: 0.14, rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [once])

  const computedDelay = typeof delayMs === 'number' ? delayMs : Math.min(index * 90, 720)
  const classes = ['editable-reveal', armed ? 'editable-reveal-armed' : '', visible ? 'is-visible' : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <Tag
      ref={ref as never}
      className={classes}
      style={{ transitionDelay: `${computedDelay}ms`, ...style }}
    >
      {children}
    </Tag>
  )
}
