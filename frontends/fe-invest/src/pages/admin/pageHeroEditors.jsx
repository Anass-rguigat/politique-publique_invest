import {
  Building2,
  Banknote,
  FileText,
  Laptop,
  Globe,
} from "lucide-react";
import PageHeroEditorPage, { buildKickerPreview, buildSimplePreview } from "./PageHeroEditorPage";
import DesktopPreviewFrame from "./DesktopPreviewFrame";
import InfraHeroSection from "../../features/carte-interactive/components/HeroSection";
import FinancementHeroSection from "../../features/financement-fiscalite/components/HeroSection";
import ReglementationHeroSection from "../../features/reglementations/components/HeroSection";
import EserviceHeroSection from "../../features/e-services/components/HeroSection";
import AccordsHeroSection from "../../features/accords-conventions/components/HeroSection";
import CharteHeroSection from "../../features/simulateur-charte/components/HeroSection";
import TpmeHeroSection from "../../features/simulateur-tpme/components/HeroSection";

const noop = () => {};

function LightPageChrome({ children, maxWidth = 1360 }) {
  return (
    <div
      style={{
        background: "#fff",
        color: "#0f172a",
        fontFamily: "'DM Sans',sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          zIndex: 1,
          maxWidth,
          margin: "0 auto",
          padding: "0 clamp(1rem,5vw,3.5rem)",
        }}
      >
        {children}
      </div>
    </div>
  );
}

function DesktopLightPreview({ children, maxWidth }) {
  return (
    <DesktopPreviewFrame>
      <LightPageChrome maxWidth={maxWidth}>{children}</LightPageChrome>
    </DesktopPreviewFrame>
  );
}

export function InfrastructureHeroPage() {
  return (
    <PageHeroEditorPage
      pageType="HERO_INFRASTRUCTURE"
      headerTitle="Infrastructures — Hero section"
      headerDescription={{
        edit: "Modifiez le contenu et vérifiez l'aperçu avant publication.",
        create: "Configurez la hero section de la page infrastructures.",
      }}
      Icon={Building2}
      PreviewComponent={InfraHeroSection}
      toPreviewData={buildSimplePreview}
      previewFrameClass="cms-hero-preview-frame--infra"
    />
  );
}

export function FinancementFiscaliteHeroPage() {
  return (
    <PageHeroEditorPage
      pageType="HERO_FINANCEMENT"
      headerTitle="Financement & fiscalité — Hero section"
      headerDescription={{
        edit: "Modifiez le contenu et vérifiez l'aperçu avant publication.",
        create: "Configurez la hero section de la page financement & fiscalité.",
      }}
      Icon={Banknote}
      PreviewComponent={(props) => (
        <DesktopLightPreview>
          <FinancementHeroSection {...props} />
        </DesktopLightPreview>
      )}
      toPreviewData={(form) => buildKickerPreview(form, { maxStats: 3, accentKey: "label4" })}
      maxStats={3}
      showKicker
      showAccent
      accentKey="label4"
      accentLabel="Mot en couleur (titre)"
      placeholders={{
        kicker: "Guide complet",
        title: "Financement et",
        accent: "Fiscalité",
        description: "Produits bancaires, cadre fiscal, incitations…",
      }}
      previewFrameClass="cms-hero-preview-frame--light cms-hero-preview-frame--desktop-fit"
    />
  );
}

/** @deprecated use FinancementFiscaliteHeroPage */
export const FinancementHeroPage = FinancementFiscaliteHeroPage;

export function ReglementationHeroPage() {
  return (
    <PageHeroEditorPage
      pageType="HERO_REGLEMENTATION"
      headerTitle="Réglementation — Hero section"
      headerDescription={{
        edit: "Modifiez le contenu et vérifiez l'aperçu avant publication.",
        create: "Configurez la hero section de la page réglementation.",
      }}
      Icon={FileText}
      PreviewComponent={(props) => (
        <DesktopLightPreview>
          <ReglementationHeroSection {...props} />
        </DesktopLightPreview>
      )}
      toPreviewData={(form) => buildKickerPreview(form, { accentKey: "label1" })}
      showKicker
      showAccent
      accentLabel="Mot en couleur (titre)"
      placeholders={{
        kicker: "Écosystème · Maroc",
        title: "Procédures &",
        accent: "Réglementation",
        description: "Le Maroc offre un environnement favorable…",
      }}
      previewFrameClass="cms-hero-preview-frame--light cms-hero-preview-frame--desktop-fit"
    />
  );
}

