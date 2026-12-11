import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import cpAnalyticsImage from "../assets/cp-analytics.webp";
import cpEscalationImage from "../assets/cp-escalation.webp";
import cpLogsImage from "../assets/cp-logs.webp";
import cpPromptImage from "../assets/cp-prompt.webp";
import { DASHBOARD_HREF, type Locale, type ViewMode } from "../config";
import { TRANSLATIONS, type InquiryKey } from "../i18n";
import { EscalationStateMachine } from "./EscalationStateMachine";
import { MathBlock } from "./MathBlock";

interface ArchitectureViewProps {
  locale: Locale;
  onSelectView: (view: ViewMode) => void;
}

type RoleKey = "FINANCE-L3" | "ENGINEERING";

interface TraceOutcome {
  state: "ANSWERED_GROUNDED" | "DENIED_BOUNDARY_EMPTY" | "ABSTAINED_LOW_CONFIDENCE";
  matchedDocs: number;
  leafPassages: number;
  confidence: string;
  cutoffPassed: boolean;
  synthesisInvoked: boolean;
  perimeterMs: number;
  retrievalMs: number;
  resolutionMs: number;
  totalMs: number;
  answer: string;
  citation: string | null;
}

const GROUNDING_TEX = String.raw`c_{\text{eff}} = \min\!\Big(c_{\text{LLM}},\; \min_{k \in \mathcal{C}} \operatorname{score}(k)\Big) \ge \textcolor{#c95b3c}{0.60}`;

const CONTROL_PLANE_IMAGES = {
  analytics: cpAnalyticsImage,
  escalations: cpEscalationImage,
  prompts: cpPromptImage,
  audit: cpLogsImage,
} as const;

function evaluateTrace(
  role: RoleKey,
  inquiry: InquiryKey,
  locale: Locale,
): TraceOutcome {
  const t = TRANSLATIONS[locale].architecture;

  if (inquiry === "payroll") {
    if (role === "FINANCE-L3") {
      return {
        state: "ANSWERED_GROUNDED",
        matchedDocs: 1,
        leafPassages: 4,
        confidence: "0.79",
        cutoffPassed: true,
        synthesisInvoked: true,
        perimeterMs: 28,
        retrievalMs: 194,
        resolutionMs: 1260,
        totalMs: 1482,
        answer: t.tracePayrollAnswer,
        citation: t.tracePayrollCitation,
      };
    }

    return {
      state: "DENIED_BOUNDARY_EMPTY",
      matchedDocs: 0,
      leafPassages: 0,
      confidence: "0.00",
      cutoffPassed: false,
      synthesisInvoked: false,
      perimeterMs: 21,
      retrievalMs: 0,
      resolutionMs: 231,
      totalMs: 252,
      answer: t.safeNoAnswerCopy,
      citation: null,
    };
  }

  if (inquiry === "hardware") {
    return {
      state: "ANSWERED_GROUNDED",
      matchedDocs: 1,
      leafPassages: 6,
      confidence: "0.76",
      cutoffPassed: true,
      synthesisInvoked: true,
      perimeterMs: 24,
      retrievalMs: 188,
      resolutionMs: 1175,
      totalMs: 1387,
      answer: t.traceHardwareAnswer,
      citation: t.traceHardwareCitation,
    };
  }

  return {
    state: "ABSTAINED_LOW_CONFIDENCE",
    matchedDocs: 2,
    leafPassages: 3,
    confidence: "0.31",
    cutoffPassed: false,
    synthesisInvoked: false,
    perimeterMs: 23,
    retrievalMs: 204,
    resolutionMs: 45,
    totalMs: 272,
    answer: t.safeNoAnswerCopy,
    citation: null,
  };
}

