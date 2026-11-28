import { ArrowLeft, ArrowUpRight, Minus, Plus } from "lucide-react";
import { useState } from "react";
import controlPlaneImage from "../assets/control-plane.webp";
import { DASHBOARD_HREF, type ViewMode } from "../config";
import { EscalationStateMachine } from "./EscalationStateMachine";
import { MathBlock } from "./MathBlock";

interface ArchitectureViewProps {
  onSelectView: (view: ViewMode) => void;
}

type RoleKey = "FINANCE-L3" | "ENGINEERING";
type InquiryKey = "payroll" | "hardware" | "tax";

interface TraceOutcome {
  state: "ANSWERED_GROUNDED" | "DENIED_BOUNDARY_EMPTY" | "ABSTAINED_LOW_CONFIDENCE";
  matchedDocs: number;
  leafPassages: number;
  confidence: string;
  cutoffPassed: boolean;
  synthesisInvoked: boolean;
  perimeterMs: number;
  rankMs: number;
  resolutionMs: number;
  totalMs: number;
  answer: string;
  citation: string | null;
}

const INVARIANTS = [
  { value: "0", label: "Unauthorized tokens passed to the model" },
  { value: "100%", label: "Answers bound to verified source passages" },
  { value: "0.600", label: "Dual confidence cutoff before synthesis" },
  { value: "0 bytes", label: "Question or answer text stored in telemetry" },
];

const INQUIRIES: { key: InquiryKey; code: string; question: string }[] = [
  {
    key: "payroll",
    code: "INQ-01",
    question: "What is the Q4 2026 L3 salary band and December bonus pool?",
  },
  {
    key: "hardware",
    code: "INQ-02",
    question: "How much is the remote work hardware allowance and how do I expense it?",
  },
  {
    key: "tax",
    code: "INQ-03",
    question: "Does the Q4 contractor stipend cover cross-border social tax in Portugal?",
  },
];

const GROUNDING_TEX = String.raw`c_{\text{eff}} = \min\!\Big(c_{\text{LLM}},\; \min_{k \in \mathcal{C}} \operatorname{score}(k)\Big) \ge \textcolor{#c95b3c}{0.600}`;

const STAR_STEPS: {
  step: string;
  title: string;
  body: string;
  spec?: string;
  tex?: string;
}[] = [
  {
    step: "01",
    title: "Structure-Preserving AST Parsing",
    body: "A deterministic state machine tracks fenced code blocks so # comments inside code never fracture heading levels. The tree serializes into a flat CSR array with raw float32 buffers for isolated gRPC vectorization.",
    spec: "AST → CSR flat array · raw float32 · gRPC",
  },
  {
    step: "02",
    title: "Macro / Micro Late Chunking",
    body: "Two-pass windowing embeds 7,500-token macro sections (500 overlap) for global context while keeping 100-token micro leaves for fact precision. Code blocks stay intact.",
    tex: String.raw`\vec{v}_{\text{leaf}} = \operatorname{norm}\!\Big(\operatorname{norm}(\vec{v}_{\text{CLS}}) + \operatorname{norm}\!\big(\operatorname{mean}(H_{\text{macro}}[s:e])\big)\Big)`,
  },
  {
    step: "03",
    title: "Self-Attention Centrality Pooling",
    body: "Post-order DFS aggregates headings, leaves, and child sections via a temperature-scaled self-similarity matrix (τ = 0.1). Parent vectors form at ingestion with zero model summarization calls.",
    tex: String.raw`A = M M^{\top}, \quad w = \operatorname{softmax}\!\left(\frac{\operatorname{mean}_j(A_{ij})}{\textcolor{#c95b3c}{0.1}}\right), \quad \vec{v}_{\text{parent}} = \operatorname{norm}(w^{\top} M)`,
  },
  {
    step: "04",
    title: "Dual-Trigger Auto-Merging & Zero-JOIN Reads",
    body: "Top-8 leaves promote to ACL-checked parent sections when quorum > 0.5 or parent dominance fires within Δ ≤ 0.06. Leaf text is stored once with pre-ordered child indexes for zero recursive JOINs.",
    tex: String.raw`\begin{aligned} &\left(\frac{n_{\text{active}}}{n_{\text{children}}} > \textcolor{#c95b3c}{0.5} \;\land\; s_{\text{best}} - s_{\text{parent}} \le \textcolor{#c95b3c}{0.06}\right) \\ \lor\; &\left(s_{\text{parent}} > s_{\text{best}} \;\land\; s_{\text{global}} - s_{\text{parent}} \le \textcolor{#c95b3c}{0.06}\right) \end{aligned}`,
  },
];

