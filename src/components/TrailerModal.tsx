import { useEffect } from "react";
import type { Video } from "../types/tmdb";

interface TrailerModalProps {
  trailer: Video;
  movieTitle: string;
  onClose: () => void;
}

function TrailerModal({ trailer, movieTitle, onClose }: TrailerModalProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${movieTitle} trailer`}
      className="trailer-modal"
      onClick={onClose}
    >
      <div
        className="trailer-modal__panel"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="trailer-modal__header">
          <p className="trailer-modal__title">{trailer.name}</p>
          <button
            type="button"
            autoFocus
            onClick={onClose}
            aria-label="Close trailer"
            className="trailer-modal__close"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="size-5"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </button>
        </div>

        <div className="trailer-modal__video">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0`}
            title={`${movieTitle} trailer`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}

export default TrailerModal;
