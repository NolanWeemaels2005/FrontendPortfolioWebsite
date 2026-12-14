import type { ReactNode } from "react";
import { HeroScrollCue } from "./HeroScrollCue";

type HeroProps = {
  title: string;
  script: string;
  scrollTarget?: string;
  className?: string;
  visual?: ReactNode;
};

export function Hero({
  title,
  script,
  scrollTarget = "page-content",
  className = "",
  visual,
}: HeroProps) {
  return (
    <section className={`hero section-purple ${className}`}>
      <div className="hero__inner">
        {visual}

        <div className="hero-copy">
          <span className="hero-title-mask">
            <h1 className="hero-title">{title}</h1>
          </span>
          <span className="hero-script-mask">
            <p className="hero-script">{script}</p>
          </span>
        </div>

        <HeroScrollCue target={scrollTarget} />
      </div>
    </section>
  );
}
