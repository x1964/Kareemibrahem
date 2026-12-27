"use client";

import { site } from "@/lib/site";
import { Container } from "@/components/ui/Container";
import { CurrentYear } from "@/components/ui/CurrentYear";
import { useLocale } from "@/lib/i18n";

/**
 * Compact legal footer: copyright line plus the copying and trademark notices.
 * The large navigation/contact footer was removed per the owner's request.
 */
export function Footer() {
  const { locale, t } = useLocale();
  const isAr = locale === "ar";

  return (
    <footer className="relative isolate overflow-hidden border-t border-white/10 bg-[#070c18] text-white">
      <Container className="relative py-8 sm:py-10">
        <div className="flex flex-col gap-2.5 text-xs leading-[1.9] text-white/50 sm:text-[0.8125rem]">
          <p className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-white/75">
            <span dir="ltr" className="font-mono">
              © <CurrentYear />
            </span>
            <span>{isAr ? "كريم إبراهيم" : site.name}</span>
            <span className="text-white/25" aria-hidden="true">
              ·
            </span>
            <span>{t.footer.rights}</span>
          </p>
          <p className="max-w-4xl">{t.footer.copyNotice}</p>
          <p className="max-w-4xl">{t.footer.trademarks}</p>
        </div>
      </Container>
    </footer>
  );
}
