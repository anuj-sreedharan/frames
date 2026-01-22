"use client";

import Image from "next/image";
import { useCallback, useEffect } from "react";
import type { ImageFile } from "@/lib/get-images";

type Props = Readonly<{
  image: ImageFile | null;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  currentIndex: number;
  totalCount: number;
}>;

export function ImageLightbox({
  image,
  onClose,
  onPrev,
  onNext,
  currentIndex,
  totalCount,
}: Props) {
  // Keyboard navigation
  useEffect(() => {
    if (!image) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          onPrev();
          break;
        case "ArrowRight":
          onNext();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [image, onClose, onPrev, onNext]);

  const handleBackdropClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === e.currentTarget) {
        onClose();
      }
    },
    [onClose],
  );

  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm"
      onClick={handleBackdropClick}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Viewing ${image.title}`}
    >
      {/* Close button */}
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        aria-label="Close"
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      </button>

      {/* Previous button */}
      <button
        type="button"
        onClick={onPrev}
        className="absolute left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        aria-label="Previous image"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      {/* Next button */}
      <button
        type="button"
        onClick={onNext}
        className="absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20"
        aria-label="Next image"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M9 18l6-6-6-6" />
        </svg>
      </button>

      {/* Image container - use actual dimensions */}
      <div
        className="relative"
        style={{
          maxWidth: "90vw",
          maxHeight: "85vh",
          aspectRatio: `${image.width} / ${image.height}`,
        }}
      >
        <Image
          src={image.src}
          alt={image.title}
          width={image.width}
          height={image.height}
          className="pointer-events-none h-auto max-h-[85vh] w-auto max-w-[90vw] select-none object-contain"
          onContextMenu={(e) => e.preventDefault()}
          draggable={false}
          priority
        />
        {/* Transparent overlay to prevent image interaction */}
        <div
          className="absolute inset-0"
          onContextMenu={(e) => e.preventDefault()}
          aria-hidden="true"
        />
      </div>

      {/* Image info */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6">
        <div className="mx-auto max-w-4xl">
          <span className="mb-1 block text-xs font-medium uppercase tracking-wider text-white/60">
            {image.category}
          </span>
          <h2 className="text-xl font-medium text-white md:text-2xl">
            {image.title}
          </h2>
          <div className="mt-2 flex items-center gap-4 text-sm text-white/50">
            <span>
              {currentIndex} of {totalCount}
            </span>
            <span>•</span>
            <span>
              {image.width} × {image.height}
            </span>
          </div>
        </div>
      </div>

      {/* Keyboard hints */}
      <div className="absolute bottom-6 right-6 hidden items-center gap-4 text-xs text-white/30 md:flex">
        <span className="flex items-center gap-1">
          <kbd className="rounded bg-white/10 px-2 py-1">←</kbd>
          <kbd className="rounded bg-white/10 px-2 py-1">→</kbd>
          Navigate
        </span>
        <span className="flex items-center gap-1">
          <kbd className="rounded bg-white/10 px-2 py-1">Esc</kbd>
          Close
        </span>
      </div>
    </div>
  );
}
