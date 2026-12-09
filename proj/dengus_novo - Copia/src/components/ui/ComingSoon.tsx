import { Button } from "./Button";
import { Container } from "./Container";

type Props = {
  title: string;
  text?: string;
};

/** Página padrão "em breve": título, texto e botão para a loja. */
export function ComingSoon({
  title,
  text = "Estamos preparando esta página. Enquanto isso, dá uma olhada no Drop 1.",
}: Props) {
  return (
    <Container className="flex flex-1 flex-col items-start justify-center gap-6 py-20 md:py-32">
      <p className="text-xs font-bold tracking-[0.35em] text-brand uppercase">Em breve</p>
      <h1 className="heading text-4xl md:text-6xl">{title}</h1>
      <p className="max-w-xl text-muted">{text}</p>
      <Button href="/loja">Ver a loja</Button>
    </Container>
  );
}
