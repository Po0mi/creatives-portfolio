"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "./Cursor.scss";

const INTERACTIVE =
  'a, button, input, textarea, select, [role="button"], [tabindex]:not([tabindex="-1"])';

export default function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) setActive(true);
  }, []);

  useEffect(() => {
    if (!active || !cursorRef.current || !centerRef.current) return;

    const cursor = cursorRef.current;
    const center = centerRef.current;

    // Anchor the frame so its center tracks the mouse
    gsap.set(cursor, { xPercent: -50, yPercent: -50 });

    const x = gsap.quickTo(cursor, "x", { duration: 0.42, ease: "power3.out" });
    const y = gsap.quickTo(cursor, "y", { duration: 0.42, ease: "power3.out" });

    let prevX = 0;
    let prevY = 0;

    const onMove = (e: MouseEvent) => {
      x(e.clientX);
      y(e.clientY);

      // Skew the frame in the direction of movement
      const vx = e.clientX - prevX;
      const vy = e.clientY - prevY;
      const speed = Math.sqrt(vx * vx + vy * vy);

      if (speed > 2) {
        const skewX = Math.max(-18, Math.min(18, vx * 0.9));
        const skewY = Math.max(-18, Math.min(18, vy * 0.9));
        gsap.to(cursor, {
          skewX,
          skewY,
          duration: 0.15,
          ease: "power2.out",
          overwrite: "auto",
        });
        gsap.to(cursor, {
          skewX: 0,
          skewY: 0,
          duration: 0.65,
          ease: "power3.out",
          delay: 0.1,
          overwrite: false,
        });
      }

      prevX = e.clientX;
      prevY = e.clientY;
    };

    // Hover: frame expands, center dot hides
    const onOver = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest(INTERACTIVE))
        return;
      gsap.to(cursor, {
        scale: 1.7,
        duration: 0.35,
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(center, { scale: 0, duration: 0.2, overwrite: "auto" });
    };

    const onOut = (e: MouseEvent) => {
      if (!(e.target instanceof Element) || !e.target.closest(INTERACTIVE))
        return;
      gsap.to(cursor, {
        scale: 1,
        duration: 0.35,
        ease: "power2.out",
        overwrite: "auto",
      });
      gsap.to(center, { scale: 1, duration: 0.2, overwrite: "auto" });
    };

    // Click: compress then spring back
    const onDown = () =>
      gsap.to(cursor, {
        scale: 0.7,
        duration: 0.1,
        ease: "power2.in",
        overwrite: "auto",
      });
    const onUp = () =>
      gsap.to(cursor, {
        scale: 1,
        duration: 0.5,
        ease: "elastic.out(1, 0.4)",
        overwrite: "auto",
      });

    const onLeave = () => gsap.to(cursor, { opacity: 0, duration: 0.25 });
    const onEnter = () => gsap.to(cursor, { opacity: 1, duration: 0.25 });

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("mouseout", onOut);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("mouseleave", onLeave);
    document.addEventListener("mouseenter", onEnter);

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("mouseout", onOut);
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("mouseleave", onLeave);
      document.removeEventListener("mouseenter", onEnter);
    };
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!active) return null;

  return (
    <div ref={cursorRef} className="cursor">
      <div className="cursor__corner cursor__corner--tl" />
      <div className="cursor__corner cursor__corner--tr" />
      <div className="cursor__corner cursor__corner--br" />
      <div className="cursor__corner cursor__corner--bl" />
      <div ref={centerRef} className="cursor__center" />
    </div>
  );
}
