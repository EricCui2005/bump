"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { signOutAction } from "@/lib/auth-actions";

type Props = {
  name: string | null | undefined;
  email: string | null | undefined;
  image: string | null | undefined;
};

export function UserMenu({ name, email, image }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const initial = (name || email || "?").trim().charAt(0).toUpperCase();

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="Account menu"
        className="h-9 w-9 rounded-full overflow-hidden border border-bump-divider bg-bump-surface flex items-center justify-center hover:border-bump-blue transition-colors"
      >
        {image ? (
          <Image src={image} alt="" width={36} height={36} className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm font-medium text-bump-ink-muted">{initial}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-lg bg-bump-surface border border-bump-divider shadow-[0_8px_24px_-8px_rgba(15,23,42,0.2)] overflow-hidden z-10">
          <div className="px-3 py-2.5 border-b border-bump-divider">
            <div className="text-sm font-medium text-bump-ink truncate">{name || "Signed in"}</div>
            {email && <div className="text-xs text-bump-ink-muted truncate">{email}</div>}
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              className="w-full text-left px-3 py-2 text-sm text-bump-ink hover:bg-bump-canvas"
            >
              Sign out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
