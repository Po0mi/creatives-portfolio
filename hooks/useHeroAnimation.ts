import { useEffect, RefObject } from "react";
import gsap from "gsap";

/**
 * Drives all GSAP animations for the Hero section.
 *
 * - Mount: full entrance timeline (headline → sub → cta → bottom strip)
 * - Per-slide: subtle text re-stagger once the CSS enter transition settles
 */
export function useHeroAnimation(
  heroRef: RefObject<HTMLElement | null>,
  activeIndex: number
) {
  // ── Initial entrance ────────────────────────────────────
  useEffect(() => {
    if (!heroRef.current) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ defaults: { ease: "power4.out", clearProps: "all" } })
        .from(".hero__headline-line", {
          y: 72,
          opacity: 0,
          duration: 1.1,
          stagger: 0.13,
        })
        .from(
          ".hero__sub",
          { y: 28, opacity: 0, duration: 0.9 },
          "-=0.6"
        )
        .from(
          ".hero__cta",
          { y: 18, opacity: 0, duration: 0.75 },
          "-=0.55"
        )
        .from(
          ".hero__bottom",
          { y: 44, opacity: 0, duration: 1, ease: "power3.out" },
          "-=0.85"
        );
    }, heroRef);

    return () => ctx.revert();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Per-slide text re-stagger ───────────────────────────
  // Fires after the CSS enter animation (450 ms) has settled.
  useEffect(() => {
    if (activeIndex === 0) return; // initial slide handled above

    const id = setTimeout(() => {
      if (!heroRef.current) return;

      const ctx = gsap.context(() => {
        gsap
          .timeline({ defaults: { ease: "power3.out", clearProps: "all" } })
          .from(".hero__headline-line", {
            y: 24,
            opacity: 0,
            duration: 0.65,
            stagger: 0.1,
          })
          .from(
            ".hero__sub",
            { y: 14, opacity: 0, duration: 0.55 },
            "-=0.4"
          )
          .from(
            ".hero__cta",
            { opacity: 0, duration: 0.45 },
            "-=0.35"
          );
      }, heroRef);

      // ctx is fire-and-forget; GSAP clears props on completion via clearProps
      return () => ctx.revert();
    }, 460); // just after the 450 ms CSS enter finishes

    return () => clearTimeout(id);
  }, [activeIndex]); // eslint-disable-line react-hooks/exhaustive-deps
}
