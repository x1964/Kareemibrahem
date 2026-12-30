"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { ContactPhone } from "@/components/ui/ContactPhone";
import { WhatsappIcon } from "@/components/ui/BrandIcons";
import { site } from "@/lib/site";
import { useLocale } from "@/lib/i18n";
import { gsap } from "@/lib/gsap";

/**
 * Contact section: copy block (kicker, two-line headline, phone row, e-mail)
 * on the inline-start side, and a single primary CTA that opens the project
 * intake at /start on the other. On entering, the copy/CTA fade up while the
 * green handset drops from above, scales in, wobbles and rings before
 * settling beside the phone number.
 */
export function Contact() {
  const { locale, t } = useLocale();
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;

      const fades = gsap.utils.toArray<HTMLElement>("[data-contact-fade]", root);
      const rises = gsap.utils.toArray<HTMLElement>("[data-contact-rise]", root);
      const phone = root.querySelector<HTMLElement>("[data-contact-drop]");
      const arcs = root.querySelector<HTMLElement>(".contact-phone-arcs");
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (reduce) {
        gsap.set(fades, { autoAlpha: 1 });
        gsap.set(rises, { y: 0, clearProps: "transform" });
        if (phone)
          gsap.set(phone, {
            yPercent: 0,
            scale: 1,
            rotation: 0,
            clearProps: "transform",
          });
        if (arcs) gsap.set(arcs, { autoAlpha: 0 });
        return;
      }

      const riseY = Math.max(18, window.innerHeight * 0.022);

      gsap.set(fades, { autoAlpha: 0 });
      gsap.set(rises, { y: riseY });
      if (phone)
        gsap.set(phone, {
          yPercent: -275,
          scale: 0.55,
          rotation: -14,
          transformOrigin: "50% 55%",
        });
      if (arcs) gsap.set(arcs, { autoAlpha: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: root,
          start: "top 38%",
          once: true,
          invalidateOnRefresh: false,
        },
      });

      tl.fromTo(
        fades,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.78, stagger: 0.03 },
        0
      ).fromTo(rises, { y: riseY }, { y: 0, duration: 0.82 }, 0);

      if (phone) {
        tl.to(
          phone,
          {
            yPercent: 0,
            scale: 1,
            rotation: 0,
            duration: 0.86,
            ease: "power3.out",
          },
          0.04
        );
      }
      if (arcs) {
        tl.to(arcs, { autoAlpha: 1, duration: 0.12 }, 0.04).to(
          arcs,
          { autoAlpha: 0, duration: 0.38, ease: "power1.inOut" },
          0.88
        );
      }
    },
    { scope: ref, dependencies: [locale], revertOnUpdate: true }
  );

  return (
    <section
      ref={ref}
      id="contact"
      aria-labelledby="contact-heading"
      className="contact-ui relative isolate bg-white"
    >
      <div className="contact-wrap">
        <div className="contact-grid">
          {/* Copy + contact row — right side in RTL, left side in LTR */}
          <div className="contact-info">
            <div data-contact-fade data-contact-rise>
              <span className="contact-kicker">{t.contact.eyebrow}</span>
              <h2 id="contact-heading" className="contact-heading">
                {t.contact.headline.map((line, i) => (
                  <span key={i} className="contact-heading-line">
                    {line}
                  </span>
                ))}
              </h2>
            </div>

            <div className="contact-row">
              <span className="contact-phone" aria-hidden="true">
                <span data-contact-drop className="contact-phone-drop">
                  <span className="contact-phone-wobble">
                    <ContactPhone className="contact-phone-svg" />
                  </span>
                </span>
              </span>

              <a
                href={`tel:${site.phone}`}
                dir="ltr"
                data-contact-fade
                className="contact-phone-number"
              >
                {site.phoneDisplay}
              </a>

              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.contact.whatsappAria}
                data-contact-fade
                className="contact-whatsapp"
              >
                <WhatsappIcon className="contact-whatsapp-icon" />
              </a>
            </div>

            <div data-contact-fade data-contact-rise className="contact-email-wrap">
              <a href={`mailto:${site.email}`} className="contact-email" dir="ltr">
                {site.email}
              </a>
            </div>
          </div>

          {/* Primary CTA to the single contact page — left in RTL, right in LTR */}
          <div data-contact-fade data-contact-rise className="contact-cta-col">
            <div className="contact-cta">
              <span className="contact-cta-eyebrow">{t.contact.ctaEyebrow}</span>
              <h3 className="contact-cta-title">{t.contact.ctaTitle}</h3>
              <p className="contact-cta-body">{t.contact.ctaBody}</p>
              <Link href="/start" className="contact-cta-button group">
                <span>{t.contact.ctaButton}</span>
                <ArrowUpRight
                  className="contact-cta-arrow transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                  strokeWidth={2.2}
                  aria-hidden="true"
                />
              </Link>
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-cta-whatsapp"
              >
                <WhatsappIcon className="contact-cta-whatsapp-icon" />
                {t.contact.ctaWhatsapp}
              </a>
              <p className="contact-cta-meta">{t.contact.ctaMeta}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
