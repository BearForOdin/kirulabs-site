interface LogoProps {
  className?: string
}

export function Logo({ className = 'h-8 w-auto' }: LogoProps) {
  return (
    <img
      src="/kirulabs-wordmark-light.png"
      alt="KiruLabs"
      width={413}
      height={128}
      className={className}
    />
  )
}
