"use client";

import { useState } from "react";
import { Check, ChevronDown, GitBranch } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useBranches } from "@/features/gallery/hooks/use-branches";
import { chooseBranch } from "@/features/gallery/lib/choose-branch";
import { galleryHref } from "@/features/github/lib/gallery-href";

interface BranchPickerProps {
  owner: string;
  repo: string;
  current: string;
}

const optionClass =
  "flex w-full items-center gap-2 rounded-sm text-left px-2 py-1.5 text-sm outline-none hover:bg-accent focus-visible:bg-accent";

export function BranchPicker({ owner, repo, current }: BranchPickerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { data: branches = [], isPending, error } = useBranches({ owner, repo, enabled: open });

  const typed = query.trim();
  const matches = branches.filter((name) => name.toLowerCase().includes(typed.toLowerCase()));
  // GitHub lists 100 branches at most, so any other name can still be opened by typing it.
  const canOpenTyped = typed.length > 0 && !branches.includes(typed);

  const handleOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) setQuery("");
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          aria-label={`Branch: ${current}`}
          className="-ml-2 h-7 max-w-full gap-1.5 px-2 text-sm font-normal text-muted-foreground"
        >
          <GitBranch aria-hidden="true" />
          <span className="truncate">{current}</span>
          <ChevronDown aria-hidden="true" className="size-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Switch branch">
        <form
          className="border-b p-2"
          onSubmit={(event) => {
            event.preventDefault();
            const target = chooseBranch(branches, typed);
            if (!target) return;
            handleOpenChange(false);
            router.push(galleryHref({ owner, repo, branch: target }));
          }}
        >
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Find a branch"
            aria-label="Find a branch"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            className="h-9 text-base md:text-sm"
          />
        </form>
        <div className="scrollbar-quiet max-h-72 overflow-y-auto p-1">
          {isPending ? (
            <p role="status" className="px-2 py-1.5 text-sm text-muted-foreground">
              Loading branches…
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="px-2 py-1.5 text-sm text-muted-foreground">
              Couldn’t load the list. You can still type a branch name.
            </p>
          ) : null}
          <ul>
            {matches.map((name) => (
              <li key={name}>
                <Link
                  href={galleryHref({ owner, repo, branch: name })}
                  prefetch={false}
                  aria-current={name === current ? "true" : undefined}
                  onClick={() => handleOpenChange(false)}
                  className={optionClass}
                >
                  <span className="wrap-anywhere">{name}</span>
                  {name === current ? (
                    <Check aria-hidden="true" className="ml-auto size-4 shrink-0" />
                  ) : null}
                </Link>
              </li>
            ))}
            {canOpenTyped ? (
              <li>
                <Link
                  href={galleryHref({ owner, repo, branch: typed })}
                  prefetch={false}
                  onClick={() => handleOpenChange(false)}
                  className={optionClass}
                >
                  <span className="wrap-anywhere">Open “{typed}”</span>
                </Link>
              </li>
            ) : null}
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  );
}
