/**
 * SimulateurJuridique.jsx — fully responsive (desktop + mobile)
 * All CSS uses clamp() and media queries. No fixed pixel widths that
 * break on small screens.
 */

import { useState, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import {
  ArrowLeft, ArrowRight, RotateCcw,
  Users, TrendingUp, BarChart2, Scale, Building2, Link2,
} from "lucide-react";
import { post } from "../../api/client";
import { SIMULATEUR_CALCULATE } from "../../api/endpoints";

const GREEN      = "#006233";
const GREEN_DIM  = "rgba(0,98,51,0.18)";
const GREEN_SOFT = "rgba(0,98,51,0.08)";
const DARK       = "#0f172a";
const BG         = "#ffffff";

const STEPS = [
  { key: "createur",       label: "Souhaitez-vous créer ?",                              Icon: Users,      options: [{ value: "Seul", desc: "Je lance mon projet en solo" }, { value: "Plusieurs", desc: "Nous sommes plusieurs associés" }] },
  { key: "lucratif",       label: "Votre activité est-elle à but lucratif ?",             Icon: TrendingUp, options: [{ value: "Oui", desc: "Je souhaite générer des bénéfices" }, { value: "Non", desc: "But non lucratif ou d'intérêt commun" }] },
  { key: "investissement", label: "Volume d'investissement prévu ?",                      Icon: BarChart2,  options: [{ value: "< 5000 Dirhams", desc: "Projet léger, faible capital" }, { value: "Entre 5 000 et 50 000 Dirhams", desc: "Petite structure" }, { value: "Entre 50 000 et 100 000 Dirhams", desc: "Investissement modéré" }, { value: "Entre 100 000 et 200 000 Dirhams", desc: "Investissement significatif" }, { value: "Supérieur à 200 000 Dirhams", desc: "Grande capitalisation" }] },
  { key: "liberale",       label: "S'agit-il d'une activité libérale ?",                 Icon: Scale,      options: [{ value: "Oui", desc: "Profession intellectuelle indépendante" }, { value: "Non", desc: "Activité commerciale, industrielle ou autre" }] },
  { key: "activite",       label: "Quelle sera l'activité de votre entreprise ?",        Icon: Building2,  options: [] },
  { key: "associer_capital", label: "Souhaitez-vous associer capital et patrimoine ?",   Icon: Link2,      options: [{ value: "Oui", desc: "Mon patrimoine personnel est impliqué" }, { value: "Non", desc: "Je sépare patrimoine personnel et professionnel" }] },
];

const ACTIVITE_OPTIONS = {
  Oui: [{ value: "Service", desc: "Consulting, IT, formation…" }, { value: "Commerce", desc: "Vente, distribution…" }, { value: "Profession libérale (médecin...)", desc: "Médecin, avocat, architecte…" }, { value: "Profession réglementée (notaire...)", desc: "Notaire, expert-comptable…" }, { value: "Autre", desc: "Activité non listée" }],
  Non: [{ value: "Service", desc: "Consulting, IT, formation…" }, { value: "Commerce", desc: "Vente, distribution…" }, { value: "Autre", desc: "Activité non listée" }],
};

function resolveOptions(step, answers) {
  if (step.key !== "activite") return step.options;
  return ACTIVITE_OPTIONS[answers.liberale] ?? ACTIVITE_OPTIONS.Non;
}

const INV_BAS = new Set(["< 5000 Dirhams", "Entre 5 000 et 50 000 Dirhams", "Entre 50 000 et 100 000 Dirhams"]);

function calculerForme({ createur, lucratif, investissement, liberale, associer_capital }) {
  if (createur === "Plusieurs") {
    if (lucratif === "Non") return "Association / Coopérative";
    return associer_capital === "Oui" ? "Société en nom collectif (SNC)" : 'Société à responsabilité limitée "SARL"';
  }
  if (lucratif === "Non") return "Aucune forme juridique ne correspond";
  if (associer_capital === "Non") return 'Société à Responsabilité Limitée à Associé Unique "SARL AU"';
  if (liberale === "Oui" || INV_BAS.has(investissement)) return 'Auto entrepreneur "AE"';
  return "Entreprise individuelle";
}

const DESCRIPTIONS = {
  'Auto entrepreneur "AE"': "L'auto-entrepreneur est toute personne physique qui exerce, à titre individuel, une activité industrielle, commerciale ou artisanale ou prestataire de services dont le chiffre d'affaires annuel ne dépasse pas : 500 000 MAD pour les activités commerciales ; 200 000 MAD pour les prestations de services.",
  "Entreprise individuelle": "L'entreprise individuelle est exploitée en nom personnel par une personne physique. Simple à créer, sans mise de fonds minimale obligatoire, elle permet à l'entrepreneur d'être seul maître à bord.",
  'Société à Responsabilité Limitée à Associé Unique "SARL AU"': "Une SARL avec un seul associé qui détient 100 % des parts et 100 % des bénéfices, tout en bénéficiant d'une responsabilité limitée à ses apports.",
  "Société en nom collectif (SNC)": "Société de personnes où les associés sont responsables indéfiniment et solidairement des dettes sociales. Les parts ne sont pas librement cessibles.",
  'Société à responsabilité limitée "SARL"': "La forme juridique la plus répandue au Maroc pour exercer une activité commerciale à plusieurs associés. Responsabilité limitée aux apports, capital minimum de 1 MAD.",
  "Association / Coopérative": "Structure collective créée dans un but non lucratif ou d'intérêt commun, sans partage de bénéfices.",
  "Aucune forme juridique ne correspond": "",
};

const RS = {
  'Auto entrepreneur "AE"':                                       { tag: "Statut",    c: "#0369a1", bg: "rgba(14,165,233,0.07)",  b: "rgba(14,165,233,0.22)" },
  "Entreprise individuelle":                                      { tag: "Statut",    c: "#0369a1", bg: "rgba(14,165,233,0.07)",  b: "rgba(14,165,233,0.22)" },
  'Société à Responsabilité Limitée à Associé Unique "SARL AU"': { tag: "Société",   c: GREEN,     bg: GREEN_SOFT,               b: GREEN_DIM               },
  "Société en nom collectif (SNC)":                               { tag: "Société",   c: "#92400e", bg: "rgba(180,83,9,0.07)",   b: "rgba(180,83,9,0.22)"   },
  'Société à responsabilité limitée "SARL"':                     { tag: "Société",   c: GREEN,     bg: GREEN_SOFT,               b: GREEN_DIM               },
  "Association / Coopérative":                                    { tag: "Structure", c: "#6d28d9", bg: "rgba(139,92,246,0.07)", b: "rgba(139,92,246,0.22)" },
  "Aucune forme juridique ne correspond":                         { tag: "Résultat",  c: "#dc2626", bg: "rgba(239,68,68,0.06)",  b: "rgba(239,68,68,0.16)"  },
};

const SLIDE = {
  enter:  d => ({ x: d > 0 ?  36 : -36, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:   d => ({ x: d > 0 ? -36 :  36, opacity: 0 }),
};

const LOCAL_CSS = `
@keyframes sj-spin { to { transform: rotate(360deg); } }

/* Simulator card inner padding responsive */
.sj-inner { padding: clamp(16px,3vw,32px); }

/* Option buttons full-width, comfortable on mobile */
.sj-option-btn {
  display:flex;align-items:flex-start;gap:12px;
  padding:clamp(10px,1.5vw,16px) clamp(12px,2vw,18px);
  border-radius:14px;
  border:1px solid rgba(0,0,0,0.07);background:#ffffff;
  transition:border-color .22s,background .22s,transform .18s;
  cursor:pointer;text-align:left;width:100%;box-sizing:border-box;
}
.sj-option-btn:hover{border-color:rgba(0,98,51,0.3);background:rgba(0,98,51,0.03);transform:translateX(3px);}

/* Recap rows */
.sj-recap-row {
  display:flex;align-items:center;gap:12px;
  padding:clamp(9px,1.4vw,11px) clamp(14px,2.5vw,20px);
  border-bottom:1px solid rgba(0,0,0,0.055);
  transition:background .16s;
}
.sj-recap-row:last-child{border-bottom:none;}
.sj-recap-row:hover{background:#f8fafc;}

/* Step dots — hide labels on very small screens */
@media(max-width:360px){
  .sj-step-dot span { display:none; }
}
`;

function Kicker({ text, iv }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={iv ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: .55, ease: [.22, 1, .36, 1] }}
      style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 14 }}
    >
      <div style={{ position: "relative", width: 46, height: 1, overflow: "hidden", flexShrink: 0 }}>
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right,transparent,rgba(0,98,51,.32))" }} />
        <div className="rgl-scan" style={{ position: "absolute", left: 0, right: 0, height: "100%", background: "linear-gradient(to right,transparent,#006233,transparent)" }} />
      </div>
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(9px,1vw,10px)", fontWeight: 600, letterSpacing: "0.32em", textTransform: "uppercase", color: DARK }}>
        {text}
      </span>
    </motion.div>
  );
}

