"use client";

import { useEffect, useRef } from "react";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { galleryHref } from "@/features/github/lib/gallery-href";
import { parseGithubRepoUrl } from "@/features/github/lib/parse-repo-url";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const urlSchema = z.object({
  url: z
    .string()
    .min(1, "Enter a GitHub repo to open")
    .refine((val) => parseGithubRepoUrl(val) !== null, {
      message:
        "That doesn’t look like a GitHub repo. Try owner/repo, owner/repo@branch or a github.com link.",
    }),
});

interface UrlInputProps {
  /** "header" is the compact box: no button (Enter submits) and no focus on load. */
  variant?: "hero" | "header";
}

export function UrlInput({ variant = "hero" }: UrlInputProps) {
  const isHero = variant === "hero";
  const errorId = `${variant}-url-error`;
  const inputRef = useRef<HTMLInputElement>(null);

  const router = useRouter();

  const form = useForm({
    defaultValues: {
      url: "",
    },
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: urlSchema,
    },
    onSubmit: ({ value, formApi }) => {
      const parsed = parseGithubRepoUrl(value.url);
      if (!parsed) return;

      router.push(galleryHref(parsed));
      // The header box stays on screen when only the branch changes, so empty it here.
      if (!isHero) formApi.reset();
    },
  });

  useEffect(() => {
    if (isHero) inputRef.current?.focus();
  }, [isHero]);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      className={cn("w-full", !isHero && "relative max-w-sm")}
    >
      <form.Field name="url">
        {(field) => {
          const error = field.state.meta.errors[0]?.message;

          return (
            <>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  ref={inputRef}
                  name={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  placeholder={isHero ? "owner/repo or a GitHub URL" : "Open another repo"}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? errorId : undefined}
                  aria-label={isHero ? "GitHub repo" : "Open another repo"}
                  className={cn(
                    "text-base",
                    isHero ? "h-12 px-4 sm:flex-1 md:text-base" : "h-9 px-3 md:text-sm",
                  )}
                />
                {isHero ? (
                  <Button type="submit" className="h-12 px-6 text-base">
                    Open gallery
                  </Button>
                ) : null}
              </div>
              {error ? (
                <p
                  id={errorId}
                  className={cn(
                    "mt-2 text-sm text-destructive",
                    !isHero &&
                      "absolute top-full right-0 z-50 w-72 max-w-[calc(100vw-2rem)] rounded-md border bg-popover p-3 shadow-md",
                  )}
                >
                  {error}
                </p>
              ) : null}
            </>
          );
        }}
      </form.Field>
    </form>
  );
}
