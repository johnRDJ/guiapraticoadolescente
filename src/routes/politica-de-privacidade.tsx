import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { canTrack, onConsentChange, readChoice } from "@/lib/consent";
import { META_PIXEL_ID } from "@/lib/meta-pixel";
import {
  PRIVACY_NOTICE_VERSION,
  readConsentAuditRecords,
  recordAdvertisingRefusal,
} from "@/lib/privacy-consent-record";
import { SalesFooter } from "@/components/sales-footer";

export const Route = createFileRoute("/politica-de-privacidade")({
  head: () => ({
    meta: [
      { title: "Política de Privacidade | Adolescente na Prática" },
      {
        name: "description",
        content:
          "Saiba quais dados de navegação são compartilhados, como funciona o Meta Pixel e como desativar o rastreamento de publicidade.",
      },
      { property: "og:title", content: "Política de Privacidade | Adolescente na Prática" },
      {
        property: "og:description",
        content:
          "Informações sobre privacidade, cookies, plataformas receptoras e desativação de rastreamento de publicidade.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PoliticaDePrivacidade,
});

type AdTrackingStatus = "checking" | "gpc" | "refused" | "region-blocked" | "active";

function PoliticaDePrivacidade() {
  const [status, setStatus] = useState<AdTrackingStatus>("checking");
  const [refusedAt, setRefusedAt] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;

    const refreshStatus = async () => {
      const gpc =
        typeof navigator !== "undefined" &&
        (navigator as unknown as { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
      const records = readConsentAuditRecords();
      const latestRecord = records[records.length - 1];
      if (!cancelled) setRefusedAt(latestRecord ? latestRecord.at : null);

      if (gpc) {
        if (!cancelled) setStatus("gpc");
        return;
      }
      if (readChoice("advertising") === "denied") {
        if (!cancelled) setStatus("refused");
        return;
      }
      const permitted = await canTrack("advertising");
      if (!cancelled) setStatus(permitted ? "active" : "region-blocked");
    };

    void refreshStatus();
    const unsubscribe = onConsentChange(() => {
      void refreshStatus();
    });
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  const handleRefuseAdvertising = () => {
    const entry = recordAdvertisingRefusal();
    setRefusedAt(entry.at);
    setStatus("refused");
  };

  return (
    <div className="privacy-shell">
      <main className="privacy-page">
        <Link to="/" className="privacy-back" suppressHydrationWarning>
          ← Voltar para a página do guia
        </Link>

        <article className="privacy-card">
          <header className="privacy-header">
            <h1>Política de Privacidade</h1>
            <p>
              Adolescente na Prática — Annie Vasconcelos · Versão do aviso: {PRIVACY_NOTICE_VERSION}
            </p>
          </header>

          <section className="privacy-section">
            <h2>1. Dados coletados e compartilhados</h2>
            <p>
              Ao navegar por este site, podem ser coletados dados técnicos de navegação — como URL
              visitada, evento de visualização de página (PageView), tipo de navegador/dispositivo,
              parâmetros de origem de campanha e cookies de publicidade (como <code>_fbp</code> e{" "}
              <code>_fbc</code>) quando o rastreamento de publicidade está permitido.
            </p>
          </section>

          <section className="privacy-section">
            <h2>2. Plataformas receptoras e finalidades</h2>
            <ul>
              <li>
                <strong>Meta Platforms (Meta Pixel {META_PIXEL_ID}):</strong> medição de visitas às
                páginas (PageView), avaliação de desempenho e otimização de campanhas de anúncios.
              </li>
              <li>
                <strong>Lovable:</strong> medição agregada de visitas e cliques para funcionamento e
                melhoria do site, incluindo cookie estritamente necessário da hospedagem.
              </li>
              <li>
                <strong>UTMify:</strong> leitura de parâmetros de origem de campanha (UTMs) já
                configurados no site.
              </li>
              <li>
                <strong>Cakto (checkout externo):</strong> processamento do pagamento e entrega do
                guia quando você acessa a página de compra, regido pela política própria da Cakto.
              </li>
            </ul>
          </section>

          <section className="privacy-section">
            <h2>3. Regras regionais, Global Privacy Control e exclusão</h2>
            <p>
              Este site não exibe banner de cookies. Em regiões que exigem consentimento prévio
              (UE/EEE, Reino Unido, Suíça, Canadá e sempre que a localização não puder ser
              confirmada), o Meta Pixel é bloqueado automaticamente e nenhum dado é enviado à Meta.
              O sinal <strong>Global Privacy Control (GPC)</strong> do navegador também bloqueia o
              rastreamento de publicidade em qualquer país.
            </p>
            <p>
              Fora dessas regiões, o rastreamento comum de visitas pelo Meta Pixel funciona até que
              você escolha desativá-lo abaixo. A recusa passa a valer imediatamente nesta aba e nas
              demais abas abertas deste site, sem precisar recarregar a página.
            </p>
          </section>

          <section id="preferencias-de-privacidade" className="privacy-optout">
            <h2>Preferências de publicidade</h2>
            <p className="privacy-status">
              {status === "checking" && "Verificando o status do rastreamento de publicidade..."}
              {status === "gpc" &&
                "O sinal Global Privacy Control (GPC) do seu navegador está ativo. O Meta Pixel permanece bloqueado."}
              {status === "refused" &&
                `O rastreamento de publicidade está desativado neste navegador${
                  refusedAt ? ` (recusa registrada em ${new Date(refusedAt).toLocaleString("pt-BR")})` : ""
                }.`}
              {status === "region-blocked" &&
                "O Meta Pixel está bloqueado automaticamente na sua região (ou porque a região não pôde ser confirmada)."}
              {status === "active" &&
                "O rastreamento comum de publicidade (Meta Pixel) está permitido fora das regiões com exigência prévia."}
            </p>
            {status !== "gpc" && status !== "refused" && (
              <button
                type="button"
                className="privacy-optout__button"
                onClick={handleRefuseAdvertising}
              >
                Desativar cookies de publicidade
              </button>
            )}
          </section>
        </article>
      </main>
      <SalesFooter />
    </div>
  );
}