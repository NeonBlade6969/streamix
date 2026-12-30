import { LegalPageClient } from "@/components/legal/LegalPageClient";

export const metadata = { title: "Terms of Service | Stackify" };

export default function TosPage() {
  return <LegalPageClient initialTab="tos" />;
}