export function EserviceHeroPage() {
  return (
    <PageHeroEditorPage
      pageType="HERO_ESERVICE"
      headerTitle="E-services — Hero section"
      headerDescription={{
        edit: "Modifiez le contenu et vérifiez l'aperçu avant publication.",
        create: "Configurez la hero section de la page e-services.",
      }}
      Icon={Laptop}
      PreviewComponent={(props) => (
        <DesktopLightPreview>
          <EserviceHeroSection {...props} />
        </DesktopLightPreview>
      )}
      toPreviewData={(form) => buildKickerPreview(form, { accentKey: "label1" })}
      showKicker
      showAccent
      accentLabel="Suite du titre (en couleur)"
      placeholders={{
        kicker: "Portail Officiel · Services Numériques du Maroc",
        title: "Toutes vos démarches en ligne,",
        accent: "en un seul endroit",
        description: "Retrouvez facilement tous les services administratifs…",
      }}
      previewFrameClass="cms-hero-preview-frame--light cms-hero-preview-frame--desktop-fit"
    />
  );
}

export function AccordsHeroPage() {
  return (
    <PageHeroEditorPage
      pageType="ACCORDS_PAGE"
      headerTitle="Accords — Hero section"
      headerDescription={{
        edit: "Modifiez le contenu et vérifiez l'aperçu avant publication.",
        create: "Configurez la hero section de la page accords.",
      }}
      Icon={Globe}
      PreviewComponent={(props) => (
        <DesktopLightPreview>
          <AccordsHeroSection {...props} statsLoading={false} onRefresh={noop} />
        </DesktopLightPreview>
      )}
      toPreviewData={(form) => buildKickerPreview(form, { accentKey: "label1" })}
      showKicker
      showAccent
      accentLabel="Ligne titre accent (vert)"
      placeholders={{
        kicker: "Programmes & Incitations · Royaume du Maroc",
        title: "Accords & Conventions",
        accent: "Internationaux",
        description: "Grâce à une politique d'ouverture affirmée…",
      }}
      previewFrameClass="cms-hero-preview-frame--light cms-hero-preview-frame--desktop-fit"
    />
  );
}

export function SimulateurCharteHeroPage() {
  return (
    <PageHeroEditorPage
      pageType="HERO_CHARTE"
      headerTitle="Simulateur Charte — Hero section"
      headerDescription={{
        edit: "Modifiez le contenu et vérifiez l'aperçu avant publication.",
        create: "Configurez la hero section du simulateur Charte d'investissement.",
      }}
      Icon={Banknote}
      PreviewComponent={(props) => (
        <DesktopLightPreview>
          <CharteHeroSection {...props} />
        </DesktopLightPreview>
      )}
      toPreviewData={(form) => buildKickerPreview(form, { accentKey: "label1" })}
      showKicker
      showAccent
      accentLabel="Ligne titre accent (vert)"
      placeholders={{
        kicker: "Charte de l'Investissement · Royaume du Maroc",
        title: "Simulateur de la",
        accent: "Charte d'Investissement",
        description: "Ce service permet de calculer la prime à l'investissement…",
      }}
      previewFrameClass="cms-hero-preview-frame--light cms-hero-preview-frame--desktop-fit"
    />
  );
}

export function SimulateurTpmeHeroPage() {
  return (
    <PageHeroEditorPage
      pageType="HERO_TPME"
      headerTitle="Simulateur TPME — Hero section"
      headerDescription={{
        edit: "Modifiez le contenu et vérifiez l'aperçu avant publication.",
        create: "Configurez la hero section du simulateur TPME.",
      }}
      Icon={Banknote}
      PreviewComponent={(props) => (
        <DesktopLightPreview>
          <TpmeHeroSection {...props} />
        </DesktopLightPreview>
      )}
      toPreviewData={(form) => buildKickerPreview(form, { accentKey: "label1" })}
      showKicker
      showAccent
      accentLabel="Ligne titre accent (vert)"
      placeholders={{
        kicker: "Dispositif TPME · Royaume du Maroc",
        title: "Simulateur — Prime",
        accent: "d'Investissement TPME",
        description: "Ce service permet de calculer la prime TPME…",
      }}
      previewFrameClass="cms-hero-preview-frame--light cms-hero-preview-frame--desktop-fit"
    />
  );
}
