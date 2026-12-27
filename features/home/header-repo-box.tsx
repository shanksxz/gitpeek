"use client";

import { usePathname } from "next/navigation";

import { UrlInput } from "./url-input";

/** The home page has its own larger repo box, so the header one only shows elsewhere. */
export function HeaderRepoBox() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return <UrlInput key={pathname} variant="header" />;
}
