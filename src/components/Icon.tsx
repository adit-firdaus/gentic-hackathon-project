import { cloneElement, createElement, isValidElement } from 'react'

export type IconValue =
  | React.ElementType<{ className?: string; size?: number; 'aria-hidden'?: boolean }>
  | React.ReactElement
  | { src: string; alt?: string }
  | string

export function Icon({
  icon,
  className,
  size = 20,
  alt,
  title,
}: {
  icon: IconValue
  className?: string
  size?: number
  alt?: string
  title?: string
}) {
  if (typeof icon === 'string') {
    const resolvedAlt = alt ?? ''
    return (
      <span
        className={className}
        style={{ width: size, height: size, fontSize: size, lineHeight: 0 }}
      >
        <img
          src={icon}
          alt={resolvedAlt}
          title={title}
          aria-hidden={resolvedAlt === '' ? true : undefined}
          draggable={false}
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />
      </span>
    )
  }

  if (typeof icon === 'object' && icon !== null && 'src' in icon) {
    const resolvedAlt = icon.alt ?? alt ?? ''
    return (
      <span
        className={className}
        style={{ width: size, height: size, fontSize: size, lineHeight: 0 }}
      >
        <img
          src={icon.src}
          alt={resolvedAlt}
          title={title}
          aria-hidden={resolvedAlt === '' ? true : undefined}
          draggable={false}
          style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
        />
      </span>
    )
  }

  const wrapperStyle = { width: size, height: size, fontSize: size, lineHeight: 0 as const }

  if (isValidElement(icon)) {
    return <span className={className} style={wrapperStyle}>{icon}</span>
  }

  const element = createElement(icon, { size, 'aria-hidden': true })

  return (
    <span className={className} style={wrapperStyle}>
      {isValidElement(element) ? cloneElement(element, { className: undefined }) : element}
    </span>
  )
}
