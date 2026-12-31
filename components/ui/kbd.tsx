import { cn } from "@/lib/utils";

export function Kbd({ className, ...props }: React.ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-flex h-6 min-w-6 items-center justify-center rounded-sm border border-input bg-secondary px-1.5 font-sans text-xs text-secondary-foreground",
        className,
      )}
      {...props}
    />
  );
}
