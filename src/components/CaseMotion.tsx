import { useEffect, useRef } from "react";

export function CaseMotion({ src, poster, title, projectKey }: { src: string; poster: string; title: string; projectKey?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const motion = window.matchMedia("(any-pointer: coarse), (prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden && !motion.matches) void video.play().catch(() => {});
      else if (!visible || document.hidden) video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }, { threshold: .15 });
    observer.observe(video);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [src]);
  return <figure className="case-motion" data-project={projectKey}>
    <video ref={ref} src={src} poster={poster} aria-label={title} muted loop playsInline controls preload="none" />
  </figure>;
}
