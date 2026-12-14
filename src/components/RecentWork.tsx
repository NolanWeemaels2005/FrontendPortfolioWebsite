import { useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { getProjectCaseStudy } from "../data/projectCaseStudies";
import { portfolioHoverImages } from "../data/portfolioHoverImages";
import { useLanguage } from "../i18n/LanguageContext";
import type { Project } from "../types/project";
import "../styles/recent-work.css";
import "../styles/site-motion.css";
import { useArtworkReveal } from "../hooks/useArtworkReveal";

const services = ["branding", "webdesign", "promo", "socialMedia", "merchandise"];

function RecentArtwork({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useArtworkReveal(ref);
  return <div ref={ref} className="recent-work__image">{children}</div>;
}

export function RecentWork({ projects }: { projects: Project[] }) {
  const { t } = useLanguage();
  const [service, setService] = useState("");
  // Preserve the portfolio's curated order and use its exact preview images.
  const seen = new Set<string>();
  const matchingProjects = projects.flatMap(project => {
    const facts = getProjectCaseStudy(project.slug);
    const key = facts?.heroImage;
    if (!key || seen.has(key) || !portfolioHoverImages[key]) return [];
    seen.add(key);
    if (service && !facts.services.includes(service)) return [];
    return [{ project, facts, image: portfolioHoverImages[key] }];
  }).slice(0, 4);

  return (
    <section className="recent-work" aria-labelledby="recent-work-title">
      <div className="recent-work__header">
        <h2 id="recent-work-title">{t("home.recentWork")}</h2>
        <div className="recent-work__filters" role="group" aria-label={t("filter.service")}>
          {["", ...services].map(value => (
            <button type="button" key={value} aria-pressed={service === value} onClick={() => setService(value)} aria-controls="recent-work-projects">
              {value ? t(`portfolio.service.${value}`) : t("filter.all")}
            </button>
          ))}
        </div>
      </div>
      <div className="recent-work__grid" id="recent-work-projects">
        {matchingProjects.map(({ project, facts, image }) => (
          <Link className="recent-work__card" key={project.slug} to={`/portfolio/${project.slug}/`} data-cursor="project">
            <RecentArtwork>
              <img {...image} sizes="(max-width: 640px) 90vw, (max-width: 1024px) 46vw, 23vw" alt="" loading="lazy" decoding="async" />
            </RecentArtwork>
            <h3>{project.titleKey ? t(project.titleKey) : project.title}</h3>
            <p>{facts.services.map(value => t(`portfolio.service.${value}`)).join(" · ")}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
