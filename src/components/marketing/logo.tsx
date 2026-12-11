import Link from "next/link"
import Image from "next/image"

const LOGO_SIZES = {
  default: {
    className: "h-auto w-32 sm:w-36",
    sizes: "(min-width: 640px) 144px, 128px",
  },
  navbar: {
    className: "h-auto w-52 sm:w-60 lg:w-[276px]",
    sizes: "(min-width: 1024px) 276px, (min-width: 640px) 240px, 208px",
  },
} as const

type LogoProps = {
  className?: string
  priority?: boolean
  size?: keyof typeof LOGO_SIZES
}

export function Logo({ className = "", priority = false, size = "default" }: LogoProps) {
  const variant = LOGO_SIZES[size]

  return (
    <Link
      href="/"
      aria-label="Detail Education Consultancy — Centre for Abroad Study & Career Counselling"
      className={`inline-flex shrink-0 cursor-pointer items-center rounded-md transition-transform duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-forest active:scale-95 motion-reduce:transition-none ${className}`}
    >
      <Image
        src="/images/detail-education-consultancy-logo.png"
        alt="Detail Education Consultancy — Centre for Abroad Study & Career Counselling"
        width={934}
        height={460}
        sizes={variant.sizes}
        priority={priority}
        className={variant.className}
      />
    </Link>
  )
}
