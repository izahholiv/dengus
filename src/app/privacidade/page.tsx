import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Container } from "@/components/ui/Container";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description: "Quais dados a Dengus coleta, para que usa, com quem compartilha e como você exerce seus direitos.",
};

/** Mude a data sempre que o texto mudar. */
const UPDATED_AT = "26 de dezembro de 2026";

const partners = [
  { name: "Mercado Pago", text: "processa o pagamento. Recebe nome, e-mail, CPF e valor do pedido." },
  { name: "Melhor Envio e transportadoras", text: "calculam o frete e entregam o pedido. Recebem o CEP na cotação e, no envio, nome, endereço, CPF e telefone." },
  { name: "Supabase", text: "guarda o banco de dados e cuida do login." },
  { name: "Render", text: "hospeda o site." },
  { name: "ViaCEP", text: "encontra o endereço a partir do CEP. Recebe só o CEP." },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="heading text-xl md:text-2xl">{title}</h2>
      {children}
    </section>
  );
}

const list = "flex list-disc flex-col gap-2 pl-5";

export default function PrivacyPage() {
  const email = (
    <a href={`mailto:${site.email}?subject=${encodeURIComponent("Meus dados pessoais")}`} className="font-bold underline underline-offset-4 hover:text-brand">
      {site.email}
    </a>
  );

  return (
    <Container className="py-10 md:py-16">
      <h1 className="heading mb-4 text-4xl md:text-6xl">Política de privacidade</h1>
      <p className="mb-10 text-sm text-muted md:mb-14">Atualizada em {UPDATED_AT}</p>

      <div className="flex max-w-3xl flex-col gap-10 text-[15px] leading-relaxed md:text-base">
        <p>
          Esta política explica como a Dengus cuida dos seus dados pessoais quando você usa este site, de acordo com a Lei Geral de
          Proteção de Dados (LGPD, Lei nº 13.709/2018). A Dengus é a responsável por esses dados, e o canal para qualquer assunto sobre
          eles é {email}.
        </p>

        <Section title="Quais dados coletamos">
          <ul className={list}>
            <li>
              <strong>Ao criar uma conta:</strong> nome, e-mail e senha. A senha é guardada de forma criptografada, e nós não conseguimos vê-la.
            </li>
            <li>
              <strong>Ao comprar:</strong> nome, e-mail, CPF, telefone, endereço de entrega e os itens do pedido. Não é preciso criar conta.
            </li>
            <li>
              <strong>Ao falar com a gente:</strong> as informações que você enviar por WhatsApp, e-mail ou redes sociais.
            </li>
            <li>
              <strong>Ao navegar:</strong> registros técnicos de acesso, como endereço IP, data e hora, gerados pelos serviços que mantêm o site no ar.
            </li>
          </ul>
          <p>
            <strong>Dados do cartão não passam pela Dengus.</strong> Você os informa direto ao Mercado Pago, e nós recebemos só a
            confirmação do pagamento.
          </p>
        </Section>

        <Section title="Para que usamos">
          <ul className={list}>
            <li>Processar, entregar e dar suporte ao seu pedido (execução do contrato de compra).</li>
            <li>Manter sua conta e mostrar seus pedidos (execução do contrato).</li>
            <li>Cumprir obrigações legais e fiscais (obrigação legal).</li>
            <li>Evitar fraudes e uso indevido, como o uso repetido de cupons de primeira compra (interesse legítimo).</li>
          </ul>
          <p>Não vendemos seus dados e não os usamos para publicidade.</p>
        </Section>

        <Section title="Com quem compartilhamos">
          <p>Só com os serviços necessários para a loja funcionar:</p>
          <ul className={list}>
            {partners.map((p) => (
              <li key={p.name}>
                <strong>{p.name}:</strong> {p.text}
              </li>
            ))}
          </ul>
          <p>
            Alguns desses serviços podem guardar ou processar dados fora do Brasil. Também podemos compartilhar dados quando a lei ou uma
            ordem judicial exigir.
          </p>
        </Section>

        <Section title="Cookies">
          <p>
            Usamos apenas o necessário para o site funcionar: cookies para manter você conectado à sua conta e o armazenamento do navegador
            para lembrar sua sacola e seu último pedido. Não usamos cookies de publicidade nem de análise de audiência. O Mercado Pago tem a
            própria política de cookies na página de pagamento.
          </p>
        </Section>

        <Section title="Por quanto tempo guardamos">
          <ul className={list}>
            <li>
              <strong>Conta:</strong> enquanto ela existir. Você pode pedir a exclusão quando quiser.
            </li>
            <li>
              <strong>Pedidos:</strong> por 5 anos após a compra, ou por mais tempo se a lei exigir.
            </li>
          </ul>
        </Section>

        <Section title="Seus direitos">
          <p>Você pode, a qualquer momento e sem custo:</p>
          <ul className={list}>
            <li>confirmar se temos dados seus e pedir uma cópia;</li>
            <li>corrigir dados errados ou desatualizados;</li>
            <li>pedir a exclusão dos dados que não precisamos guardar por lei;</li>
            <li>saber com quem compartilhamos e se opor a algum uso.</li>
          </ul>
          <p>
            Escreva para {email}. Respondemos em até 15 dias e podemos pedir uma confirmação de identidade, para proteger você. Se a
            resposta não resolver, você também pode procurar a Autoridade Nacional de Proteção de Dados (ANPD).
          </p>
        </Section>

        <Section title="Segurança">
          <p>
            O site usa conexão criptografada, e o acesso aos dados dos pedidos é restrito a quem precisa deles para atender você. Nenhum
            sistema é totalmente imune a falhas. Se algum incidente puder prejudicar você, vamos avisar, como manda a lei.
          </p>
        </Section>

        <Section title="Mudanças nesta política">
          <p>Se algo mudar, publicamos a nova versão nesta página, com a data de atualização no topo.</p>
        </Section>
      </div>
    </Container>
  );
}
