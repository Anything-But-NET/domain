import { useEffect, useRef, useState } from "react";

interface GuaranteeItem {
  num: string;
  title: string;
  tag: string;
  body: string;
  invariant: string;
}

const GUARANTEES: GuaranteeItem[] = [
  {
    num: "01 / 04",
    title: "Idempotent Delta Synchronization",
    tag: "SHA-256 · Fail-Closed ACL · DLT",
    body: "Expands transitive nested directory groups and direct grants (allowed_groups ∪ {email}), failing closed when no valid principals resolve. Two-layer hash skipping reuses cached bytes on ACL-only changes and advances delta links only at zero errors, while row locking (SELECT ... FOR UPDATE), manual commits, and DLT routing protect against out-of-order events.",
    invariant: "SELECT ... FOR UPDATE · 2-layer SHA-256 skip · DLT isolation",
  },
  {
    num: "02 / 04",
    title: "Content-Addressed Prompt Lineage",
    tag: "UUIDv5 · Secret Scrubbing · CTE",
    body: "Every system prompt and parameter set receives a deterministic UUIDv5 identifier, with recursive secret scrubbing blocking API keys or credentials before database persistence. A single SQL CTE query aggregates answer rate, confidence distribution, p95 latency, and daily trends globally and per prompt version.",
    invariant: "UUIDv5(prompt + metadata) · recursive secret scrub · single CTE",
  },
  {
    num: "03 / 04",
    title: "Deterministic Evaluation & Independent RBAC Oracle",
    tag: "60-Case Golden Set · 16 Personas",
    body: "Offline evaluation runs 4 deterministic metrics across a 60-case golden set—achieving 100% factual grounding and 100% citation correctness across all 40 answerable cases. An independent RBAC oracle sharing zero code with the primary evaluator verifies visibility across 16 personas, 4 nested group levels, and breakInheritance boundaries.",
    invariant: "100% grounding · 100% citation correctness · 0-code-share oracle",
  },
  {
    num: "04 / 04",
    title: "Isolated Fault Domains & Operator Security",
    tag: "UP / DEGRADED / DOWN · HttpOnly · CSRF",
    body: "Three-tier health probes isolate background failures: an unreachable event bus or document store connector marks status DEGRADED without interrupting synchronous query resolution. Operator tokens stay isolated in HttpOnly cookies with SameSite and Origin CSRF checks, 7 granular authorities, and cross-service status introspection.",
    invariant: "DEGRADED isolation · HttpOnly SameSite cookies · 7 authorities",
  },
];

export function OperationalGuaranteesInspector() {
  const corridorRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateFromScroll = () => {
      rafId = 0;
      if (window.innerWidth < 1024) return;
      const el = corridorRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const progress = Math.max(0, Math.min(1, -rect.top / scrollable));
      const nextIndex = Math.min(GUARANTEES.length - 1, Math.floor(progress * GUARANTEES.length));
      setActiveIndex((prev) => (prev === nextIndex ? prev : nextIndex));
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateFromScroll);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    updateFromScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSelect = (index: number) => {
    setActiveIndex(index);
    const el = corridorRef.current;
    if (!el || window.innerWidth < 1024) return;

    const corridorTop = el.getBoundingClientRect().top + window.scrollY;
    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;

    const targetY = corridorTop + ((index + 0.35) / GUARANTEES.length) * scrollable;
    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  const active = GUARANTEES[activeIndex] ?? GUARANTEES[0];

  return (
    <section className="py-28">
      {/* Desktop: Sticky Scroll-Driven Inspector */}
      <div
        ref={corridorRef}
        className="hidden lg:block lg:h-[220vh] max-w-6xl mx-auto px-5 sm:px-8"
      >
        <div className="lg:sticky lg:top-28 space-y-12">
          <div className="max-w-3xl">
            <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
              Built to survive real permissions and silent regressions.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 divide-y divide-border border-t border-b border-border">
              {GUARANTEES.map((item, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={item.num}
                    type="button"
                    aria-current={isActive ? "step" : undefined}
                    onClick={() => handleSelect(idx)}
                    className={`mechanical-lever w-full py-5 px-4 flex items-center justify-between gap-4 text-left border-l-2 focus-visible:outline-1 focus-visible:outline-brand ${
                      isActive
                        ? "border-brand bg-surface text-foreground"
                        : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <span className="text-base font-medium tracking-tight">
                      {item.title}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground shrink-0">
                      {item.tag}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-6 border border-border bg-surface p-8 min-h-[280px] flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-xl font-medium tracking-tight text-foreground">
                    {active.title}
                  </h3>
                  <span className="font-mono text-xs text-subtle shrink-0">
                    {active.num}
                  </span>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {active.body}
                </p>
              </div>

              <div className="border-t border-border pt-4 font-mono text-xs text-foreground">
                {active.invariant}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile: Sequential Readable Stack */}
      <div className="lg:hidden max-w-6xl mx-auto px-5 sm:px-8 space-y-10">
        <div className="max-w-3xl">
          <h2 className="font-serif text-3xl sm:text-5xl tracking-[-0.02em] leading-[1.04] text-foreground">
            Built to survive real permissions and silent regressions.
          </h2>
        </div>

        <div className="space-y-8">
          {GUARANTEES.map((item) => (
            <div
              key={item.num}
              className="border-t border-border pt-6 space-y-3"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-lg font-medium tracking-tight text-foreground">
                  {item.title}
                </h3>
                <span className="font-mono text-xs text-subtle shrink-0">
                  {item.num}
                </span>
              </div>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {item.body}
              </p>
              <p className="font-mono text-xs text-foreground pt-1">
                {item.invariant}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
