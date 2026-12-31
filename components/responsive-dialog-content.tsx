"use client";

import * as React from "react";
import { DialogContent } from "@/components/ui/dialog";
import { SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";

// Use inside <Sheet>: bottom sheet below md, centered dialog from md up.
// Works because Sheet and Dialog share the same Radix primitive.
export function ResponsiveDialogContent(
  props: Omit<React.ComponentProps<typeof DialogContent>, "className">,
) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <SheetContent
        side="bottom"
        className="max-h-[85vh] rounded-t-2xl"
        {...props}
      />
    );
  }

  return (
    <DialogContent
      className="flex max-h-[85vh] flex-col overflow-hidden p-0 sm:max-w-lg"
      {...props}
    />
  );
}
