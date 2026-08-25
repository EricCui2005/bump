export function BumpLogo({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      aria-hidden
      className="text-bump-blue"
    >
      <path
        d="M4 18 L12 6 L20 18 L15 18 L12 13.5 L9 18 Z"
        fill="currentColor"
      />
    </svg>
  );
}
