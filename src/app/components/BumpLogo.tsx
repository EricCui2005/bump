export function BumpLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 256 256"
      role="img"
      aria-label="Bump"
    >
      <rect width="256" height="256" rx="64" fill="#2E77CC" />
      <path
        d="M48 168c34 0 42-80 80-80s46 80 80 80"
        stroke="#FFFFFF"
        strokeWidth="20"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}
