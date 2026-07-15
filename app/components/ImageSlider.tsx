"use client";

import { useState } from "react";

export default function ImageSlider({
  images,
  alt,
}: {
  images: string[];
  alt: string;
}) {
  const [index, setIndex] = useState(0);

  const go = (e: React.MouseEvent, dir: 1 | -1) => {
    // Cards can be wrapped in a link — don't navigate when using the slider
    e.preventDefault();
    e.stopPropagation();
    setIndex((index + dir + images.length) % images.length);
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Blurred fill behind, so the whole image fits without empty bars */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={images[index]}
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full scale-110 object-cover opacity-70 blur-xl"
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={images[index]}
        alt={`${alt} — screenshot ${index + 1} of ${images.length}`}
        className="relative h-full w-full object-contain"
      />

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => go(e, -1)}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-ink opacity-0 shadow transition-opacity hover:bg-cream group-hover:opacity-100"
          >
            ←
          </button>
          <button
            type="button"
            onClick={(e) => go(e, 1)}
            aria-label="Next image"
            className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-ink opacity-0 shadow transition-opacity hover:bg-cream group-hover:opacity-100"
          >
            →
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === index ? "w-5 bg-accent" : "w-1.5 bg-cream/70"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
