import { rautIcons } from './raut-icons'

export type PlatformIconName = typeof rautIcons[number]['name']

/** Actual thin-vector geometry from the file's RAUT masters, not a substitute. */
export function PlatformIcon({
  name,
  size = 17,
  className,
}: {
  name: PlatformIconName
  size?: number
  className?: string
}) {
  const icon = rautIcons.find((candidate) => candidate.name === name)!
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {icon.paths.map((group, index) => {
        const [[a, c, e], [b, d, f]] = group.transform
        return (
          <g key={index} transform={`matrix(${a} ${b} ${c} ${d} ${e} ${f})`}>
            {group.paths.map((path, pathIndex) => (
              <path
                key={pathIndex}
                d={path.data}
                stroke="currentColor"
                strokeWidth={group.strokeWeight}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </g>
        )
      })}
    </svg>
  )
}
