import React from "react";
import { LegalPageClient, type LegalTabId } from "@/components/legal/LegalPageClient";

const VALID: LegalTabId[] = ["tos", "privacy", "security", "rules", "dmca"];

export default async function LegalPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const initialTab: LegalTabId = VALID.includes(tab as LegalTabId)
    ? (tab as LegalTabId)
    : "tos";
  return <LegalPageClient initialTab={initialTab} />;
}
