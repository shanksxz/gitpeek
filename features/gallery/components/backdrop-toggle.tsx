import { backdropOptions } from "@/features/gallery/lib/filter-parsers";
import type { Backdrop } from "@/features/gallery/types";
import { cn } from "@/lib/utils";

interface BackdropToggleProps {
  value: Backdrop;
  onChange: (backdrop: Backdrop) => void;
  className?: string;
}

/** Switches the surface behind images, so transparent artwork stays readable. */
export function BackdropToggle({ value, onChange, className }: BackdropToggleProps) {
  return (
    <div
      role="group"
      aria-label="Image background"
      className={cn("flex shrink-0 items-center", className)}
    >
      {backdropOptions.map((option) => (
        <button
          key={option}
          type="button"
          data-backdrop={option}
          aria-label={`${option} background`}
          aria-pressed={option === value}
          title={`${option[0]?.toUpperCase()}${option.slice(1)} background`}
          onClick={() => onChange(option)}
          className="group flex size-8 cursor-pointer items-center justify-center rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="size-4 rounded-full border border-foreground/30 bg-(--backdrop) ring-offset-2 ring-offset-background group-aria-pressed:ring-2 group-aria-pressed:ring-foreground" />
        </button>
      ))}
    </div>
  );
}
