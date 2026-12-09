import { WhatsAppIcon } from "@/components/icons/BrandIcons";
import { whatsappLink } from "@/lib/site";

export function WhatsAppButton() {
  return (
    <aside aria-label="Atendimento pelo WhatsApp">
      <a
        href={whatsappLink("Olá! Vim pelo site da Dengus.")}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Fale com a Dengus no WhatsApp"
        className="fixed right-4 bottom-4 z-40 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-whatsapp text-white transition-transform hover:scale-105 md:right-6 md:bottom-6"
      >
        <WhatsAppIcon size={28} />
      </a>
    </aside>
  );
}
