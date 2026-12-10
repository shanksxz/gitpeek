"use client";

import { useEffect, useRef } from "react";
import { revalidateLogic, useForm } from "@tanstack/react-form";
import { z } from "zod";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { parseGithubRepoUrl } from "@/features/github/lib/parse-repo-url";
import { useRouter } from "next/navigation";

const urlSchema = z.object({
  url: z
    .string()
    .min(1, "Please enter a GitHub repository URL")
    .refine((val) => parseGithubRepoUrl(val) !== null, {
      message: "Use owner/repo, https://github.com/owner/repo, or owner/repo@branch.",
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
              <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
                <Input
                  ref={inputRef}
                  name={field.name}
                  value={field.state.value}
                  onChange={(event) => field.handleChange(event.target.value)}
                  onBlur={field.handleBlur}
                  placeholder="owner/repo or https://github.com/owner/repo"
                  aria-invalid={Boolean(error)}
                  aria-label="github repository url"
                  className="h-11 flex-1 rounded-lg bg-muted/60 px-3 text-sm dark:bg-muted/40"
                />
                <Button
                  type="submit"
                  variant="secondary"
                  className="h-11 shrink-0 rounded-lg px-5 text-sm font-medium"
                >
                  extract
                  <ArrowRight className="size-4" data-icon="inline-end" />
                </Button>
              </div>
              {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
            </>
          );
        }}
      </form.Field>
    </form>
  );
}