function ProgressBar({ step, total, done }) {
  const pct = done ? 100 : Math.round((step / total) * 100);
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(15,23,42,0.4)" }}>
          {done ? "Résultat" : `Étape ${step + 1} / ${total}`}
        </span>
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, color: GREEN }}>{pct}%</span>
      </div>
      <div style={{ height: 3, borderRadius: 4, background: "rgba(0,0,0,0.07)", overflow: "hidden", marginBottom: 14 }}>
        <motion.div
          style={{ height: "100%", borderRadius: 4, background: `linear-gradient(to right,${GREEN},#00a050)` }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: .4, ease: [.16, 1, .3, 1] }}
        />
      </div>
      {/* Step dots — scrollable row on very small screens */}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 4, overflowX: "auto" }}>
        {Array.from({ length: total }, (_, i) => {
          const isDone   = done || i < step;
          const isActive = !done && i === step;
          return (
            <div key={i} className="sj-step-dot" style={{
              width: "clamp(22px,4vw,26px)", height: "clamp(22px,4vw,26px)", borderRadius: "50%",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(8px,1vw,9.5px)", fontWeight: 700,
              transition: "all .25s",
              background: isDone ? GREEN : isActive ? BG : "rgba(0,0,0,0.05)",
              color:      isDone ? "#fff" : isActive ? GREEN : "rgba(0,0,0,0.25)",
              border:     (isDone || isActive) ? `2px solid ${GREEN}` : "2px solid transparent",
              boxShadow:  isActive ? `0 0 0 3px ${GREEN_SOFT}` : "none",
            }}>
              {isDone ? "✓" : i + 1}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Option({ opt, index, onClick }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: .28, ease: [.16, 1, .3, 1] }}
    >
      <button onClick={() => onClick(opt.value)} className="sj-option-btn">
        <div style={{ width: 5, height: 5, borderRadius: "50%", background: GREEN, flexShrink: 0, marginTop: 6 }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(12px,1.2vw,13.5px)", fontWeight: 600, lineHeight: 1.45, color: DARK, margin: 0 }}>{opt.value}</p>
          {opt.desc && (
            <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(11px,1vw,11.5px)", color: "rgba(15,23,42,0.56)", lineHeight: 1.62, marginTop: 2, display: "block", textAlign: "justify", textWrap: "pretty", overflowWrap: "anywhere", hyphens: "auto" }}>
              {opt.desc}
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexShrink: 0 }}>
          <span style={{ width: 10, height: 1, background: `linear-gradient(to right,${GREEN},transparent)`, display: "inline-block" }} />
          <ArrowRight size={9} strokeWidth={2.5} style={{ color: GREEN }} />
        </div>
      </button>
    </motion.div>
  );
}

function ResultView({ resultat, description, answers, onReset }) {
  const isNone = resultat === "Aucune forme juridique ne correspond";
  const s = RS[resultat] ?? RS["Aucune forme juridique ne correspond"];

  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5, ease: [.16, 1, .3, 1] }}>
      {/* Kicker */}
      <div style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 14 }}>
        <div style={{ position: "relative", width: 46, height: 1, overflow: "hidden", flexShrink: 0 }}>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(to right,transparent,rgba(0,98,51,.32))" }} />
          <div className="rgl-scan" style={{ position: "absolute", left: 0, right: 0, height: "100%", background: "linear-gradient(to right,transparent,#006233,transparent)" }} />
        </div>
        <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(9px,1vw,10px)", fontWeight: 600, letterSpacing: "0.32em", textTransform: "uppercase", color: DARK }}>
          {isNone ? "Résultat de l'analyse" : "Forme juridique recommandée"}
        </span>
      </div>

      {/* Result card */}
      <div style={{ display: "flex", alignItems: "flex-start", gap: 14, padding: "clamp(12px,2vw,16px) clamp(14px,2.5vw,18px)", borderRadius: 14, border: `1px solid ${s.b}`, background: s.bg, marginBottom: 14, flexWrap: "wrap" }}>
        <span className="rgl-pulse" style={{ width: 8, height: 8, borderRadius: "50%", background: s.c, flexShrink: 0, marginTop: 5, display: "block" }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: `${s.c}99`, display: "block", marginBottom: 5 }}>{s.tag}</span>
          <div style={{ fontFamily: "'Cormorant Garamond',serif", fontSize: "clamp(1rem,1.55vw,1.3rem)", fontWeight: 600, color: s.c, lineHeight: 1.3, marginBottom: description ? 10 : 0 }}>{resultat}</div>
          {description && <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(11.5px,1vw,12.5px)", color: "rgba(15,23,42,0.9)", lineHeight: 1.8, margin: 0, textAlign: "justify", textWrap: "pretty", overflowWrap: "anywhere", hyphens: "auto" }}>{description}</p>}
        </div>
        <span style={{ padding: "3px 10px", borderRadius: 100, fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", background: `${s.c}14`, color: s.c, border: `1px solid ${s.b}`, flexShrink: 0, alignSelf: "flex-start" }}>
          {isNone ? "Aucun" : "Recommandé"}
        </span>
      </div>

      {/* Recap */}
      <div style={{ border: "1px solid rgba(0,0,0,0.09)", borderRadius: 14, overflow: "hidden", marginBottom: 18 }}>
        <div style={{ padding: "10px 20px", borderBottom: "1px solid rgba(0,0,0,0.07)", background: "#f8fafc" }}>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(15,23,42,0.4)" }}>Vos réponses</span>
        </div>
        {STEPS.map((st) => {
          const val = answers[st.key];
          if (!val) return null;
          return (
            <div key={st.key} className="sj-recap-row">
              <div style={{ width: 28, height: 28, borderRadius: 8, background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <st.Icon size={12} style={{ color: GREEN }} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(9px,1vw,10px)", color: "rgba(15,23,42,0.45)", lineHeight: 1.3 }}>{st.label}</div>
                <p style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(12px,1.2vw,13.5px)", fontWeight: 600, lineHeight: 1.45, color: DARK, margin: 0 }}>{val}</p>
              </div>
              <div style={{ width: 5, height: 5, borderRadius: "50%", background: GREEN, flexShrink: 0 }} />
            </div>
          );
        })}
      </div>

      <button onClick={onReset} className="rgl-tab active" style={{ display: "inline-flex", alignItems: "center", gap: 7 }}>
        <RotateCcw size={11} /> Recommencer
      </button>
    </motion.div>
  );
}

export function SimulateurJuridique() {
  const [step,    setStep]    = useState(0);
  const [answers, setAnswers] = useState({});
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [dir,     setDir]     = useState(1);

  const stepDef = STEPS[step];
  const opts    = resolveOptions(stepDef, answers);

  const fallback = (ans) => {
    const resultat = calculerForme(ans);
    setResult({ resultat, description: DESCRIPTIONS[resultat] ?? "" });
  };

  const submit = async (ans) => {
    setLoading(true);
    try {
      const data = await post(SIMULATEUR_CALCULATE, ans);
      const resultat = data?.resultat || data?.recommendation;
      if (!resultat || typeof resultat !== "string") {
        fallback(ans);
        return;
      }
      setResult({
        resultat,
        description: data.description ?? DESCRIPTIONS[resultat] ?? "",
      });
    } catch {
      fallback(ans);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = (value) => {
    const next = { ...answers, [stepDef.key]: value };
    if (stepDef.key === "liberale") { delete next.activite; delete next.associer_capital; }
    setAnswers(next);
    if (step < STEPS.length - 1) { setDir(1); setStep(s => s + 1); }
    else submit(next);
  };

  const handleBack = () => {
    if (step === 0) return;
    const next = { ...answers };
    delete next[stepDef.key];
    setAnswers(next); setDir(-1); setStep(s => s - 1); setResult(null);
  };

  const handleReset = () => { setStep(0); setAnswers({}); setResult(null); setDir(1); };

  return (
    <>
      <style>{LOCAL_CSS}</style>
      <div className="sj-inner">
        {/* Card header */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
            <Building2 size={15} style={{ color: GREEN }} />
          </div>
          <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(8.5px,1vw,9.5px)", fontWeight: 700, letterSpacing: "0.28em", textTransform: "uppercase", color: DARK }}>
            Simulateur · Forme juridique
          </span>
        </div>

        <ProgressBar step={step} total={STEPS.length} done={!!result} />

        <div style={{ height: 1, background: "linear-gradient(to right,transparent,rgba(0,98,51,0.15),transparent)", margin: "0 0 20px" }} />

        {result ? (
          <ResultView resultat={result.resultat} description={result.description} answers={answers} onReset={handleReset} />
        ) : (
          <>
            <AnimatePresence custom={dir} mode="wait">
              <motion.div key={step} custom={dir} variants={SLIDE} initial="enter" animate="center" exit="exit" transition={{ duration: .28, ease: [.16, 1, .3, 1] }}>
                {/* Question header */}
                <div style={{ marginBottom: 16 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <div style={{ width: 30, height: 30, borderRadius: 8, background: GREEN_SOFT, border: `1px solid ${GREEN_DIM}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      <stepDef.Icon size={13} style={{ color: GREEN }} />
                    </div>
                    <h3 style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(12px,1.4vw,14.5px)", fontWeight: 600, lineHeight: 1.25, letterSpacing: "-0.01em", color: DARK, margin: 0 }}>
                      {stepDef.label}
                    </h3>
                  </div>
                  <div style={{ height: 1, background: `linear-gradient(to right,${GREEN_DIM},transparent)` }} />
                </div>

                {/* Options */}
                <div style={{ display: "flex", flexDirection: "column", gap: 7, marginBottom: 22 }}>
                  {opts.map((opt, i) => <Option key={opt.value} opt={opt} index={i} onClick={handleSelect} />)}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <button
                onClick={handleBack} disabled={step === 0}
                className="rgl-arrow-btn"
                style={{ opacity: step === 0 ? .3 : 1, cursor: step === 0 ? "not-allowed" : "pointer" }}
                aria-label="Précédent"
              >
                <ArrowLeft size={16} strokeWidth={2} />
              </button>

              <span style={{ padding: "3px 12px", borderRadius: 100, fontFamily: "'DM Sans',sans-serif", fontSize: 9, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", background: GREEN_SOFT, color: GREEN, border: `1px solid ${GREEN_DIM}` }}>
                {step + 1} / {STEPS.length}
              </span>

              {loading ? (
                <div style={{ display: "flex", alignItems: "center", gap: 7, fontFamily: "'DM Sans',sans-serif", fontSize: 11, fontWeight: 600, color: GREEN }}>
                  <span style={{ width: 14, height: 14, border: `2px solid ${GREEN_DIM}`, borderTop: `2px solid ${GREEN}`, borderRadius: "50%", display: "inline-block", animation: "sj-spin .7s linear infinite", flexShrink: 0 }} />
                  Analyse…
                </div>
              ) : <div style={{ width: "clamp(32px,5vw,40px)" }} />}
            </div>
          </>
        )}
      </div>
    </>
  );
}

export default function SimulateurJuridiqueSection() {
  const ref = useRef(null);
  const iv  = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section
      ref={ref}
      style={{ background: BG, position: "relative", overflow: "hidden", padding: "clamp(3.5rem,7vw,6rem) 0 clamp(2rem,4vw,4rem)" }}
    >
      <div className="rgl-noise" />
      <div style={{ position: "relative", zIndex: 1, maxWidth: "1360px", margin: "0 auto", padding: "0 clamp(1.25rem,5vw,3.5rem)" }}>

        {/* Section header */}
        <div style={{ marginBottom: "clamp(1.5rem,4vw,3rem)" }}>
          <Kicker text="Simulateur" iv={iv} />
          <motion.h2
            initial={{ opacity: 0, y: 22 }}
            animate={iv ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: .78, delay: .08, ease: [.16, 1, .3, 1] }}
            style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(1.4rem,3.2vw,2.5rem)", fontWeight: 600, lineHeight: 1.2, letterSpacing: "-0.02em", color: DARK, margin: 0 }}
          >
            Simulateur de <span style={{ color: GREEN, fontWeight: 600 }}>forme juridique</span>
          </motion.h2>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={iv ? { scaleX: 1 } : {}}
            transition={{ duration: .55, delay: .24, ease: [.22, 1, .36, 1] }}
            style={{ height: 1, width: 52, marginTop: 18, background: `linear-gradient(to right,${GREEN},transparent)`, transformOrigin: "left" }}
          />
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={iv ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: .7, delay: .18, ease: [.22, 1, .36, 1] }}
            style={{ fontFamily: "'DM Sans',sans-serif", fontSize: "clamp(13px,1.4vw,16px)", fontWeight: 400, lineHeight: 1.8, color: "rgba(15,23,42,0.9)", maxWidth: 600, textAlign: "justify", textWrap: "pretty", overflowWrap: "anywhere", hyphens: "auto", marginTop: 20 }}
          >
            Répondez à quelques questions et découvrez la structure juridique la mieux adaptée à votre projet.
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={iv ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: .75, delay: .15, ease: [.16, 1, .3, 1] }}
        >
          <div className="rgl-sim-card">
            <SimulateurJuridique />
          </div>
        </motion.div>
      </div>
    </section>
  );
}