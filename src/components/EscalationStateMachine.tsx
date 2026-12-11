import { useEffect, useRef, useState } from "react";
import type { Locale } from "../config";
import { TRANSLATIONS } from "../i18n";

interface EscalationStateMachineProps {
  locale: Locale;
}

type EscalationState =
  | "PENDING"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED"
  | "CANCELLED";

interface StateNodeDef {
  id: EscalationState;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface StateEdgeDef {
  from: EscalationState;
  to: EscalationState;
  d: string;
}

const NODES: StateNodeDef[] = [
  { id: "PENDING", x: 12, y: 60, w: 104, h: 34 },
  { id: "IN_PROGRESS", x: 142, y: 60, w: 104, h: 34 },
  { id: "RESOLVED", x: 272, y: 60, w: 104, h: 34 },
  { id: "CLOSED", x: 402, y: 60, w: 104, h: 34 },
  { id: "CANCELLED", x: 208, y: 136, w: 104, h: 34 },
];

const EDGES: StateEdgeDef[] = [
  { from: "PENDING", to: "IN_PROGRESS", d: "M 116 77 H 137" },
  { from: "PENDING", to: "RESOLVED", d: "M 64 60 V 34 H 324 V 55" },
  { from: "PENDING", to: "CANCELLED", d: "M 64 94 V 153 H 203" },
  { from: "IN_PROGRESS", to: "RESOLVED", d: "M 246 77 H 267" },
  { from: "IN_PROGRESS", to: "CLOSED", d: "M 194 60 V 14 H 454 V 55" },
  { from: "IN_PROGRESS", to: "CANCELLED", d: "M 194 94 V 115 H 260 V 131" },
  { from: "RESOLVED", to: "CLOSED", d: "M 376 77 H 397" },
];

const TRANSITIONS: Record<EscalationState, EscalationState[]> = {
  PENDING: ["IN_PROGRESS", "RESOLVED", "CANCELLED"],
  IN_PROGRESS: ["RESOLVED", "CLOSED", "CANCELLED"],
  RESOLVED: ["CLOSED"],
  CLOSED: [],
  CANCELLED: [],
};

export function EscalationStateMachine({
  locale,
}: EscalationStateMachineProps) {
  const t = TRANSLATIONS[locale].escalation;
  const [selected, setSelected] = useState<EscalationState>("PENDING");
  const [prefersReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );
  const [edgesDrawn, setEdgesDrawn] = useState(prefersReducedMotion);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (edgesDrawn || !containerRef.current) return;
    const el = containerRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setEdgesDrawn(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [edgesDrawn]);

  const targets = TRANSITIONS[selected];
  const isTerminal = targets.length === 0;

  return (
    <div
      ref={containerRef}
      className="border-t border-b border-border bg-background"
    >
      <div className="py-5 overflow-x-auto">
        <svg
          viewBox="0 0 518 184"
          className="w-full min-w-[460px] h-auto block select-none"
          role="group"
          aria-label={t.ariaLabel}
        >
          <defs>
            <marker
              id="esc-arrow-active"
              viewBox="0 0 8 8"
              refX="6"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#ece9e1" />
            </marker>
            <marker
              id="esc-arrow-muted"
              viewBox="0 0 8 8"
              refX="6"
              refY="4"
              markerWidth="6"
              markerHeight="6"
              orient="auto"
            >
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#5b5953" />
            </marker>
          </defs>

          {EDGES.filter((edge) => edge.from !== selected).map((edge) => (
            <path
              key={`${edge.from}-${edge.to}`}
              d={edge.d}
              fill="none"
              stroke="#5b5953"
              strokeWidth="1"
              opacity={0.3}
              markerEnd="url(#esc-arrow-muted)"
              className="mechanical-lever"
            />
          ))}

          {EDGES.filter((edge) => edge.from === selected).map((edge) => (
            <path
              key={`${edge.from}-${edge.to}`}
              d={edge.d}
              fill="none"
              stroke="#ece9e1"
              strokeWidth="1"
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={edgesDrawn ? 0 : 1}
              markerEnd="url(#esc-arrow-active)"
              style={{
                transition: prefersReducedMotion
                  ? "none"
                  : "stroke-dashoffset 300ms cubic-bezier(0.2, 0, 0, 1)",
              }}
            />
          ))}

          {NODES.map((node) => {
            const isSelected = node.id === selected;
            const isReachable = targets.includes(node.id);
            const dimmed = !isSelected && !isReachable;

            const strokeColor = isSelected
              ? "#c95b3c"
              : isReachable
                ? "#ece9e1"
                : "#3b3b35";
            const textColor = isSelected || isReachable ? "#ece9e1" : "#8d8a82";

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={t.selectStateAria(node.id)}
                onClick={() => setSelected(node.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected(node.id);
                  }
                }}
                opacity={dimmed ? 0.3 : 1}
                className="group cursor-pointer outline-none mechanical-lever"
              >
                <rect
                  x={node.x}
                  y={node.y}
                  width={node.w}
                  height={node.h}
                  fill="#0b0b0a"
                  stroke={strokeColor}
                  strokeWidth="1"
                  className={
                    isSelected
                      ? "fill-[#0b0b0a] group-hover:fill-[#161614] transition-colors duration-150"
                      : "fill-[#0b0b0a] group-hover:fill-[#161614] group-hover:stroke-[#ece9e1] transition-colors duration-150"
                  }
                />
                <text
                  x={node.x + node.w / 2}
                  y={node.y + node.h / 2 + 4}
                  textAnchor="middle"
                  fill={textColor}
                  fontSize="10.5"
                  fontFamily="var(--font-mono)"
                  letterSpacing="0.04em"
                >
                  {node.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="py-2.5 border-t border-border font-mono text-[11px] text-muted-foreground flex items-center justify-between gap-4 overflow-x-auto whitespace-nowrap">
        <span>
          {isTerminal ? (
            <>
              <span className="text-foreground">{selected}</span> —{" "}
              {t.noOutgoingTransitions}
            </>
          ) : (
            <>
              {t.fromPrefix} <span className="text-brand">{selected}</span> →{" "}
              <span className="text-foreground">{targets.join(", ")}</span>
            </>
          )}
        </span>
        <span className="font-mono text-[10px] tracking-[0.08em] uppercase text-subtle shrink-0">
          {t.selectStateHint}
        </span>
      </div>
    </div>
  );
}
