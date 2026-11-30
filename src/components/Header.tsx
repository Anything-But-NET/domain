import { ArrowUpRight } from "lucide-react";
import { DASHBOARD_HREF, type ViewMode } from "../config";
import { CalibrationMark } from "./CalibrationMark";

interface HeaderProps {
  view: ViewMode;
  onSelectView: (view: ViewMode) => void;
}

const TABS: { id: ViewMode; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture" },
];

export function Header({ view, onSelectView }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 h-16 border-b border-border bg-background">
      <div className="max-w-6xl mx-auto h-full px-5 sm:px-8 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <button
          type="button"
          onClick={() => onSelectView("overview")}
          className="justify-self-start cursor-pointer inline-flex items-center gap-3 text-left focus-visible:outline-1 focus-visible:outline-brand focus-visible:outline-offset-4"
        >
          <CalibrationMark className="size-4 text-foreground shrink-0" />
          <span className="text-sm font-medium tracking-[0.16em] text-foreground uppercase">
            SoVa
          </span>
        </button>

        <div
          role="tablist"
          aria-label="Section"
          className="justify-self-center h-full inline-flex items-stretch gap-7"
        >
          {TABS.map((tab) => {
            const isActive = view === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectView(tab.id)}
                className={`cursor-pointer mechanical-lever relative h-full inline-flex items-center font-mono text-[11px] tracking-[0.08em] uppercase focus-visible:outline-1 focus-visible:outline-brand ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{tab.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-brand"
                  />
                )}
              </button>
            );
          })}
        </div>

        <a
          href={DASHBOARD_HREF}
          target="_blank"
          rel="noopener noreferrer"
          className="justify-self-end mechanical-lever hidden sm:inline-flex items-center gap-1.5 h-9 px-3.5 border border-border-strong bg-background text-foreground font-mono text-[11px] tracking-[0.06em] uppercase hover:border-foreground focus-visible:outline-1 focus-visible:outline-brand focus-visible:outline-offset-2"
        >
          <span>Control Plane</span>
          <ArrowUpRight className="size-3.5" aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}
