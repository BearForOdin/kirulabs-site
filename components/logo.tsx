interface LogoProps {
  className?: string
}

export function Logo({ className = 'h-10 w-auto' }: LogoProps) {
  return (
    <img
      src="/kiru-logo.png"
      alt="KiruLabs"
      className={className}
    />
  )
}