export function ArchitectureView({
  locale,
  onSelectView: _onSelectView,
}: ArchitectureViewProps) {
  const t = TRANSLATIONS[locale].architecture;
  const [role, setRole] = useState<RoleKey>("FINANCE-L3");
  const [inquiryKey, setInquiryKey] = useState<InquiryKey>("payroll");
  const [activeScreen, setActiveScreen] = useState(0);
  const [prefersReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  const [meterSettled, setMeterSettled] = useState(prefersReducedMotion);
  const meterRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (meterSettled || !meterRef.current) return;
    const el = meterRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setMeterSettled(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [meterSettled]);

  const selectedScreen =
    t.controlPlaneModules[activeScreen] ?? t.controlPlaneModules[0];

  const trace = evaluateTrace(role, inquiryKey, locale);
  const confidencePct = Math.round(Number(trace.confidence) * 100);
  const numberLocale = locale === "uk" ? "uk-UA" : "en-US";

  return (
    <div className="bg-background">
      {/* Section 1: Header + 4 Architectural Invariants */}
      <section className="pt-16 pb-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-10">
            <h1 className="font-serif text-5xl sm:text-6xl tracking-[-0.02em] leading-[1.0] text-foreground">
              {t.heading}
            </h1>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-border pt-8">
            {t.invariants.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <dd className="font-mono text-2xl sm:text-3xl font-medium tracking-tight text-foreground">
                  {item.value}
                </dd>
                <dt className="font-mono text-xs text-muted-foreground leading-snug">
                  {item.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* Section 2: Pre-Inference Storage Boundary */}
      <section className="py-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-10 max-w-3xl space-y-4">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              {t.boundaryHeading}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {t.boundaryBody}
            </p>
          </div>

          <div className="border border-border bg-background">
            <div className="px-5 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-subtle">
                  {t.roleLabel}
                </span>
                <div
                  role="group"
                  aria-label={t.roleLabel}
                  className="inline-flex bg-background font-mono text-xs"
                >
                  {(["FINANCE-L3", "ENGINEERING"] as RoleKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={role === key}
                      onClick={() => setRole(key)}
                      className={`cursor-pointer mechanical-lever px-3 py-1.5 inline-flex items-center focus-visible:outline-1 focus-visible:outline-brand ${
                        role === key
                          ? "text-foreground border-b-2 border-brand"
                          : "text-muted-foreground hover:text-foreground hover:bg-panel border-b-2 border-transparent"
                      }`}
                    >
                      <span>{key}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="font-mono text-xs flex items-center gap-2">
                <span className="text-subtle">{t.stateLabel}</span>
                <span
                  className={
                    trace.cutoffPassed ? "text-foreground" : "text-brand"
                  }
                >
                  {trace.state}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-border">
                <div className="space-y-8">
                  <div className="divide-y divide-border border-t border-b border-border">
                    {t.inquiries.map((item) => {
                      const active = inquiryKey === item.key;
                      return (
                        <button
                          key={item.key}
                          type="button"
                          onClick={() => setInquiryKey(item.key)}
                          className={`cursor-pointer mechanical-lever w-full text-left px-3.5 py-3 flex items-baseline justify-between gap-4 border-l-2 focus-visible:outline-1 focus-visible:outline-brand ${
                            active
                              ? "border-brand text-foreground"
                              : "border-transparent text-muted-foreground hover:text-foreground hover:bg-panel"
                          }`}
                        >
                          <span className="text-xs sm:text-sm leading-snug">
                            {item.question}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="border-l-2 border-brand pl-4 space-y-2">
                    <div className="font-mono text-[11px]">
                      <span className="text-foreground uppercase">
                        {t.responseLabel}
                      </span>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {trace.answer}
                    </p>

                    {trace.citation ? (
                      <p className="font-mono text-xs text-foreground truncate">
                        {trace.citation}
                      </p>
                    ) : (
                      <div className="pt-1 flex flex-wrap items-center gap-2 font-mono text-[11px] text-muted-foreground">
                        <span className="px-2 py-1 border border-border-strong bg-surface text-foreground">
                          {t.yesSendToExpert}
                        </span>
                        <span className="px-2 py-1 border border-border bg-background text-muted-foreground">
                          {t.noCancel}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 min-w-0 p-6 sm:p-8 bg-background flex flex-col justify-between gap-6 font-mono text-xs">
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground pb-3 border-b border-border">
                    <span>{t.relationalVectorBoundary}</span>
                    <span
                      className={
                        trace.matchedDocs > 0 ? "text-foreground" : "text-brand"
                      }
                    >
                      {t.formatDocCount(trace.matchedDocs)} /{" "}
                      {t.formatPassageCount(trace.leafPassages)}
                    </span>
                  </div>

                  <pre className="leading-relaxed text-foreground overflow-x-auto text-[11px] sm:text-xs">
                    <code>
                      <span className="text-muted-foreground">SET LOCAL</span> hnsw.iterative_scan = relaxed_order;{"\n\n"}
                      <span className="text-muted-foreground">SELECT</span> vn.id, 1 - (vn.embedding &lt;=&gt; $q) AS score{"\n"}
                      <span className="text-muted-foreground">FROM</span> rag.vector_nodes vn{"\n"}
                      <span className="text-muted-foreground">JOIN</span> rag.document d{" "}
                      <span className="text-muted-foreground">ON</span> d.document_id = vn.document_id{"\n"}
                      <span className="text-muted-foreground">WHERE</span> d.allowed_groups{" "}
                      <span className="text-brand">&amp;&amp;</span>{" "}
                      <span className="border-b border-brand pb-0.5 text-foreground">
                        ARRAY[&apos;{role}&apos;]
                      </span>
                      {"\n"}
                      {"  "}<span className="text-muted-foreground">AND</span> vn.children_count = 0{"\n"}
                      <span className="text-muted-foreground">ORDER BY</span> vn.embedding{" "}
                      <span className="text-brand">&lt;=&gt;</span> $q{" "}
                      <span className="text-muted-foreground">LIMIT</span> 8;
                    </code>
                  </pre>

                  <div ref={meterRef} className="pt-4 border-t border-border space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">
                        {t.effectiveConfidenceLabel}
                      </span>
                      <span className="text-foreground">
                        {trace.confidence} / 1.00
                      </span>
                    </div>

                    <div className="relative h-2 bg-border">
                      <div
                        className={`h-full ${
                          trace.cutoffPassed ? "bg-foreground" : "bg-muted-foreground"
                        }`}
                        style={{
                          width: meterSettled ? `${confidencePct}%` : "0%",
                          transition: prefersReducedMotion
                            ? "none"
                            : "width 350ms cubic-bezier(0.2, 0, 0, 1)",
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 w-[2px] bg-brand"
                        style={{ left: "60%" }}
                      />
                    </div>
                  </div>
                </div>

                <p className="pt-4 border-t border-border font-mono text-[11px] text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-foreground whitespace-nowrap">
                    {trace.totalMs.toLocaleString(numberLocale)} {t.msUnit}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">
                    {t.latencyAcl} {trace.perimeterMs} {t.msUnit}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">
                    {t.latencyRetrieve} {trace.retrievalMs} {t.msUnit}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="whitespace-nowrap">
                    {trace.synthesisInvoked
                      ? t.latencySynthesis
                      : t.latencyDispatch}{" "}
                    {trace.resolutionMs.toLocaleString(numberLocale)} {t.msUnit}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: STAR — Hierarchical Vector Tree & Retrieval */}
      <section className="py-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-14 max-w-3xl space-y-4">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              {t.starHeading}
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              {t.starBody}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-12 border-t border-border pt-12">
            {t.starSteps.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between gap-6 pb-8 border-b border-border"
              >
                <div className="space-y-2.5">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-xs text-subtle">
                      {item.step}
                    </span>
                    <h3 className="text-lg font-medium tracking-tight text-foreground">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {item.body}
                  </p>
                </div>

                {item.tex ? (
                  <MathBlock tex={item.tex} />
                ) : (
                  <div className="border-l border-border pl-4 py-1 font-mono text-[11px] sm:text-xs text-foreground overflow-x-auto whitespace-nowrap">
                    {item.spec}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Deterministic Grounding & Cutoff Gate */}
      <section className="py-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-14 max-w-3xl">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              {t.groundingHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start border-t border-border pt-10">
            <ol className="lg:col-span-7 divide-y divide-border">
              {t.groundingBarriers.map((item) => (
                <li
                  key={item.step}
                  className="py-6 first:pt-0 last:pb-0 grid grid-cols-[36px_1fr] gap-4 items-baseline"
                >
                  <span className="font-mono text-xs text-subtle">
                    {item.step}
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-base font-medium text-foreground">
                      {item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="lg:col-span-5 lg:sticky lg:top-24 border-l border-border pl-6 space-y-5 font-mono text-xs">
              <div className="flex items-center justify-between text-muted-foreground pb-3 border-b border-border">
                <span>{t.groundingContract}</span>
                <span className="text-foreground">{t.groundingDeterministic}</span>
              </div>

              <MathBlock tex={GROUNDING_TEX} embedded />

              <pre className="pt-5 border-t border-border leading-relaxed text-foreground overflow-x-auto text-[11px] sm:text-xs">
                <code>
                  <span className="text-muted-foreground">temperature</span>          = 0{"\n"}
                  <span className="text-muted-foreground">context_budget_chars</span> = 24000{"\n"}
                  <span className="text-muted-foreground">min_relevance</span>        = 0.62{"\n"}
                  <span className="text-muted-foreground">min_confidence</span>       = 0.60{"\n\n"}
                  <span className="text-brand">if</span> retrieval.empty{"\n"}
                  {"  "}<span className="text-brand">or</span> unknown_chunk_id{"\n"}
                  {"  "}<span className="text-brand">or</span> c_eff &lt; 0.60{"\n"}
                  {"    "}→ suppress_answer(){"\n"}
                  {"    "}&amp; stage_escalation_draft(ttl = 900s)
                </code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Privacy-Minimal Telemetry & Two-Step Escalation */}
      <section className="py-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-14 max-w-3xl">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              {t.telemetryHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 border-t border-border lg:divide-x divide-border">
            <div className="py-10 lg:pr-12 border-b lg:border-b-0 border-border space-y-6">
              <h3 className="text-lg font-medium tracking-tight text-foreground">
                {t.telemetryLeftTitle}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t.telemetryLeftBody1}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t.telemetryLeftBody2}
              </p>
            </div>

            <div className="py-10 lg:pl-12 space-y-6">
              <h3 className="text-lg font-medium tracking-tight text-foreground">
                {t.telemetryRightTitle}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t.telemetryRightBody1}
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t.telemetryRightBody2}
              </p>

              <EscalationStateMachine locale={locale} />
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Operational Guarantees & Verification (Static 2x2 Grid) */}
      <section className="py-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-12">
          <div className="max-w-3xl">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              {t.operationalHeading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-10 border-t border-border pt-10">
            {t.operationalGuarantees.map((item) => (
              <div key={item.title} className="space-y-3">
                <h3 className="text-lg font-medium tracking-tight text-foreground">
                  {item.title}
                </h3>
                <p className="font-mono text-[11px] text-subtle">
                  {item.tag}
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7: Operator Control Plane */}
      <section className="py-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] text-foreground">
              {t.controlPlaneHeading}
            </h2>

            <a
              href={DASHBOARD_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="mechanical-lever inline-flex items-center gap-2 font-mono text-xs text-foreground hover:text-brand uppercase"
            >
              <span>{t.openLiveControlPlane}</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="border border-border bg-background">
            <div className="px-4 py-2.5 border-b border-border flex items-center justify-between gap-4 font-mono text-[11px] tracking-[0.08em] uppercase text-muted-foreground">
              <span>
                {String(activeScreen + 1).padStart(2, "0")} /{" "}
                {String(t.controlPlaneModules.length).padStart(2, "0")} ·{" "}
                <span className="text-foreground">{selectedScreen.title}</span>
              </span>
              <span className="hidden sm:inline text-subtle">
                {t.selectScreenBelow}
              </span>
            </div>
            <img
              src={CONTROL_PLANE_IMAGES[selectedScreen.id]}
              alt={selectedScreen.alt}
              className="w-full h-auto block"
            />
          </div>

          <div
            role="tablist"
            aria-label={t.controlPlaneScreensAria}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 border-t border-border"
          >
            {t.controlPlaneModules.map((item, idx) => {
              const isActive = idx === activeScreen;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActiveScreen(idx)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      const next = (idx + 1) % t.controlPlaneModules.length;
                      setActiveScreen(next);
                      tabRefs.current[next]?.focus();
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      const prev =
                        (idx - 1 + t.controlPlaneModules.length) %
                        t.controlPlaneModules.length;
                      setActiveScreen(prev);
                      tabRefs.current[prev]?.focus();
                    }
                  }}
                  className={`cursor-pointer mechanical-lever text-left px-3 -mx-3 pt-6 pb-4 -mt-px border-t-2 space-y-2 hover:bg-surface focus-visible:outline-1 focus-visible:outline-brand ${
                    isActive
                      ? "border-brand text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span className="flex items-baseline gap-2.5">
                    <span className="font-mono text-[11px] text-subtle">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-medium">{item.title}</span>
                  </span>
                  <span
                    className={`block text-xs leading-relaxed ${
                      isActive ? "text-muted-foreground" : "text-subtle"
                    }`}
                  >
                    {item.body}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
