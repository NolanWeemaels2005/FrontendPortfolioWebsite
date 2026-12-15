import { ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useLanguage } from "../i18n/LanguageContext";

/** Mobile scroll story; desktop keeps the original spread layout. */
export function CaseImageSequence({ children, count, label, layout, columns }: {
  children: ReactNode; count: number; label: string; layout: string; columns: string;
}) {
  const { t } = useLanguage();
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const meter = useRef<HTMLSpanElement>(null);
  const travel = useRef(0);
  const [driven, setDriven] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [current, setCurrent] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });

  useEffect(() => {
    const host = root.current!, stage = panel.current!, track = rail.current!;
    const query = window.matchMedia("(hover: hover) and (pointer: fine) and (max-width: 768px) and (min-height: 560px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const showProgress = () => {
      const max = track.scrollWidth - track.clientWidth;
      const progress = max > 0 ? track.scrollLeft / max : 0;
      const first = track.children[0] as HTMLElement;
      const second = track.children[1] as HTMLElement;
      const step = second.offsetLeft - first.offsetLeft;
      setCurrent(max > 0 && track.scrollLeft >= max - 1 ? count - 1 : Math.min(count - 1, Math.round(track.scrollLeft / (step || 1))));
      const start = track.scrollLeft <= 1;
      const end = max <= 0 || track.scrollLeft >= max - 1;
      setEdges(previous => previous.start === start && previous.end === end ? previous : { start, end });
      meter.current?.style.setProperty("transform", `scaleX(${(1 + progress * (count - 1)) / count})`);
    };
    const update = () => {
      frame = 0;
      if (!query.matches || travel.current <= 0) return;
      const top = parseFloat(getComputedStyle(stage).top);
      const progress = Math.max(0, Math.min(1, (top - host.getBoundingClientRect().top) / travel.current));
      track.scrollLeft = progress * travel.current;
      showProgress();
    };
    const schedule = () => { if (query.matches && !frame) frame = requestAnimationFrame(update); };
    const measure = () => {
      host.dataset.driven = String(query.matches);
      setDriven(query.matches);
      setMobile(window.matchMedia("(max-width: 768px)").matches);
      travel.current = Math.max(0, track.scrollWidth - track.clientWidth);
      host.style.height = query.matches ? `${stage.offsetHeight + travel.current}px` : "";
      update();
      showProgress();
    };
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(track);
    query.addEventListener("change", measure);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", schedule, { passive: true });
    track.addEventListener("scroll", showProgress, { passive: true });
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      query.removeEventListener("change", measure);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", schedule);
      track.removeEventListener("scroll", showProgress);
      host.style.height = "";
      delete host.dataset.driven;
    };
  }, [count]);

  function goTo(index: number) {
    const track = rail.current!, host = root.current!, stage = panel.current!;
    const target = Math.max(0, Math.min(count - 1, index));
    const first = track.children[0] as HTMLElement;
    const selected = track.children[target] as HTMLElement;
    const distance = Math.min(track.scrollWidth - track.clientWidth, selected.offsetLeft - first.offsetLeft);
    if (driven) {
      window.scrollTo({ top: window.scrollY + host.getBoundingClientRect().top - parseFloat(getComputedStyle(stage).top) + distance, behavior: "instant" });
    } else {
      track.scrollTo({ left: distance, behavior: "instant" });
    }
  }

  return <div ref={root} className="case-sequence" role="region" aria-label={label}>
    <div ref={panel} className="case-sequence__panel">
      <div className="case-sequence__controls">
        <span className="case-sequence__hint">{driven ? <ArrowDown size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}{t(driven ? "case.scrollDown" : "case.swipe")}</span>
        <span className="case-sequence__count" aria-live="off">{current + 1} / {count}</span>
        <button type="button" onClick={() => goTo(current - 1)} disabled={edges.start} aria-label={t("case.previous")}><ArrowLeft size={18} /></button>
        <button type="button" onClick={() => goTo(current + 1)} disabled={edges.end} aria-label={t("case.next")}><ArrowRight size={18} /></button>
      </div>
      <div ref={rail} className={`case-spread case-spread--${layout} case-spread--sequence`}
        style={{ "--case-columns": columns } as CSSProperties} tabIndex={mobile ? 0 : undefined}
        onKeyDown={event => {
          if (mobile && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
            event.preventDefault();
            goTo(current + (event.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onFocusCapture={event => {
          if (!driven || event.target === event.currentTarget || !(event.target as HTMLElement).matches(":focus-visible")) return;
          const figure = (event.target as HTMLElement).closest("figure");
          const index = Array.from(event.currentTarget.children).indexOf(figure as Element);
          const bounds = figure?.getBoundingClientRect();
          const viewport = event.currentTarget.getBoundingClientRect();
          if (index >= 0 && bounds && (bounds.left < viewport.left - 1 || bounds.right > viewport.right + 1)) goTo(index);
        }}>
        {children}
      </div>
      <div className="case-sequence__progress" aria-hidden="true"><span ref={meter} /></div>
    </div>
  </div>;
}
