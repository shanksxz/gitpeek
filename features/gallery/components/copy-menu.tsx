import { useEffect, useState } from "react";
import { Check, Copy, FileCode, Link, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { imageMarkdown } from "@/features/gallery/lib/image-markdown";
import type { RepoImage } from "@/features/gallery/types";

const RESULT_MS = 2000;

const RESULTS = {
  idle: { label: "Copy", icon: Copy },
  copied: { label: "Copied", icon: Check },
  failed: { label: "Couldn’t copy", icon: X },
};

const optionClass =
  "flex w-full cursor-pointer items-center gap-2 rounded-sm px-2 py-2 text-left text-sm outline-none hover:bg-secondary focus-visible:bg-secondary";

export function CopyMenu({ image }: { image: RepoImage }) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<keyof typeof RESULTS>("idle");
  const { label, icon: Icon } = RESULTS[result];

  useEffect(() => {
    if (result === "idle") return;
    const timeoutId = window.setTimeout(() => setResult("idle"), RESULT_MS);
    return () => window.clearTimeout(timeoutId);
  }, [result]);

  const copy = async (text: string) => {
    setOpen(false);
    try {
      await navigator.clipboard.writeText(text);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" className="h-9 min-w-9 text-sm max-sm:px-0">
          <Icon aria-hidden="true" />
          <span className="max-sm:sr-only">{label}</span>
        </Button>
      </PopoverTrigger>
      <span role="status" className="sr-only">
        {result === "idle" ? "" : label}
      </span>
      <PopoverContent align="end" aria-label="Copy" className="w-48 p-1">
        <button
          type="button"
          className={optionClass}
          onClick={() => void copy(window.location.href)}
        >
          <Link aria-hidden="true" className="size-4" />
          Copy link
        </button>
        <button
          type="button"
          className={optionClass}
          onClick={() => void copy(imageMarkdown(image))}
        >
          <FileCode aria-hidden="true" className="size-4" />
          Copy Markdown
        </button>
      </PopoverContent>
    </Popover>
  );
}
