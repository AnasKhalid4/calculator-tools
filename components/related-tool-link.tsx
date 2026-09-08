"use client";
import Link from "next/link";
import { track } from "@/lib/analytics";
import type { ToolId } from "@/lib/catalog";

export function RelatedToolLink({
  from,
  to,
  href,
  children,
}: {
  from: ToolId;
  to: ToolId;
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link className="text-link" href={href} onClick={() => track("related_tool_click", from, to)}>
      {children}
    </Link>
  );
}
