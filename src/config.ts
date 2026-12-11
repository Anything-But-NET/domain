export type ViewMode = "overview" | "architecture";
export type Locale = "uk" | "en";

export const DASHBOARD_HREF = "https://dash.anythingbutdotnet.app";
export const STATUS_HREF = "https://status.anythingbutdotnet.app";

const LOCALE_STORAGE_KEY = "sova-locale";

export function readInitialLocale(): Locale {
  if (typeof window === "undefined") return "uk";
  const param = new URLSearchParams(window.location.search).get("lang");
  if (param === "en" || param === "uk") return param;
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === "en" || stored === "uk") return stored;
  } catch {
    // ignore storage errors
  }
  return "uk";
}

export function persistLocale(locale: Locale) {
  if (typeof window === "undefined") return;
  document.documentElement.lang = locale;
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // ignore storage errors
  }
}

export function readViewFromHash(): ViewMode {
  if (typeof window === "undefined") return "overview";
  return window.location.hash === "#architecture" ? "architecture" : "overview";
}

export function syncHashToView(view: ViewMode) {
  if (typeof window === "undefined") return;
  const targetHash = view === "architecture" ? "#architecture" : "";
  if (window.location.hash !== targetHash) {
    window.history.replaceState(
      null,
      "",
      targetHash || window.location.pathname + window.location.search
    );
  }
}

export function triggerWalkthroughPlayback() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new Event("sova:play-walkthrough"));
  document.getElementById("walkthrough-film")?.scrollIntoView({ behavior: "smooth" });
}
