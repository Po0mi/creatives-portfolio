"use client";
import { useState, useRef, useEffect } from "react";
import "./Projects.scss";
import { useProjectsAnimation } from "@/hooks/useProjectsAnimation";

type ViewMode = "carousel" | "grid" | "list";

interface Video {
  id: number;
  title: string;
  src: string;
  category: string;
}

const ALL_VIDEOS: Video[] = [
  {
    id: 0,
    title: "Grab Ad",
    src: "/videos/grab ad.webm",
    category: "Commercial",
  },
  {
    id: 1,
    title: "I Get Papers",
    src: "/videos/i get papers.webm",
    category: "Motion Graphics",
  },
  {
    id: 2,
    title: "Wave to Earth",
    src: "/videos/wave to earth.webm",
    category: "Motion Graphics",
  },
  {
    id: 3,
    title: "Ranking Super Bowl Foods",
    src: "/videos/2. Ranking Super Bowl Foods_STYLE 1.webm",
    category: "Content",
  },
  {
    id: 4,
    title: "Kettlebell Chain",
    src: "/videos/8. Kettlebell chain.webm",
    category: "Fitness",
  },
  {
    id: 5,
    title: "What's the Minimum I Need",
    src: "/videos/18.Whats the minimum I need to do to actually see progress.webm",
    category: "Fitness",
  },
  {
    id: 6,
    title: "Get Stronger and Leaner",
    src: "/videos/Copy of 13. Get Stronger and Leaner finished with color grading.webm",
    category: "Fitness",
  },
  {
    id: 7,
    title: "Moses Was The Man",
    src: "/videos/Copy of Moses Was The Man — Not The Mission.webm",
    category: "Cinematic",
  },
  { id: 8, title: "Test 1", src: "/videos/test 1.webm", category: "Test" },
];

type CardState = "active" | "prev" | "next" | "hidden-left" | "hidden-right";

const getCardState = (i: number, active: number): CardState => {
  if (i === active) return "active";
  if (i === active - 1) return "prev";
  if (i === active + 1) return "next";
  if (i < active) return "hidden-left";
  return "hidden-right";
};

