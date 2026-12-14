import { ArrowUpRight } from "lucide-react";
import { DASHBOARD_HREF, type Locale, type ViewMode } from "../config";
import { TRANSLATIONS } from "../i18n";
import { CalibrationMark } from "./CalibrationMark";

interface HeaderProps {
  view: ViewMode;
  locale: Locale;
  onSelectView: (view: ViewMode) => void;
  onSelectLocale: (locale: Locale) => void;
}

const TAB_IDS: ViewMode[] = ["overview", "architecture"];
const LOCALES: { id: Locale; label: string }[] = [
  { id: "uk", label: "UA" },
  { id: "en", label: "EN" },
];

export function Header({
  view,
  locale,
  onSelectView,
  onSelectLocale,
}: HeaderProps) {
  const t = TRANSLATIONS[locale].header;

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
          aria-label={t.sectionAriaLabel}
          className="justify-self-center h-full inline-flex items-stretch gap-5 sm:gap-7"
        >
          {TAB_IDS.map((tabId) => {
            const isActive = view === tabId;
            return (
              <button
                key={tabId}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectView(tabId)}
                className={`cursor-pointer mechanical-lever relative h-full inline-flex items-center font-mono text-[11px] tracking-[0.08em] uppercase focus-visible:outline-1 focus-visible:outline-brand ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{t.tabs[tabId]}</span>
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

        <div className="justify-self-end flex items-center gap-5">
          <div
            role="group"
            aria-label={t.languageAriaLabel}
            className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.08em] uppercase"
          >
            {LOCALES.map((item, idx) => {
              const isActive = locale === item.id;
              return (
                <span key={item.id} className="inline-flex items-center gap-1.5">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-subtle select-none">
                      /
                    </span>
                  )}
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => onSelectLocale(item.id)}
                    className={`cursor-pointer mechanical-lever py-1 focus-visible:outline-1 focus-visible:outline-brand focus-visible:outline-offset-2 ${
                      isActive
                        ? "text-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                </span>
              );
            })}
          </div>

          <a
            href={DASHBOARD_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="mechanical-lever hidden md:inline-flex items-center gap-1.5 h-9 px-3.5 border border-border-strong bg-background text-foreground font-mono text-[11px] tracking-[0.06em] uppercase hover:border-foreground focus-visible:outline-1 focus-visible:outline-brand focus-visible:outline-offset-2 whitespace-nowrap"
          >
            <span>{t.controlPlane}</span>
            <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </div>
    </header>
  );
}
