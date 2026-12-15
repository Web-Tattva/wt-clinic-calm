"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { CalendarCheck, Phone } from "lucide-react";

import { normalizePath } from "@/lib/paths";
import { cn } from "@/lib/utils";

type StickyBookProps = {
  bookHref: string;
  bookLabel: string;
  telHref: string;
  callLabel: string;
  /** Leave room for the floating WhatsApp button on desktop. */
  besideWhatsapp: boolean;
};

/**
 * Sticky Book button (site.json features.stickyBook).
 * - Phones: a bottom bar with "Book appointment" and Call, always visible.
 * - Desktop: a floating pill that fades in after the visitor scrolls past the first screen.
 * Hidden on the booking page itself.
 */
export function StickyBook({ bookHref, bookLabel, telHref, callLabel, besideWhatsapp }: StickyBookProps) {
  const pathname = normalizePath(usePathname() ?? "/");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname === normalizePath(bookHref.split("?")[0] ?? "")) return null;

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden">
        <div className="grid h-16 grid-cols-[1fr_auto] gap-2 p-2">
          <Link
            href={bookHref}
            prefetch={false}
            className="flex items-center justify-center gap-2 rounded-full bg-primary font-semibold text-primary-foreground"
          >
            <CalendarCheck className="size-5" aria-hidden="true" />
            {bookLabel}
          </Link>
          <a href={telHref} className="flex items-center justify-center gap-2 rounded-full border px-5 font-semibold">
            <Phone className="size-5 text-primary" aria-hidden="true" />
            {callLabel}
          </a>
        </div>
      </div>
      <Link
        href={bookHref}
        prefetch={false}
        tabIndex={scrolled ? undefined : -1}
        aria-hidden={scrolled ? undefined : true}
        className={cn(
          "fixed bottom-5 z-40 hidden h-14 items-center gap-2 rounded-full bg-primary px-6 font-semibold text-primary-foreground shadow-lg transition-all duration-500 ease-brand hover:bg-primary/90 md:flex",
          besideWhatsapp ? "right-22" : "right-5",
          scrolled ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        <CalendarCheck className="size-5" aria-hidden="true" />
        {bookLabel}
      </Link>
    </>
  );
}