const GROUNDING_BARRIERS = [
  {
    step: "01",
    title: "Pre-LLM Filtering & Intact Context Budget",
    body: "Candidate nodes scoring below 0.60 are dropped before synthesis. A 24,000-character budget skips oversized chunks instead of slicing mid-sentence; an empty surviving set triggers zero model calls.",
  },
  {
    step: "02",
    title: "Prompt-Injection Isolation",
    body: "System policy explicitly designates retrieved passages as UNTRUSTED REFERENCE DATA. The question and passages are packed into a single JSON object with tools disabled and temperature locked at 0.",
  },
  {
    step: "03",
    title: "Zero-Tolerance Citation Check",
    body: "Malformed JSON, an empty citation list, or even a single chunk_id absent from the retrieved context map voids the entire response immediately.",
  },
  {
    step: "04",
    title: "Conservative Dual Confidence",
    body: "Effective confidence is capped by the minimum of the model score and the weakest cited passage. Any result below 0.600 suppresses synthesis.",
  },
];

const TELEMETRY_STORES = [
  {
    store: "diagnostics",
    data: "query_id, channel, outcome, reason_code, confidence, latency_ms, prompt_version_id",
    retention: "Permanent · 0 bytes text",
  },
  {
    store: "escalation_drafts",
    data: "query_id, question_text, citations",
    retention: "15 min TTL · purged every 60s",
  },
];

const OPERATIONAL_GUARANTEES = [
  {
    title: "Idempotent Delta Synchronization",
    tag: "SHA-256 · Fail-Closed ACL · DLT",
    body: "Expands transitive directory groups and direct grants (allowed_groups ∪ {email}), failing closed on files with no valid principals. Two-layer hash skipping reuses cached bytes when only ACLs change and advances delta links only at zero errors, while SELECT ... FOR UPDATE, manual commits, and DLT routing protect against out-of-order or malformed events.",
  },
  {
    title: "Content-Addressed Prompt Lineage",
    tag: "UUIDv5 · Secret Scrubbing · CTE",
    body: "Every system prompt and parameter set receives a deterministic UUIDv5 identifier, with recursive secret scrubbing blocking API keys before persistence. A single SQL CTE query aggregates answer rate, confidence distribution, p95 latency, and daily trends globally and per prompt version.",
  },
  {
    title: "Deterministic Evaluation & Independent RBAC Oracle",
    tag: "60-Case Golden Set · 16 Personas",
    body: "Offline evaluation runs 4 mathematical metrics (Relevance, Factual Grounding, 3-stage Citation Correctness, Safe No-Answer) across 60 golden cases—achieving 100% factual grounding and 100% citation correctness on all 40 answerable cases. A separate RBAC oracle verifies visibility across 16 personas, 4 nested group levels, breakInheritance boundaries, and prompt-injection fixtures.",
  },
  {
    title: "Isolated Fault Domains & Operator Security",
    tag: "UP/DEGRADED/DOWN · HttpOnly BFF",
    body: "Three-tier health probes mark background connector or event-bus outages as DEGRADED without interrupting synchronous query resolution. Operator tokens stay isolated in HttpOnly cookies at the BFF layer with SameSite and Origin CSRF checks, 7 granular authorities, and cross-service introspection against live operator status.",
  },
];

const CONTROL_PLANE_MODULES = [
  {
    title: "Outcome Analytics",
    body: "Single-query CTE telemetry across outcomes, confidence tiers, and p95 latency.",
  },
  {
    title: "Escalation Queue",
    body: "State-machine ticket triage with retrieved context, draft responses, and immutable status history.",
  },
  {
    title: "Prompt Lineage",
    body: "Read-only inspection of UUIDv5 prompt versions paired with their scoped production outcomes.",
  },
  {
    title: "Audit & Access",
    body: "Paginated ingestion and generation traces cross-linked to escalations, prompt versions, users, and operators.",
  },
];

