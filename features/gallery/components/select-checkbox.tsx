import { cn } from "@/lib/utils";

interface SelectCheckboxProps {
  name: string;
  checked: boolean;
  onToggle: (isRange: boolean) => void;
  className?: string;
}

/** Picks an image for download. The label is larger than the box, so it is easy to tap. */
export function SelectCheckbox({ name, checked, onToggle, className }: SelectCheckboxProps) {
  return (
    <label
      className={cn(
        "flex size-9 shrink-0 cursor-pointer items-center justify-center select-none",
        className,
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        aria-label={`Select ${name}`}
        onChange={({ nativeEvent }) =>
          onToggle(nativeEvent instanceof MouseEvent && nativeEvent.shiftKey)
        }
        className="size-4 scroll-my-32 cursor-pointer accent-primary"
      />
    </label>
  );
}
