import "../styles/orange-sections.css";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../i18n/LanguageContext";
import { assetPath } from "../utils/asset";

const services = [
  { name: "Branding", image: "branding", position: "55% center", project: "Brussel Noord Basket", slug: "brussel-noord-basket" },
  { name: "Webdesign", image: "webdesign", position: "95% center", project: "La Maison Des Trois Garçons", slug: "la-maison-des-trois-garcons" },
  { name: "Promo", image: "promo", position: "79% center", project: "SHIFT Festival", slug: "shift-festival-2026" },
  { name: "Social Media", image: "social-media", position: "60% center", project: "City to Ocean", slug: "city-to-ocean" },
  { name: "Merchandise", image: "merchandise", position: "73% center", project: "Videjo", slug: "videjo" },
];

export function HomeServices() {
  const { t } = useLanguage();
  const [hoveredService, setHoveredService] = useState<string | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const activeService = services.find(service => service.slug === hoveredService);
  const placePreview = (x: number, y: number) => {
    const preview = previewRef.current;
    if (!preview) return;
    const halfWidth = preview.offsetWidth / 2;
    const halfHeight = preview.offsetHeight / 2;
    const left = Math.max(halfWidth + 16, Math.min(window.innerWidth - halfWidth - 16, x));
    const top = Math.max(halfHeight + 16, Math.min(window.innerHeight - halfHeight - 16, y));
    preview.style.left = `${left}px`;
    preview.style.top = `${top}px`;
  };
  useEffect(() => {
    const dismiss = () => setHoveredService(null);
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") dismiss(); };
    window.addEventListener("scroll", dismiss, true);
    window.addEventListener("resize", dismiss);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", dismiss, true);
      window.removeEventListener("resize", dismiss);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <section className="home-services home-services--orange" aria-labelledby="home-services-heading">
      <h2 id="home-services-heading" className="home-services__heading">
        <span>{t("home.services.heading")}</span>
        <strong>{t("home.services.title")}</strong>
      </h2>
      <div className="home-services__list">
        {services.map((service) => (
          <Link
            key={service.slug}
            data-cursor="project" data-cursor-label={t("cursor.serviceProject")} to={`/portfolio/${service.slug}/`}
            className="home-services__row"
            onPointerEnter={(event) => {
              if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
              placePreview(event.clientX, event.clientY);
              setHoveredService(service.slug);
            }}
            onPointerMove={(event) => {
              if (event.pointerType === "mouse") placePreview(event.clientX, event.clientY);
            }}
            onPointerLeave={() => setHoveredService(null)}
            onFocus={(event) => {
              if (!event.currentTarget.matches(":focus-visible") || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
              const bounds = event.currentTarget.getBoundingClientRect();
              placePreview(bounds.left + bounds.width * .7, bounds.top + bounds.height / 2);
              setHoveredService(service.slug);
            }}
            onBlur={() => setHoveredService(null)}
            onClick={() => setHoveredService(null)}
            aria-label={`${service.name}: ${service.project}`}
          >
            <div className="home-services__copy">
              <h3>{service.name}</h3>
              <p>{service.project}</p>
            </div>
            <ArrowUpRight className="home-services__arrow" aria-hidden="true" strokeWidth={3} />
          </Link>
        ))}
      </div>
      {createPortal(
        <div ref={previewRef} className={`service-hover-preview${activeService ? " is-visible" : ""}`} aria-hidden="true">
          {activeService && <img src={assetPath(`assets/services/${activeService.image}-800.jpg`)} style={{ objectPosition: activeService.position }} alt="" width="800" height="245" decoding="async" />}
        </div>,
        document.body,
      )}
    </section>
  );
}
