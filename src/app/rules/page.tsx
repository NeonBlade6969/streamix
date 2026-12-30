import { LegalPageClient } from "@/components/legal/LegalPageClient";

export const metadata = { title: "Community Rules | Stackify" };

export default function RulesPage() {
  return <LegalPageClient initialTab="rules" />;
}
