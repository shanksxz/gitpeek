import Link from "next/link";

const linkClass = "transition-colors hover:text-foreground";

export default function AppFooter() {
  return (
    <footer className="mx-auto mt-auto flex w-full max-w-6xl items-center justify-between px-4 py-6 text-sm text-muted-foreground md:px-6">
      <p>
        Made by{" "}
        <Link
          href="https://github.com/shanksxz"
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
        >
          shanksxz
        </Link>
      </p>
      <Link
        href="https://github.com/shanksxz/gitpeek"
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
      >
        Source on GitHub
      </Link>
    </footer>
  );
}
