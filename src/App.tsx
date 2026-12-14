import { useCallback, useEffect, useState } from "react";
import { ArchitectureView } from "./components/ArchitectureView";
import { ClosingFooter } from "./components/ClosingFooter";
import { Header } from "./components/Header";
import { OverviewView } from "./components/OverviewView";
import { TeamSection } from "./components/TeamSection";
import {
  persistLocale,
  readInitialLocale,
  readViewFromHash,
  syncHashToView,
  type Locale,
  type ViewMode,
} from "./config";
import { TRANSLATIONS } from "./i18n";

export function App() {
  const [view, setView] = useState<ViewMode>(() => readViewFromHash());
  const [locale, setLocale] = useState<Locale>(() => readInitialLocale());

  useEffect(() => {
    const onHashChange = () => {
      setView(readViewFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute("content", TRANSLATIONS[locale].metaDescription);
    }
  }, [locale]);

  const handleSelectLocale = useCallback((next: Locale) => {
    setLocale(next);
    persistLocale(next);
  }, []);

  const handleSelectView = useCallback((next: ViewMode) => {
    setView(next);
    syncHashToView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-brand selection:text-foreground flex flex-col">
      <Header
        view={view}
        locale={locale}
        onSelectView={handleSelectView}
        onSelectLocale={handleSelectLocale}
      />

      <main className="flex-1">
        {view === "overview" ? (
          <OverviewView locale={locale} onSelectView={handleSelectView} />
        ) : (
          <ArchitectureView locale={locale} onSelectView={handleSelectView} />
        )}

        <TeamSection locale={locale} />
      </main>

      <ClosingFooter
        view={view}
        locale={locale}
        onSelectView={handleSelectView}
      />
    </div>
  );
}

export default App;
