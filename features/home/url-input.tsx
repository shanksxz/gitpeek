"use client";

import { useEffect, useRef } from "react";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseGithubRepoUrl } from "@/features/github/lib/parse-repo-url";
import { useRouter } from "next/navigation";

const urlSchema = z.object({
  url: z
    .string()
    .min(1, "Enter a GitHub repo to open")
    .refine((val) => parseGithubRepoUrl(val) !== null, {
      message:
        "That doesn’t look like a GitHub repo. Try owner/repo, owner/repo@branch or a github.com link.",
    }),
});

export function UrlInput() {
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
    onSubmit: ({ value }) => {
      const parsed = parseGithubRepoUrl(value.url);
      if (!parsed) return;

      const nextUrl = parsed.branch
        ? `/gallery/${parsed.owner}/${parsed.repo}?branch=${encodeURIComponent(parsed.branch)}`
        : `/gallery/${parsed.owner}/${parsed.repo}`;

      router.push(nextUrl);
    },
  });

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void form.handleSubmit();
      }}
      className="w-full"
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
                  placeholder="owner/repo or a GitHub URL"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "url-error" : undefined}
                  aria-label="GitHub repo"
                  className="h-12 px-4 sm:flex-1 font-mono text-base md:text-base"
                />
                <Button type="submit" className="h-12 px-6 text-base">
                  Open gallery
                </Button>
              </div>
              {error ? (
                <p id="url-error" className="mt-2 text-sm text-destructive">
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
