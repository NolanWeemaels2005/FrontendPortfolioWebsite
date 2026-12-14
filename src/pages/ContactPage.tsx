import { ScrollSectionEdge } from "../components/ScrollSectionEdge";
import { useForm, ValidationError } from "@formspree/react";
import { Check, Instagram, Mail, Phone, Palette, Monitor, Megaphone, Share2, Shirt, Pencil } from "lucide-react";
import { useLayoutEffect, useState } from "react";
import { ButtonTextStagger } from "../components/ButtonTextStagger";
import { Hero } from "../components/Hero";
import { useScrollReveal } from "../hooks/useScrollReveal";
import { useLanguage } from "../i18n/LanguageContext";
import { assetPath } from "../utils/asset";
import "../styles/contact-services.css";

const serviceOptions = [
  { value: "branding", labelKey: "contact.service.branding", icon: Palette },
  { value: "webdesign", labelKey: "contact.service.webdesign", icon: Monitor },
  { value: "promo", labelKey: "contact.service.promo", icon: Megaphone },
  { value: "social-media", labelKey: "contact.service.socialMedia", icon: Share2 },
  { value: "merchandise", labelKey: "contact.service.merchandise", icon: Shirt },
  { value: "other", labelKey: "contact.service.other", icon: Pencil },
];

export function ContactPage() {
  useScrollReveal();
  const { t } = useLanguage();
  const [state, handleSubmit] = useForm("mbdwrepv");
  const [selectedService, setSelectedService] = useState("");

  useLayoutEffect(() => {
    document.body.classList.add("contact-route");
    return () => document.body.classList.remove("contact-route");
  }, []);

  return (
    <>
      <div className="hero-overlap-scroll">
        <Hero
          title={t("hero.contactTitle")}
          script={t("hero.contactScript")}
          className="portfolio-showcase-hero contact-studio-hero"
          visual={
            <div className="contact-hero-media" aria-hidden="true">
              <img
                src={assetPath("assets/contact-hero/nolan-sketch.jpg")}
                alt=""
                width="1920"
                height="1080"
                fetchPriority="high"
                decoding="async"
              />
            </div>
          }
        />
      </div>
      <ScrollSectionEdge color="#000" />

      <section className="contact-studio-page" id="page-content">
        <div className="contact-studio-page__inner">
          <header className="contact-studio-intro" data-reveal>
            <h2>
              <span>{t("contact.brief.title1")}</span>
              <span>{t("contact.brief.title2")}</span>
            </h2>
            <p>{t("contact.brief.intro")}</p>

            <div className="contact-studio-direct">
              <span className="contact-studio-direct__title">{t("contact.brief.direct")}</span>
              <a href="mailto:info@nolandesign.be">info@nolandesign.be <Mail size={20} aria-hidden="true" /></a>
              <a href="tel:+32472085890">+32 472 08 58 90 <Phone size={18} aria-hidden="true" /></a>
              <a href="https://www.instagram.com/nolanweemaelsdesign/" target="_blank" rel="noopener noreferrer">Instagram <Instagram size={18} aria-hidden="true" /></a>
            </div>
          </header>

          <form className="contact-studio-form" onSubmit={handleSubmit} data-reveal>
            {state.succeeded ? (
              <p className="contact-form__status contact-form__status--success" role="status">
                {t("contact.success")}
              </p>
            ) : null}

            <fieldset className="contact-service-picker" disabled={state.submitting || state.succeeded}>
              <legend>{t("contact.serviceTitle")}</legend>
              <div className="contact-service-picker__options">
                {serviceOptions.map(({ value, labelKey, icon: Icon }) => (
                  <label className="contact-service-option" key={value}>
                      <span className="contact-service-option__image-frame" aria-hidden="true">
                      <img
                        className="contact-service-option__image"
                        src={assetPath(value === "other" ? "assets/contact-hero/nolan-sketch.jpg" : `assets/services/${value}-1800.jpg`)}
                        srcSet={value === "other" ? undefined : `${assetPath(`assets/services/${value}-800.jpg`)} 800w, ${assetPath(`assets/services/${value}-1800.jpg`)} 1800w`}
                        sizes="(max-width: 640px) 46vw, (max-width: 1000px) 30vw, 19vw"
                        alt=""
                        width="1800"
                        height="550"
                        loading="lazy"
                        decoding="async"
                      />
                      </span>
                    <input
                      className="sr-only"
                      type="radio"
                      name="service"
                      value={value}
                      checked={selectedService === value}
                      onChange={() => setSelectedService(value)}
                      required
                    />
                    <span className="contact-service-option__title">{t(labelKey)}</span>
                    <Icon className="contact-service-option__icon" aria-hidden="true" size={20} />
                    <Check className="contact-service-option__check" aria-hidden="true" size={20} />
                  </label>
                ))}
              </div>
              <ValidationError className="contact-form__error" field="service" errors={state.errors} />
            </fieldset>

            {selectedService === "other" ? (
              <label className="contact-service-other">
                <span>{t("contact.serviceTitle")}</span>
                <input
                  type="text"
                  name="service_other"
                  placeholder={t("contact.servicePlaceholder")}
                  required
                  autoFocus
                  disabled={state.submitting || state.succeeded}
                />
              </label>
            ) : null}



            <fieldset className="contact-brief-details" disabled={state.submitting || state.succeeded}>
              <legend className="sr-only">{t("contact.brief.details")}</legend>
              <div className="contact-brief-details__fields">
            <label className="contact-studio-form__half">
              <span>{t("contact.name")}</span>
              <input type="text" name="name" autoComplete="name" required disabled={state.submitting || state.succeeded} />
            </label>

            <label className="contact-studio-form__half">
              <span>{t("contact.contactField")}</span>
              <input type="text" name="contact" autoComplete="email" required disabled={state.submitting || state.succeeded} />
              <ValidationError className="contact-form__error" field="contact" errors={state.errors} />
            </label>

              </div>
            </fieldset>

            <label className="contact-brief-message">
              <span>{t("contact.brief.message")}</span>
              <textarea name="message" placeholder={t("contact.brief.placeholder")} rows={4} required disabled={state.submitting || state.succeeded} />
              <ValidationError className="contact-form__error" field="message" errors={state.errors} />
            </label>



            <ValidationError className="contact-form__error contact-form__error--form" errors={state.errors} />

            <div className="contact-brief-submit">
            <button type="submit" data-cursor="merge" data-sending={state.submitting} disabled={state.submitting || state.succeeded}>
              <ButtonTextStagger text={state.submitting ? t("contact.sending") : t("contact.brief.send")} />
            </button>
            </div>
          </form>


        </div>
      </section>


    </>
  );
}
