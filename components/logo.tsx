import Image from "next/image"
import Link from "next/link"

interface LogoProps {
  size: "large" | "small"
}

export function Logo({ size }: LogoProps) {
  const width = size === "large" ? 400 : 200
  const height = size === "large" ? 120 : 60

  return (
    <Link href="/" className="block">
      <div className="flex justify-center">
        <Image src="/images/logo.png" alt="HealthCost Unlocked Logo" width={width} height={height} priority />
      </div>
    </Link>
  )
}
