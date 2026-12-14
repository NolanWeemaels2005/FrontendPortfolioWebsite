import { useRef, type ReactNode } from "react";
import { useArtworkReveal } from "../hooks/useArtworkReveal";
import "../styles/site-motion.css";

export function CaseArtwork({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useArtworkReveal(ref);
  return <figure ref={ref} className="case-feature__image case-artwork">{children}</figure>;
}
