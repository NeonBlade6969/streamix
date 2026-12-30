import { LegalPageClient } from "@/components/legal/LegalPageClient";

export const metadata = { title: "Security Policy | Stackify" };

export default function SecurityPage() {
  return <LegalPageClient initialTab="security" />;
}
