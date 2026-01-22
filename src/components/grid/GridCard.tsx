"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import type { ImageFile } from "@/lib/get-images";

type Props = Readonly<{
  image: ImageFile;
  index: number;
  onClick?: (image: ImageFile) => void;
}>;

export function GridCard({ image, index, onClick }: Props) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLButtonElement>(null);

  const handleClick = useCallback(() => {
    onClick?.(image);
  }, [image, onClick]);

  // Stagger animation delay based on index
  const staggerDelay = (index % 12) * 0.05;

  return (
    <button
      ref={cardRef}
      type="button"
      className="animate-fade-in-up group relative w-full cursor-pointer overflow-hidden rounded-lg bg-white/5"
      style={{
        // Use natural aspect ratio from image dimensions
        aspectRatio: `${image.width} / ${image.height}`,
        animationDelay: `${staggerDelay}s`,
      }}
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      aria-label={`View ${image.title}`}
    >
      {/* Image */}
      <div className="absolute inset-0">
        <div
          className="absolute inset-0 transition-transform duration-500 ease-out"
          style={{
            transform: isHovered ? "scale(1.05)" : "scale(1)",
          }}
        >
          <Image
            src={image.src}
            alt={image.title}
            fill
            className="pointer-events-none select-none object-cover"
            style={{
              opacity: isLoaded ? 1 : 0,
              transition: "opacity 0.4s ease",
            }}
            onLoad={() => setIsLoaded(true)}
            onContextMenu={(e) => e.preventDefault()}
            draggable={false}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            loading={index < 8 ? "eager" : "lazy"}
          />

          {/* Loading skeleton */}
          {!isLoaded && (
            <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-white/5 to-white/10" />
          )}
        </div>
      </div>

      {/* Gradient overlay */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          background: isHovered
            ? "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.2) 50%, transparent 100%)"
            : "linear-gradient(to top, rgba(0,0,0,0.5) 0%, transparent 40%)",
        }}
      />

      {/* Content */}
      <div className="absolute inset-x-0 bottom-0 p-4">
        {/* Category */}
        <span
          className="mb-1 block text-[10px] font-medium uppercase tracking-wider text-white/60 transition-all duration-300"
          style={{
            transform: isHovered ? "translateY(0)" : "translateY(4px)",
            opacity: isHovered ? 1 : 0.7,
          }}
        >
          {image.category}
        </span>

        {/* Title */}
        <h3
          className="text-sm font-medium text-white transition-all duration-300 md:text-base"
          style={{
            transform: isHovered ? "translateY(0)" : "translateY(4px)",
          }}
        >
          {image.title}
        </h3>

        {/* Dimensions badge */}
        <div
          className="mt-2 flex items-center gap-2 transition-all duration-300"
          style={{
            opacity: isHovered ? 1 : 0,
            transform: isHovered ? "translateY(0)" : "translateY(8px)",
          }}
        >
          <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] text-white/60">
            {image.width} × {image.height}
          </span>
        </div>
      </div>

      {/* Border on hover */}
      <div
        className="pointer-events-none absolute inset-0 rounded-lg border transition-all duration-300"
        style={{
          borderColor: isHovered ? "rgba(255,255,255,0.2)" : "transparent",
        }}
      />
    </button>
  );
}
