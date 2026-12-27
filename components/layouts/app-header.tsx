"use client";

import Link from "next/link";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeaderRepoBox } from "@/features/home/header-repo-box";

export function Header() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="w-full border-b border-border">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center gap-4 px-4 md:px-6">
        <Link
          href="/"
          className="text-base font-semibold tracking-tight transition-opacity hover:opacity-70"
        >
          <span className="sr-only">Home</span>
          gitpeek
        </Link>

        <div className="flex min-w-0 flex-1 justify-end">
          <HeaderRepoBox />
        </div>
        {/* Icons swap via the `dark:` class, so server and client render identical markup — no mount gate needed. */}
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label="Toggle dark mode"
          className="relative"
        >
          <Sun
            aria-hidden="true"
            className="size-[1.2rem] rotate-0 scale-100 transition-transform dark:-rotate-90 dark:scale-0"
          />
          <Moon
            aria-hidden="true"
            className="absolute size-[1.2rem] rotate-90 scale-0 transition-transform dark:rotate-0 dark:scale-100"
          />
        </Button>
      </div>
    </header>
  );
}
