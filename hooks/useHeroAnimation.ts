import { useEffect, RefObject } from "react";
import gsap from "gsap";

export function useHeroAnimation(
  heroRef: RefObject<HTMLElement | null>,
  _activeIndex: number
) {
  // ── Initial entrance (bottom strip only) ────────────────
  useEffect(() => {
    if (!heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".hero__bottom", {
        y: 44,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        clearProps: "all",
      });
    }, heroRef);

    return () => ctx.revert();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
