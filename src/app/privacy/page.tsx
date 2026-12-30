import { LegalPageClient } from "@/components/legal/LegalPageClient";

export const metadata = { title: "Privacy Policy | Stackify" };

export default function PrivacyPage() {
  return <LegalPageClient initialTab="privacy" />;
}
