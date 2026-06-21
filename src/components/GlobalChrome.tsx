"use client";

import { usePathname } from "next/navigation";
import { DropdownNav } from "@/components/DropdownNav";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { ThemeToggle } from "@/components/ThemeToggle";

export function GlobalChrome() {
  const pathname = usePathname();

  if (pathname.startsWith("/auth")) {
    return null;
  }

  return (
    <div className="fixed right-4 top-4 z-50 flex flex-col items-end gap-3">
      <div className="flex items-center gap-3">
        <DropdownNav />
        <ThemeToggle />
        <LanguageSwitcher />
      </div>
    </div>
  );
}
