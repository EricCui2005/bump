import { signIn } from "@/auth";
import { BumpLogo } from "../components/BumpLogo";

export default function SignInPage() {
  return (
    <main className="min-h-screen bg-bump-canvas flex items-center justify-center px-6">
      <div className="bump-card w-full max-w-sm px-8 py-10 text-center">
        <div className="flex flex-col items-center gap-3">
          <BumpLogo size={36} />
          <h1 className="text-2xl font-semibold text-bump-ink tracking-tight">Bump</h1>
          <p className="text-sm text-bump-ink-muted">
            Sign in to keep your follow-ups with you.
          </p>
        </div>

        <form
          action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/" });
          }}
          className="mt-8"
        >
          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-3 rounded-lg border border-bump-divider bg-bump-surface px-4 py-2.5 text-sm font-medium text-bump-ink hover:bg-bump-canvas transition-colors"
          >
            <GoogleG />
            Continue with Google
          </button>
        </form>
      </div>
    </main>
  );
}

function GoogleG() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#4285F4"
        d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z"
      />
      <path
        fill="#34A853"
        d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z"
      />
      <path
        fill="#FBBC05"
        d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24c0 3.55.85 6.91 2.34 9.88l7.35-5.7z"
      />
      <path
        fill="#EA4335"
        d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7C13.42 14.62 18.27 10.75 24 10.75z"
      />
    </svg>
  );
}
