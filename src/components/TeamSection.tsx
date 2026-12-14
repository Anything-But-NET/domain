import type { Locale } from "../config";
import { TRANSLATIONS } from "../i18n";

interface TeamSectionProps {
  locale: Locale;
}

export function TeamSection({ locale }: TeamSectionProps) {
  const t = TRANSLATIONS[locale].team;

  return (
    <section id="team" className="py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-4 space-y-3">
          <p className="font-mono text-[11px] tracking-[0.08em] uppercase text-subtle">
            {t.eyebrow}
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl tracking-[-0.02em] leading-[1.02] text-foreground whitespace-nowrap">
            Anything But .NET
          </h2>
        </div>

        <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 border-t border-border">
          {t.members.map((member) => (
            <div
              key={member.name}
              className="border-b border-border py-4 space-y-1"
            >
              <h3 className="text-base font-medium text-foreground">
                {member.name}
              </h3>
              <p className="font-mono text-xs text-muted-foreground">
                {member.role}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
