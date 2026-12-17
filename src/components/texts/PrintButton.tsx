"use client";

import { cx, ui } from "@/components/ui/Controls";

export function PrintButton({ children }: { children: React.ReactNode }) {
  return (
    <button type="button" className={cx(ui.btn, ui.dark)} onClick={() => window.print()}>
      {children}
    </button>
  );
}
