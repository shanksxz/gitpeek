interface SkipLinkProps {
  href: `#${string}`;
  children: string;
}

/** Lets keyboard users jump past a long list of links. Only visible while focused. */
export function SkipLink({ href, children }: SkipLinkProps) {
  return (
    <a
      href={href}
      className="sr-only rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground outline-none focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-3 focus:py-2"
    >
      {children}
    </a>
  );
}
