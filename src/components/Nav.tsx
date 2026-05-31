"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Activity, Radar, Upload, BarChart3, Settings } from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Analyze", icon: Radar },
  { href: "/bulk", label: "Bulk", icon: Upload },
  { href: "/metrics", label: "Metrics", icon: BarChart3 },
  { href: "/settings", label: "Settings", icon: Settings },
];

interface Status {
  apiKeyConfigured: boolean;
  ourCrmName: string;
  budget: { used: number; limit: number; remaining: number };
  queue: { queued: number; running: number };
}

export function Nav() {
  const pathname = usePathname();
  const [status, setStatus] = useState<Status | null>(null);

  useEffect(() => {
    const load = () =>
      fetch("/api/status")
        .then((r) => r.json())
        .then(setStatus)
        .catch(() => {});
    load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, [pathname]);

  return (
    <header className="border-b border-[var(--color-line)] bg-black/40 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center gap-6">
        <Link href="/" className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
          <span className="grid place-items-center w-7 h-7 rounded-lg bg-[var(--color-brand)] text-black shadow-[0_0_18px_rgba(249,115,22,0.55)]">
            <Activity size={16} />
          </span>
          IntentIntel
        </Link>

        <nav className="flex items-center gap-1">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors",
                  active
                    ? "bg-orange-500/15 text-[var(--color-brand-ink)]"
                    : "text-[var(--color-muted)] hover:text-[var(--color-ink)] hover:bg-white/5",
                )}
              >
                <Icon size={15} />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3 text-xs">
          {status && (
            <>
              {!status.apiKeyConfigured && (
                <span className="px-2 py-1 rounded-md bg-amber-500/15 text-amber-300 font-medium">
                  No API key
                </span>
              )}
              {status.queue.queued + status.queue.running > 0 && (
                <span className="px-2 py-1 rounded-md bg-sky-500/15 text-sky-300">
                  queue {status.queue.queued + status.queue.running}
                </span>
              )}
              <span
                className="px-2 py-1 rounded-md bg-white/5 text-[var(--color-muted)]"
                title="Grounded analyses used today / daily free-tier budget"
              >
                {status.budget.used}/{status.budget.limit} today
              </span>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
