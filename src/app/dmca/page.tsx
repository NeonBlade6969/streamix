import { LegalPageClient } from "@/components/legal/LegalPageClient";

export const metadata = { title: "DMCA & Copyright | Stackify" };

export default function DmcaPage() {
  return <LegalPageClient initialTab="dmca" />;
}