export default function Projects() {
  const [viewMode, setViewMode] = useState<ViewMode>("carousel");
  const [activeSlide, setActiveSlide] = useState(0);
  const [modalVideo, setModalVideo] = useState<Video | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const modalVideoRef = useRef<HTMLVideoElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useProjectsAnimation(sectionRef, viewMode);
  // All mutable drag state lives in a single ref to avoid stale-closure issues
  const drag = useRef({
    startX: 0,
    currentX: 0,
    active: false,
    wasDrag: false,
  });

  const openModal = (video: Video) => setModalVideo(video);
  const closeModal = () => {
    modalVideoRef.current?.pause();
    setModalVideo(null);
  };

  const goPrev = () => setActiveSlide((i) => Math.max(0, i - 1));
  const goNext = () =>
    setActiveSlide((i) => Math.min(ALL_VIDEOS.length - 1, i + 1));

  const startDrag = (clientX: number) => {
    drag.current = {
      startX: clientX,
      currentX: clientX,
      active: true,
      wasDrag: false,
    };
    setIsDragging(true);
  };

  const moveDrag = (clientX: number) => {
    if (!drag.current.active) return;
    drag.current.currentX = clientX;
    const delta = clientX - drag.current.startX;
    if (Math.abs(delta) > 5) drag.current.wasDrag = true;
    setDragOffset(delta);
  };

  const endDrag = (clientX: number) => {
    if (!drag.current.active) return;
    const delta = clientX - drag.current.startX;
    const wasDrag = drag.current.wasDrag;
    drag.current.active = false;
    setIsDragging(false);
    setDragOffset(0);
    if (wasDrag) {
      setShowHint(false);
      if (Math.abs(delta) > 80) delta < 0 ? goNext() : goPrev();
    }
  };

  // Auto-dismiss hint after 3 s
  useEffect(() => {
    if (!showHint) return;
    const id = setTimeout(() => setShowHint(false), 3000);
    return () => clearTimeout(id);
  }, [showHint]);

  // Non-passive touchmove so we can preventDefault and block page scroll
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const onTouchMove = (e: TouchEvent) => {
      if (!drag.current.active) return;
      e.preventDefault();
      const clientX = e.touches[0].clientX;
      drag.current.currentX = clientX;
      const delta = clientX - drag.current.startX;
      if (Math.abs(delta) > 5) drag.current.wasDrag = true;
      setDragOffset(delta);
    };
    stage.addEventListener("touchmove", onTouchMove, { passive: false });
    return () => stage.removeEventListener("touchmove", onTouchMove);
  }, []);

  useEffect(() => {
    if (modalVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalVideo, activeSlide]);

  useEffect(() => {
    if (!modalVideo) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeModal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalVideo]);

  useEffect(() => {
    document.body.style.overflow = modalVideo ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [modalVideo]);

  const activeVideo = ALL_VIDEOS[activeSlide];

  return (
    <section
      ref={sectionRef}
      className={`projects${viewMode === "carousel" ? " projects--fullscreen" : ""}`}
      id="projects"
    >
      {/* ── Tabs ── */}
      <div className="projects__tabs">
        <button
          className={`projects__tab${viewMode === "grid" ? " projects__tab--active" : ""}`}
          onClick={() => setViewMode("grid")}
        >
          GRID
        </button>
        <button
          className={`projects__tab${viewMode === "carousel" ? " projects__tab--active" : ""}`}
          onClick={() => setViewMode("carousel")}
        >
          CAROUSEL
        </button>
        <button
          className={`projects__tab${viewMode === "list" ? " projects__tab--active" : ""}`}
          onClick={() => setViewMode("list")}
        >
          LIST
        </button>
      </div>

      {/* ── Carousel ── */}
      {viewMode === "carousel" && (
        <>
          <div
            ref={stageRef}
            className={`projects__stage${isDragging ? " projects__stage--dragging" : ""}`}
            style={
              { "--drag-offset": `${dragOffset}px` } as React.CSSProperties
            }
            onMouseDown={(e) => {
              e.preventDefault();
              startDrag(e.clientX);
            }}
            onMouseMove={(e) => moveDrag(e.clientX)}
            onMouseUp={(e) => endDrag(e.clientX)}
            onMouseLeave={() => {
              if (drag.current.active) endDrag(drag.current.currentX);
            }}
            onTouchStart={(e) => startDrag(e.touches[0].clientX)}
            onTouchEnd={(e) => endDrag(e.changedTouches[0].clientX)}
          >
            {showHint && (
              <div
                className={`projects__drag-hint${isDragging ? " projects__drag-hint--hide" : ""}`}
              >
                <span className="projects__drag-hint-arrow">←</span>
                <span className="projects__drag-hint-label">
                  DRAG TO EXPLORE
                </span>
                <span className="projects__drag-hint-arrow">→</span>
              </div>
            )}

            {ALL_VIDEOS.map((video, i) => {
              const state = getCardState(i, activeSlide);
              return (
                <button
                  key={video.id}
                  className={`projects__card projects__card--${state}`}
                  onClick={() => {
                    if (drag.current.wasDrag) {
                      drag.current.wasDrag = false;
                      return;
                    }
                    if (state === "active") openModal(video);
                    else if (state === "prev") goPrev();
                    else if (state === "next") goNext();
                  }}
                  aria-label={
                    state === "active"
                      ? `Play ${video.title}`
                      : `Go to ${video.title}`
                  }
                  tabIndex={
                    state === "hidden-left" || state === "hidden-right" ? -1 : 0
                  }
                >
                  <div className="projects__card-thumb">
                    <video
                      src={video.src}
                      muted
                      playsInline
                      preload="metadata"
                      className="projects__card-video"
                    />
                    {state === "active" && (
                      <div className="projects__card-overlay">
                        <span className="projects__play-icon">
                          <svg
                            width="28"
                            height="28"
                            viewBox="0 0 24 24"
                            fill="currentColor"
                          >
                            <polygon points="5 3 19 12 5 21 5 3" />
                          </svg>
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Title info */}
          <div className="projects__info">
            <span className="projects__info-category">
              {activeVideo.category}
            </span>
            <h2 className="projects__info-title">
              {activeVideo.title.toUpperCase()}
            </h2>
            <button
              className="projects__info-cta"
              onClick={() => openModal(activeVideo)}
            >
              PLAY PROJECT <span aria-hidden="true">&#9654;</span>
            </button>
          </div>

          {/* Dots */}
          <div className="projects__dots">
            {ALL_VIDEOS.map((_, i) => (
              <button
                key={i}
                className={`projects__dot${i === activeSlide ? " projects__dot--active" : ""}`}
                onClick={() => setActiveSlide(i)}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

        </>
      )}

      {/* ── Grid ── */}
      {viewMode === "grid" && (
        <div className="projects__grid">
          {ALL_VIDEOS.map((video) => (
              <button
                key={video.id}
                className="projects__grid-card"
                onClick={() => openModal(video)}
                aria-label={`Play ${video.title}`}
              >
                <div className="projects__card-thumb">
                  <video
                    src={video.src}
                    muted
                    playsInline
                    preload="metadata"
                    className="projects__card-video"
                  />
                  <div className="projects__card-overlay">
                    <span className="projects__play-icon">
                      <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <polygon points="5 3 19 12 5 21 5 3" />
                      </svg>
                    </span>
                  </div>
                </div>
                <div className="projects__card-info">
                  <span className="projects__card-category">
                    {video.category}
                  </span>
                  <h3 className="projects__card-title">{video.title}</h3>
                </div>
              </button>
          ))}
        </div>
      )}

      {/* ── List ── */}
      {viewMode === "list" && (
        <div className="projects__list">
          {ALL_VIDEOS.map((video, i) => (
              <button
                key={video.id}
                className="projects__list-item"
                onClick={() => openModal(video)}
                aria-label={`Play ${video.title}`}
              >
                <span className="projects__list-num">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div className="projects__list-thumb">
                  <video
                    src={video.src}
                    muted
                    playsInline
                    preload="metadata"
                    className="projects__card-video"
                  />
                </div>
                <div className="projects__list-info">
                  <h3 className="projects__list-title">{video.title}</h3>
                  <span className="projects__list-category">
                    {video.category}
                  </span>
                </div>
                <span className="projects__list-play">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                </span>
              </button>
          ))}
        </div>
      )}

      {/* ── Modal ── */}
      {modalVideo && (
        <div className="projects__modal-overlay" onClick={closeModal}>
          <div className="projects__modal" onClick={(e) => e.stopPropagation()}>
            <div className="projects__modal-header">
              <div>
                <span className="projects__modal-category">
                  {modalVideo.category}
                </span>
                <h3 className="projects__modal-title">{modalVideo.title}</h3>
              </div>
              <button
                className="projects__modal-close"
                onClick={closeModal}
                aria-label="Close"
              >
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
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
            <video
              ref={modalVideoRef}
              className="projects__modal-video"
              src={modalVideo.src}
              controls
              autoPlay
              playsInline
            />
          </div>
        </div>
      )}
    </section>
  );
}
