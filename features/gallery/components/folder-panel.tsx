"use client";

import { useState } from "react";
import { ChevronDown, Folder } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { FolderBrowser, type FolderBrowserProps } from "./folder-browser";

function describeFolder(folder: string): string {
  if (folder === "all") return "All folders";
  if (folder === "/") return "Top level";
  return folder.slice(folder.lastIndexOf("/") + 1);
}

/** The folder list for screens too narrow for a sidebar. It slides up from the bottom. */
export function FolderPanel(props: Omit<FolderBrowserProps, "rowRem" | "onChoose">) {
  const [open, setOpen] = useState(false);
  const label = describeFolder(props.filters.folder);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          aria-label={`Folder: ${label}`}
          className="h-9 min-w-0 justify-start border-input px-2.5 text-sm font-normal md:w-44 lg:hidden"
        >
          <Folder aria-hidden="true" />
          <span className="truncate">{label}</span>
          <ChevronDown aria-hidden="true" className="ml-auto text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="top-auto bottom-0 left-0 flex max-h-[80dvh] translate-x-0 translate-y-0 flex-col gap-0 rounded-t-lg border-x-0 border-b-0 px-2 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] data-[state=closed]:slide-out-to-bottom data-[state=closed]:zoom-out-100 data-[state=open]:slide-in-from-bottom data-[state=open]:zoom-in-100 sm:rounded-b-none"
      >
        <DialogTitle className="px-2 pb-2 text-base">Folders</DialogTitle>
        <FolderBrowser {...props} rowRem={2.75} onChoose={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