function evaluateTrace(role: RoleKey, inquiry: InquiryKey): TraceOutcome {
  if (inquiry === "payroll") {
    if (role === "FINANCE-L3") {
      return {
        state: "ANSWERED_GROUNDED",
        matchedDocs: 1,
        leafPassages: 4,
        confidence: "0.900",
        cutoffPassed: true,
        synthesisInvoked: true,
        perimeterMs: 24,
        rankMs: 180,
        resolutionMs: 668,
        totalMs: 872,
        answer:
          "L3 net base pay for Q4 2026 is $4,600–$5,800/month, and the December 2026 discretionary bonus pool is $84,500 [1].",
        citation: "[1] Q4 2026 Budget & Payroll · Restricted Corpus",
      };
    }

    return {
      state: "DENIED_BOUNDARY_EMPTY",
      matchedDocs: 0,
      leafPassages: 0,
      confidence: "0.000",
      cutoffPassed: false,
      synthesisInvoked: false,
      perimeterMs: 19,
      rankMs: 0,
      resolutionMs: 231,
      totalMs: 250,
      answer:
        "Zero authorized passages matched role clearance. Synthesis was never invoked. Confirmation draft staged for accountable human review.",
      citation: null,
    };
  }

  if (inquiry === "hardware") {
    return {
      state: "ANSWERED_GROUNDED",
      matchedDocs: 1,
      leafPassages: 6,
      confidence: "0.870",
      cutoffPassed: true,
      synthesisInvoked: true,
      perimeterMs: 21,
      rankMs: 174,
      resolutionMs: 615,
      totalMs: 810,
      answer:
        "Eligible staff receive a one-time $500 allowance for ergonomic chairs, monitors, and desks (laptops and decor excluded). Submit itemized receipts through the standard expense ledger within 30 calendar days [1].",
      citation: "[1] Remote Work Hardware Policy · General Corpus",
    };
  }

  return {
    state: "ABSTAINED_LOW_CONFIDENCE",
    matchedDocs: 2,
    leafPassages: 3,
    confidence: "0.310",
    cutoffPassed: false,
    synthesisInvoked: false,
    perimeterMs: 22,
    rankMs: 196,
    resolutionMs: 42,
    totalMs: 260,
    answer:
      "Authorized corpus contained 3 adjacent passages, but maximum calibrated grounding scored 0.310 against the 0.600 cutoff. Synthesis halted to prevent fabrication.",
    citation: null,
  };
}

