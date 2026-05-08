"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import gsap from "gsap";
import "./Hero.scss";
import { useHeroAnimation } from "@/hooks/useHeroAnimation";

const VIDEOS = [
  {
    id: 0,
    src: "/videos/grab ad.webm",
    label: "Grab Ad",
    headline: ["A CREATIVE STUDIO POWERED BY VISION"],
    sub: "Crafting Films, Commercials, and Brand Stories With Cinematic Precision, at the Speed of Culture.",
  },
  {
    id: 1,
    src: "/videos/i get papers.webm",
    label: "I Get Papers",
    headline: ["MOTION THAT MOVES PEOPLE FORWARD"],
    sub: "High-impact visuals built for brands that refuse to be ignored — bold, sharp, and unforgettable.",
  },
  {
    id: 2,
    src: "/videos/wave to earth.webm",
    label: "Wave to Earth",
    headline: ["STORIES TOLD WITH LIGHT AND INTENTION"],
    sub: "Cinematic editing and colour that turns raw footage into something audiences feel, not just watch.",
  },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [volume, setVolume] = useState(0.8);
  const [videoAnimClass, setVideoAnimClass] = useState("");
  const [contentAnimClass, setContentAnimClass] = useState("");
  const heroRef  = useRef<HTMLElement>(null);
  const bgRef    = useRef<HTMLVideoElement>(null);
  const glowRef  = useRef<HTMLDivElement>(null);
  const cooldown = useRef(false);
  const isOverSound = useRef(false);
  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  useHeroAnimation(heroRef, activeIndex);

  // Mouse-tracking ambient glow
  useEffect(() => {
    const glow = glowRef.current;
    if (!glow) return;
    gsap.set(glow, { xPercent: -50, yPercent: -50, x: window.innerWidth / 2, y: window.innerHeight / 2 });
    const gx = gsap.quickTo(glow, "x", { duration: 1.4, ease: "power2.out" });
    const gy = gsap.quickTo(glow, "y", { duration: 1.4, ease: "power2.out" });
    const onMove = (e: MouseEvent) => { gx(e.clientX); gy(e.clientY); };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const vid = bgRef.current;
    if (!vid) return;
    vid.load();
    vid.play().catch(() => {});
  }, [activeIndex]);

  useEffect(() => {
    const vid = bgRef.current;
    if (!vid) return;
    vid.muted = muted;
    vid.volume = volume;
  }, [muted, volume]);

  const navigate = useCallback((next: number, dir: "left" | "right") => {
    if (cooldown.current || next === activeIndexRef.current) return;
    cooldown.current = true;
    const enterDir = dir === "left" ? "right" : "left";

    setMuted(true);
    setVideoAnimClass(`hero__bg-video--exit-${dir}`);
    setContentAnimClass(`hero__content--exit-${dir} hero__content--sliding`);

    setTimeout(() => {
      setActiveIndex(next);
      setVideoAnimClass(`hero__bg-video--enter-${enterDir}`);
      setContentAnimClass(`hero__content--enter-${enterDir} hero__content--sliding`);

      setTimeout(() => {
        setVideoAnimClass("");
        setContentAnimClass("");
        cooldown.current = false;
      }, 460);
    }, 380);
  }, []);

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();

      if (isOverSound.current) {
        setVolume((prev) => {
          const next = Math.min(1, Math.max(0, prev + (e.deltaY < 0 ? 0.1 : -0.1)));
          setMuted(next === 0);
          return next;
        });
        return;
      }

      const current = activeIndexRef.current;
      if (e.deltaY > 0) {
        navigate(Math.min(current + 1, VIDEOS.length - 1), "left");
      } else {
        navigate(Math.max(current - 1, 0), "right");
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, [navigate]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (val === 0) setMuted(true);
    else setMuted(false);
  };

  const toggleMute = () => setMuted((m) => !m);

  const displayVolume = muted ? 0 : volume;

  return (
    <section ref={heroRef} className="hero" id="hero">
      {/* Ken-burns wrapper keeps zoom separate from slide animations */}
      <div className="hero__video-wrap">
        <video
          ref={bgRef}
          className={`hero__bg-video ${videoAnimClass}`}
          src={VIDEOS[activeIndex].src}
          autoPlay
          muted
          loop
          playsInline
        />
      </div>

      <div className="hero__overlay" />
      <div ref={glowRef} className="hero__glow" />

      <div className={`hero__content ${contentAnimClass}`}>
        <h1 className="hero__headline">
          {VIDEOS[activeIndex].headline.map((line, i) => (
            <span key={i} className="hero__headline-line">
              {line}
            </span>
          ))}
        </h1>
        <p className="hero__sub">{VIDEOS[activeIndex].sub}</p>
        <Link href="/projects" className="hero__cta">
          VIEW PROJECTS <span aria-hidden="true">&#9654;</span>
        </Link>
      </div>

      <div className="hero__bottom">
        <div
          className="hero__sound-ctrl"
          onMouseEnter={() => {
            isOverSound.current = true;
          }}
          onMouseLeave={() => {
            isOverSound.current = false;
          }}
        >
          <div className="hero__volume">
            <input
              type="range"
              className="hero__volume-slider"
              min="0"
              max="1"
              step="0.01"
              value={displayVolume}
              onChange={handleVolumeChange}
              aria-label="Volume"
              style={{
                background: `linear-gradient(to right, #fff ${displayVolume * 100}%, rgba(255,255,255,0.25) ${displayVolume * 100}%)`,
              }}
            />
          </div>

          <button
            className="hero__sound-btn"
            onClick={toggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
          >
            {muted || volume === 0 ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              </svg>
            )}
            <span className="hero__sound-label">play sound</span>
          </button>
        </div>

        <div className="hero__strip">
          {VIDEOS.map((v, i) => (
            <button
              key={v.id}
              className={`hero__thumb${i === activeIndex ? " hero__thumb--active" : ""}`}
              onClick={() =>
                navigate(i, i > activeIndexRef.current ? "left" : "right")
              }
              aria-label={`Play ${v.label}`}
            >
              <video
                src={v.src}
                muted
                playsInline
                className="hero__thumb-video"
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
