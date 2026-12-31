"use client";

import { useRef, useState, type RefObject } from "react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { Keyboard } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Kbd } from "@/components/ui/kbd";

const SECTIONS = [
  {
    title: "Gallery",
    shortcuts: [
      { keys: ["/"], label: "Search" },
      { keys: ["Shift", "click"], label: "Select a range" },
      { keys: ["Esc"], label: "Clear the selection" },
      { keys: ["?"], label: "Show this list" },
    ],
  },
  {
    title: "Viewer",
    shortcuts: [
      { keys: ["←", "→"], label: "Previous or next image" },
      { keys: ["+", "-"], label: "Zoom in or out" },
      { keys: ["0"], label: "Reset zoom" },
      { keys: ["Esc"], label: "Close" },
    ],
  },
];

interface GalleryShortcutsProps {
  searchRef: RefObject<HTMLInputElement | null>;
  isViewerOpen: boolean;
  /** Left out while there is nothing to clear. */
  onClearSelection?: () => void;
}

/** The gallery's keyboard shortcuts, and the button that lists them. */
export function GalleryShortcuts({
  searchRef,
  isViewerOpen,
  onClearSelection,
}: GalleryShortcutsProps) {
  const [open, setOpen] = useState(false);
  const returnFocusRef = useRef<Element | null>(null);
  const isGalleryInFront = !isViewerOpen && !open;

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) returnFocusRef.current = document.activeElement;
    setOpen(nextOpen);
  };

  useHotkeys([
    { hotkey: "?", callback: () => handleOpenChange(true), options: { enabled: !open } },
    {
      hotkey: "/",
      callback: () => searchRef.current?.select(),
      options: { enabled: isGalleryInFront },
    },
    {
      hotkey: "Escape",
      callback: () => onClearSelection?.(),
      // Escape first closes an open menu, or empties the search box.
      options: {
        enabled: isGalleryInFront && onClearSelection !== undefined,
        ignoreDefaultPrevented: true,
        ignoreInputs: true,
      },
    },
  ]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Keyboard shortcuts"
          title="Keyboard shortcuts (?)"
          className="text-muted-foreground pointer-coarse:hidden"
        >
          <Keyboard aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          // The list can also be opened with a key, from anywhere on the page.
          event.preventDefault();
          if (returnFocusRef.current instanceof HTMLElement) returnFocusRef.current.focus();
        }}
        className="max-h-dvh max-w-md gap-6 overflow-y-auto p-6"
      >
        <DialogTitle>Keyboard shortcuts</DialogTitle>
        {SECTIONS.map(({ title, shortcuts }) => (
          <section key={title}>
            <h3 className="text-sm text-muted-foreground">{title}</h3>
            <dl className="mt-2 divide-y text-sm">
              {shortcuts.map(({ keys, label }) => (
                <div key={label} className="flex items-center justify-between gap-4 py-2">
                  <dt>{label}</dt>
                  <dd className="flex shrink-0 gap-1">
                    {keys.map((key) => (
                      <Kbd key={key}>{key}</Kbd>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </DialogContent>
    </Dialog>
  );
}