export function ArchitectureView({ onSelectView }: ArchitectureViewProps) {
  const [role, setRole] = useState<RoleKey>("FINANCE-L3");
  const [inquiryKey, setInquiryKey] = useState<InquiryKey>("payroll");
  const [openGuarantee, setOpenGuarantee] = useState<number | null>(0);

  const trace = evaluateTrace(role, inquiryKey);
  const confidencePct = Math.round(Number(trace.confidence) * 100);
  const docLabel = trace.matchedDocs === 1 ? "DOC" : "DOCS";
  const passageLabel = trace.leafPassages === 1 ? "PASSAGE" : "PASSAGES";

  return (
    <div>
      {/* Section 1: Header + 4 Architectural Invariants */}
      <section className="pt-16 pb-28 border-b border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-12">
            <h1 className="font-serif text-5xl sm:text-6xl tracking-[-0.02em] leading-[1.0] text-foreground">
              Architecture.
            </h1>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onSelectView("overview")}
                className="mechanical-lever inline-flex items-center gap-2 h-9 px-3.5 border border-border-strong bg-background text-muted-foreground hover:text-foreground font-mono text-[11px] tracking-[0.06em] uppercase focus-visible:outline-1 focus-visible:outline-brand"
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                <span>Back to overview</span>
              </button>
              <a
                href={DASHBOARD_HREF}
                target="_blank"
                rel="noopener noreferrer"
                className="mechanical-lever inline-flex items-center gap-2 h-9 px-4 bg-primary text-primary-foreground font-mono text-[11px] tracking-[0.06em] uppercase hover:bg-brand hover:text-foreground focus-visible:outline-1 focus-visible:outline-brand"
              >
                <span>Open live control plane</span>
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-border pt-8">
            {INVARIANTS.map((item) => (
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
          <div className="mb-12 max-w-3xl space-y-4">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              Pre-inference storage boundary.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Standard HNSW indexes filter after top-K selection and starve recall under restrictive access control lists. Running transactional iterative graph scans with GIN group intersection and exact cosine re-sorting preserves recall without data leakage—and skips model invocation completely when the accessible set is empty.
            </p>
          </div>

          <div className="border border-border bg-surface">
            <div className="px-5 py-3.5 border-b border-border flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-subtle">
                  Role
                </span>
                <div
                  role="group"
                  aria-label="Role"
                  className="inline-flex bg-background font-mono text-xs"
                >
                  {(["FINANCE-L3", "ENGINEERING"] as RoleKey[]).map((key, idx) => (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={role === key}
                      onClick={() => setRole(key)}
                      className={`mechanical-lever px-3 py-1.5 inline-flex items-center focus-visible:outline-1 focus-visible:outline-brand ${
                        idx > 0 ? "border-l border-border" : ""
                      } ${
                        role === key
                          ? "bg-panel text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <span>{key}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="font-mono text-xs flex items-center gap-2">
                <span className="text-subtle">STATE:</span>
                <span
                  className={
                    trace.state === "ANSWERED_GROUNDED"
                      ? "text-success"
                      : "text-warning"
                  }
                >
                  {trace.state}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-border">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-subtle">
                      Inquiry
                    </span>
                    <div className="flex flex-col gap-1">
                      {INQUIRIES.map((item) => {
                        const active = inquiryKey === item.key;
                        return (
                          <button
                            key={item.key}
                            type="button"
                            onClick={() => setInquiryKey(item.key)}
                            className={`mechanical-lever text-left px-3.5 py-2.5 border-l-2 flex items-baseline justify-between gap-4 focus-visible:outline-1 focus-visible:outline-brand ${
                              active
                                ? "border-brand bg-panel text-foreground"
                                : "border-transparent text-muted-foreground hover:text-foreground hover:bg-panel/40"
                            }`}
                          >
                            <span className="text-sm leading-snug">
                              {item.question}
                            </span>
                            <span className="font-mono text-[11px] text-subtle shrink-0">
                              {item.code}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-l-2 border-brand pl-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                      <span className="text-foreground uppercase">
                        Response
                      </span>
                      <span
                        className={
                          trace.cutoffPassed ? "text-success" : "text-warning"
                        }
                      >
                        {trace.cutoffPassed ? "VERIFIED" : "SYNTHESIS HALTED"}
                      </span>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {trace.answer}
                    </p>

                    {trace.citation && (
                      <p className="font-mono text-xs text-foreground truncate">
                        {trace.citation}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 p-6 sm:p-8 bg-background flex flex-col justify-between gap-6 font-mono text-xs">
                <div className="space-y-6">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <span>RELATIONAL VECTOR BOUNDARY</span>
                    <span
                      className={
                        trace.matchedDocs > 0 ? "text-success" : "text-warning"
                      }
                    >
                      {trace.matchedDocs} {docLabel} / {trace.leafPassages} {passageLabel}
                    </span>
                  </div>

                  <pre className="leading-relaxed text-foreground overflow-x-auto text-[11px] sm:text-xs">
                    <code>
                      <span className="text-muted-foreground">SET LOCAL</span> hnsw.iterative_scan = relaxed_order;{"\n\n"}
                      <span className="text-muted-foreground">SELECT</span> vn.id, 1 - (vn.embedding &lt;=&gt; $q) AS score{"\n"}
                      <span className="text-muted-foreground">FROM</span> index.vector_nodes vn{"\n"}
                      <span className="text-muted-foreground">JOIN</span> index.document d{" "}
                      <span className="text-muted-foreground">ON</span> d.document_id = vn.document_id{"\n"}
                      <span className="text-muted-foreground">WHERE</span> d.allowed_groups{" "}
                      <span className="text-brand">&amp;&amp;</span>{" "}
                      <span className="bg-panel px-1.5 py-0.5 text-foreground">
                        ARRAY[&apos;{role}&apos;]
                      </span>
                      {"\n"}
                      {"  "}<span className="text-muted-foreground">AND</span> vn.children_count = 0{"\n"}
                      <span className="text-muted-foreground">ORDER BY</span> vn.embedding{" "}
                      <span className="text-brand">&lt;=&gt;</span> $q{" "}
                      <span className="text-muted-foreground">LIMIT</span> 8;
                    </code>
                  </pre>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-muted-foreground">
                        CALIBRATED CONFIDENCE VS 0.600 CUTOFF
                      </span>
                      <span
                        className={
                          trace.cutoffPassed ? "text-foreground" : "text-warning"
                        }
                      >
                        {trace.confidence} / 1.000
                      </span>
                    </div>

                    <div className="relative h-2.5 bg-surface">
                      <div
                        className={`h-full ${
                          trace.cutoffPassed ? "bg-foreground" : "bg-warning"
                        }`}
                        style={{ width: `${confidencePct}%` }}
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 w-[2px] bg-brand"
                        style={{ left: "60%" }}
                      />
                    </div>
                  </div>
                </div>

                <p className="font-mono text-[11px] text-muted-foreground overflow-x-auto whitespace-nowrap">
                  {trace.totalMs} ms total · perimeter {trace.perimeterMs} ms · rank{" "}
                  {trace.rankMs} ms ·{" "}
                  {trace.synthesisInvoked ? "synthesis" : "dispatch"}{" "}
                  {trace.resolutionMs} ms
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: STAR — Hierarchical Vector Tree & Retrieval */}
      <section className="py-28 border-t border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-14 max-w-3xl space-y-4">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              Hierarchical retrieval without flat-chunk blindness.
            </h2>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Flat chunking severs conditions, tables, and section context, while model-generated tree summaries are expensive and unpredictable.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-12 border-t border-border pt-12">
            {STAR_STEPS.map((item) => (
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
                  <div className="px-4 py-3 border border-border bg-surface font-mono text-[11px] sm:text-xs text-foreground overflow-x-auto whitespace-nowrap">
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
              Zero-tolerance grounding. Calibrated silence.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start border-t border-border pt-10">
            <ol className="lg:col-span-7 divide-y divide-border">
              {GROUNDING_BARRIERS.map((item) => (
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

            <div className="lg:col-span-5 lg:sticky lg:top-24 border border-border bg-surface p-6 space-y-5 font-mono text-xs">
              <div className="flex items-center justify-between text-muted-foreground pb-3 border-b border-border">
                <span>GROUNDING CONTRACT</span>
                <span className="text-foreground">DETERMINISTIC</span>
              </div>

              <MathBlock tex={GROUNDING_TEX} embedded />

              <pre className="pt-5 border-t border-border leading-relaxed text-foreground overflow-x-auto text-[11px] sm:text-xs">
                <code>
                  <span className="text-muted-foreground">temperature</span>          = 0{"\n"}
                  <span className="text-muted-foreground">context_budget_chars</span> = 24000{"\n\n"}
                  <span className="text-brand">if</span> retrieval.empty{"\n"}
                  {"  "}<span className="text-brand">or</span> unknown_chunk_id{"\n"}
                  {"  "}<span className="text-brand">or</span> c_eff &lt; 0.600{"\n"}
                  {"    "}→ suppress_answer(){"\n"}
                  {"    "}&amp; stage_escalation_draft(ttl = 900s)
                </code>
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Privacy-Minimal Telemetry & Two-Step Escalation */}
      <section className="py-28 border-t border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-14 max-w-3xl">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              Telemetry without surveillance. Escalation without noise.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 border-t border-border lg:divide-x divide-border">
            <div className="py-10 lg:pr-12 border-b lg:border-b-0 border-border space-y-6">
              <h3 className="text-lg font-medium tracking-tight text-foreground">
                Privacy-Minimal Telemetry
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Execution diagnostics persist strictly operational metadata—query_id, channel, outcome, reason_code, confidence, latency_ms, and prompt_version_id—with zero question text and zero answer text in permanent logs.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Question text and citations exist temporarily inside an ephemeral draft table for at most 15 minutes (purged automatically every 60 s) and move to permanent escalation storage only after explicit user confirmation.
              </p>

              <div className="border border-border bg-surface font-mono text-xs overflow-x-auto">
                <table className="w-full min-w-[440px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-border text-[10px] tracking-[0.08em] uppercase text-subtle">
                      <th className="px-3.5 py-2.5 font-normal">Store</th>
                      <th className="px-3.5 py-2.5 font-normal border-l border-border">
                        Persisted Data
                      </th>
                      <th className="px-3.5 py-2.5 font-normal border-l border-border">
                        Retention
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-[11px]">
                    {TELEMETRY_STORES.map((row) => (
                      <tr key={row.store} className="align-top">
                        <td className="px-3.5 py-3 text-foreground whitespace-nowrap">
                          {row.store}
                        </td>
                        <td className="px-3.5 py-3 text-muted-foreground border-l border-border leading-relaxed">
                          {row.data}
                        </td>
                        <td className="px-3.5 py-3 text-foreground border-l border-border leading-relaxed">
                          {row.retention}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="py-10 lg:pl-12 space-y-6">
              <h3 className="text-lg font-medium tracking-tight text-foreground">
                Transactional Escalation State Machine
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Caller-ownership checks in workplace chat and atomic draft consumption prevent double clicks and duplicate tickets—backed by transactional idempotency on query_id and automatic draft restoration on transient 503 failures.
              </p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Every ticket advances through a strict finite state machine with immutable transition history recording the operator identifier and timestamp. CLOSED and CANCELLED are terminal states that lock response edits.
              </p>

              <EscalationStateMachine />
            </div>
          </div>
        </div>
      </section>

      {/* Section 6: Operational Guarantees Accordion */}
      <section className="py-28">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="mb-12 max-w-3xl">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              Built to survive real permissions and silent regressions.
            </h2>
          </div>

          <div className="divide-y divide-border border-t border-b border-border">
            {OPERATIONAL_GUARANTEES.map((item, idx) => {
              const isOpen = openGuarantee === idx;
              return (
                <div key={item.title}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenGuarantee(isOpen ? null : idx)}
                    className="mechanical-lever w-full py-5 flex items-center justify-between gap-4 text-left hover:text-foreground focus-visible:outline-1 focus-visible:outline-brand"
                  >
                    <span className="text-base sm:text-lg font-medium tracking-tight text-foreground">
                      {item.title}
                    </span>
                    <div className="flex items-center gap-4 shrink-0">
                      <span className="hidden sm:inline-block font-mono text-[11px] text-muted-foreground">
                        {item.tag}
                      </span>
                      {isOpen ? (
                        <Minus className="size-4 text-brand" aria-hidden="true" />
                      ) : (
                        <Plus className="size-4 text-muted-foreground" aria-hidden="true" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="pb-6 pr-8 max-w-3xl space-y-2">
                      <p className="sm:hidden font-mono text-[11px] text-muted-foreground">
                        {item.tag}
                      </p>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {item.body}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 7: Operator Control Plane */}
      <section className="py-28 border-t border-border">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] text-foreground">
              Operator Control Plane.
            </h2>

            <a
              href={DASHBOARD_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="mechanical-lever inline-flex items-center gap-2 font-mono text-xs text-foreground hover:text-brand uppercase"
            >
              <span>Open live control plane</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>

          <div className="border border-border bg-background">
            <img
              src={controlPlaneImage}
              alt="SoVa operator control plane displaying outcome analytics, confidence scores, and latency distribution"
              className="w-full h-auto block"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-border pt-8">
            {CONTROL_PLANE_MODULES.map((item) => (
              <div key={item.title} className="space-y-2">
                <h3 className="text-sm font-medium text-foreground">
                  {item.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
