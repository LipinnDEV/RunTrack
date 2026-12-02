export function Logo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="0.75" y="0.75" width="30.5" height="30.5" rx="9" fill="#141416" stroke="#2c2c32" strokeWidth="1.5" />
      <rect x="7" y="10.5" width="18" height="11" rx="5.5" stroke="#f0883e" strokeWidth="2.5" />
      <circle cx="20.5" cy="10.5" r="2.6" fill="#f4f4f5" />
    </svg>
  )
}
