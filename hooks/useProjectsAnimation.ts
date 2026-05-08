import { useEffect, RefObject } from "react";
import gsap from "gsap";

type ViewMode = "carousel" | "grid" | "list";

/**
 * Drives all GSAP animations for the Projects section.
 *
 * - Mount: tabs slide down
 * - viewMode change: animates the newly rendered content
 *   - carousel → active card scales up, info + dots rise
 *   - grid     → cards stagger up
 *   - list     → items stagger in from the left
 */
export function useProjectsAnimation(
  sectionRef: RefObject<HTMLElement | null>,
  viewMode: ViewMode
) {
  // ── Tabs entrance on mount ──────────────────────────────
  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from(".projects__tab", {
        y: -18,
        opacity: 0,
        duration: 0.6,
        stagger: 0.09,
        ease: "power3.out",
        clearProps: "all",
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Content animation on view switch ───────────────────
  useEffect(() => {
    if (!sectionRef.current) return;

    const ctx = gsap.context(() => {
      if (viewMode === "carousel") {
        gsap
          .timeline({ defaults: { ease: "power3.out", clearProps: "all" } })
          .from(".projects__card--active", {
            scale: 0.88,
            opacity: 0,
            duration: 0.75,
          })
          .from(
            ".projects__card--prev, .projects__card--next",
            { opacity: 0, duration: 0.5 },
            "-=0.4"
          )
          .from(
            ".projects__info",
            { y: 28, opacity: 0, duration: 0.6 },
            "-=0.45"
          )
          .from(
            ".projects__dots",
            { y: 16, opacity: 0, duration: 0.5 },
            "-=0.4"
          );
      } else if (viewMode === "grid") {
        gsap.from(".projects__grid-card", {
          y: 40,
          opacity: 0,
          duration: 0.7,
          stagger: 0.07,
          ease: "power3.out",
          clearProps: "all",
        });
      } else if (viewMode === "list") {
        gsap.from(".projects__list-item", {
          x: -28,
          opacity: 0,
          duration: 0.55,
          stagger: 0.06,
          ease: "power3.out",
          clearProps: "all",
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [viewMode]); // eslint-disable-line react-hooks/exhaustive-deps
}
