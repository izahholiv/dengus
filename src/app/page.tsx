import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ColorDots } from "@/components/ui/ColorDots";
import { Container } from "@/components/ui/Container";
import { Price } from "@/components/ui/Price";
import { SafeImage } from "@/components/ui/SafeImage";
import { DataCheck } from "./DataCheck";

// Styleguide temporário (Fase 1) — substituído pela home na Fase 4.
export default function Home() {
  return (
    <Container className="flex flex-col gap-8 pt-28 pb-12">
      <h1 className="heading text-6xl">Dengus design system</h1>
      <p>Texto regular em Open Sans. <span className="text-muted">Texto secundário.</span></p>
      <div className="flex flex-wrap gap-4">
        <Button>Comprar</Button>
        <Button variant="secondary">Continuar comprando</Button>
        <Button disabled>Desabilitado</Button>
      </div>
      <div className="flex gap-4">
        <Badge>100% algodão</Badge>
        <Badge tone="black">Esgotado</Badge>
      </div>
      <Price cents={12900} className="text-xl font-bold" />
      <ColorDots
        colors={[
          { slug: "preta", label: "Preta", swatch: "#000000" },
          { slug: "branca", label: "Branca", swatch: "#F1F1F1" },
        ]}
        selected="preta"
      />
      <DataCheck />
      <div className="relative aspect-[6/5] w-64 bg-photo">
        <SafeImage src={["/images/nao-existe.png"]} alt="Placeholder" fill className="object-contain" />
      </div>
    </Container>
  );
}
