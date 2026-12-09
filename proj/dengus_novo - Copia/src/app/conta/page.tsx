import type { Metadata } from "next";
import { ComingSoon } from "@/components/ui/ComingSoon";

export const metadata: Metadata = {
  title: "Minha conta",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <ComingSoon
      title="Minha conta"
      text="Cadastro, login e acompanhamento de pedidos chegam em breve. Enquanto isso, fale com a gente no WhatsApp."
    />
  );
}
