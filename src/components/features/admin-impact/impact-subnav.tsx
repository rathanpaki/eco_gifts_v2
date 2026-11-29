"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/impact", label: "Contribution records" },
  { href: "/admin/impact/photos", label: "Proof photos" },
  { href: "/admin/impact/visits", label: "Visits & sites" },
] as const;

export function ImpactSubnav() {
  const path = usePathname();
  return (
    <nav aria-label="Impact sections" className="flex flex-wrap gap-2">
      {links.map((link) => {
        const active = path === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`min-h-10 rounded-full border px-4 py-2 text-xs font-semibold ${
              active ? "border-[#3d5540] bg-[#3d5540] text-white" : "border-[#e3e0d8] bg-[#faf8f3] text-[#3d5540] hover:bg-white"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
