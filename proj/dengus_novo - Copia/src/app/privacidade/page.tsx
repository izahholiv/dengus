import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de privacidade",
};

export default function PrivacyPage() {
  return (
    <ComingSoon
      title="Política de privacidade"
      text={`Nossa política de privacidade está sendo finalizada. Dúvidas sobre seus dados? Escreva para ${site.email}.`}
    />
  );
}
