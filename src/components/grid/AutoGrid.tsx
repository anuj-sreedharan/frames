"use client";

import { useCallback, useState } from "react";
import type { ImageFile } from "@/lib/get-images";
import { GridCard } from "./GridCard";
import { ImageLightbox } from "./ImageLightbox";

type Props = Readonly<{
  images: ImageFile[];
  categories: string[];
}>;

export function AutoGrid({ images, categories }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedImage, setSelectedImage] = useState<ImageFile | null>(null);

  // Filter images by category
  const filteredImages =
    selectedCategory === "All"
      ? images
      : images.filter((img) => img.category === selectedCategory);

  const handleImageClick = useCallback((image: ImageFile) => {
    setSelectedImage(image);
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const handlePrevImage = useCallback(() => {
    if (!selectedImage) return;
    const currentIndex = filteredImages.findIndex(
      (img) => img.id === selectedImage.id,
    );
    const prevIndex =
      (currentIndex - 1 + filteredImages.length) % filteredImages.length;
    setSelectedImage(filteredImages[prevIndex]);
  }, [selectedImage, filteredImages]);

  const handleNextImage = useCallback(() => {
    if (!selectedImage) return;
    const currentIndex = filteredImages.findIndex(
      (img) => img.id === selectedImage.id,
    );
    const nextIndex = (currentIndex + 1) % filteredImages.length;
    setSelectedImage(filteredImages[nextIndex]);
  }, [selectedImage, filteredImages]);

  return (
    <>
      {/* Category filter */}
      <div className="mb-8 flex flex-wrap items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => setSelectedCategory("All")}
          className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all duration-200 ${
            selectedCategory === "All"
              ? "bg-white text-black"
              : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
          }`}
        >
          All ({images.length})
        </button>
        {categories.map((category) => {
          const count = images.filter(
            (img) => img.category === category,
          ).length;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition-all duration-200 ${
                selectedCategory === category
                  ? "bg-white text-black"
                  : "bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
              }`}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      {/* Image count */}
      <div className="mb-6 text-center text-sm text-white/40">
        Showing {filteredImages.length} image
        {filteredImages.length !== 1 ? "s" : ""}
      </div>

      {/* Masonry Grid using CSS columns with Tailwind */}
      {filteredImages.length > 0 ? (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 2xl:columns-4">
          {filteredImages.map((image, index) => (
            <div key={image.id} className="mb-4 break-inside-avoid">
              <GridCard
                image={image}
                index={index}
                onClick={handleImageClick}
              />
            </div>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <div className="mb-4 text-6xl">📷</div>
          <h3 className="mb-2 text-xl font-medium text-white">
            No images found
          </h3>
          <p className="text-white/50">
            Add images to the{" "}
            <code className="rounded bg-white/10 px-2 py-1">public/images</code>{" "}
            folder
          </p>
        </div>
      )}

      {/* Lightbox */}
      <ImageLightbox
        image={selectedImage}
        onClose={handleCloseLightbox}
        onPrev={handlePrevImage}
        onNext={handleNextImage}
        currentIndex={
          selectedImage
            ? filteredImages.findIndex((img) => img.id === selectedImage.id) + 1
            : 0
        }
        totalCount={filteredImages.length}
      />
    </>
  );
}
