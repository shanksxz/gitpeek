import { Grid2x2, Grid3x3, List, Square, type LucideIcon } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { galleryViews, isGalleryView } from "@/features/gallery/lib/filter-parsers";
import type { GalleryView } from "@/features/gallery/types";

const VIEWS: Record<GalleryView, { label: string; icon: LucideIcon }> = {
  small: { label: "Small tiles", icon: Grid3x3 },
  medium: { label: "Medium tiles", icon: Grid2x2 },
  large: { label: "Large tiles", icon: Square },
  list: { label: "List", icon: List },
};

interface ViewSelectProps {
  value: GalleryView;
  onChange: (view: GalleryView) => void;
  disabled: boolean;
}

export function ViewSelect({ value, onChange, disabled }: ViewSelectProps) {
  const { label, icon: Icon } = VIEWS[value];

  return (
    <Select
      value={value}
      onValueChange={(view) => {
        if (isGalleryView(view)) onChange(view);
      }}
      disabled={disabled}
    >
      <SelectTrigger
        aria-label={`View: ${label}`}
        title={label}
        className="shrink-0 data-[size=default]:h-9"
      >
        <Icon aria-hidden="true" className="size-4" />
      </SelectTrigger>
      <SelectContent position="popper" align="end">
        <SelectGroup>
          {galleryViews.map((view) => {
            const { label: viewLabel, icon: ViewIcon } = VIEWS[view];
            return (
              <SelectItem key={view} value={view}>
                <ViewIcon aria-hidden="true" className="size-4" />
                {viewLabel}
              </SelectItem>
            );
          })}
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
