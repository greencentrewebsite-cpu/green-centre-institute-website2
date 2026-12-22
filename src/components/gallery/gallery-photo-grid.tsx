"use client";

import Image from "next/image";
import { useEffect, useState, useCallback, useRef } from "react";
import { galleryImageSrc as encodeSrc, type GalleryPhoto } from "@/lib/gallery-content";

const SWIPE_THRESHOLD_PX = 50;

export function GalleryPhotoGrid({ photos, title }: { photos: readonly GalleryPhoto[]; title: string }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const isOpen = activeIndex !== null;

  const close = useCallback(() => {
    setActiveIndex(null);
    triggerRef.current?.focus();
  }, []);

  const move = useCallback(
    (step: number) => {
      setActiveIndex((current) => {
        if (current === null || photos.length === 0) return current;
        return (current + step + photos.length) % photos.length;
      });
    },
    [photos.length],
  );

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, close, move]);

  if (photos.length === 0) {
    return (
      <div className="gallery-empty">
        <p>Photographs for {title} will be added when they are available.</p>
      </div>
    );
  }

  const active = activeIndex === null ? null : photos[activeIndex];

  return (
    <>
      <ul className="gallery-thumbs">
        {photos.map((photo, index) => (
          <li key={photo.src}>
            <button
              aria-label={`Open photograph ${index + 1} of ${photos.length}: ${photo.caption}`}
              onClick={(event) => {
                triggerRef.current = event.currentTarget;
                setActiveIndex(index);
              }}
              type="button"
            >
              <Image alt={photo.alt} height={300} src={encodeSrc(photo.src)} width={400} />
            </button>
          </li>
        ))}
      </ul>

      {active && activeIndex !== null ? (
        <PhotoViewer
          activeIndex={activeIndex}
          onClose={close}
          onSelect={setActiveIndex}
          onStep={move}
          photo={active}
          photos={photos}
        />
      ) : null}
    </>
  );
}

type PhotoViewerProps = {
  activeIndex: number;
  photo: GalleryPhoto;
  photos: readonly GalleryPhoto[];
  onClose: () => void;
  onSelect: (index: number) => void;
  onStep: (step: number) => void;
};

function PhotoViewer({ activeIndex, photo, photos, onClose, onSelect, onStep }: PhotoViewerProps) {
  const touchStartX = useRef<number | null>(null);

  return (
    <div
      aria-label={`Photograph viewer: ${photo.caption}`}
      aria-modal="true"
      className="gallery-viewer"
      onTouchEnd={(event) => {
        if (touchStartX.current === null) return;
        const delta = event.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
        onStep(delta < 0 ? 1 : -1);
      }}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0].clientX;
      }}
      role="dialog"
    >
      <div className="gallery-viewer-top">
        <p>
          {activeIndex + 1} / {photos.length}
        </p>
        <button autoFocus onClick={onClose} type="button">
          Close
        </button>
      </div>
      <div className="gallery-viewer-stage">
        <button aria-label="Previous photograph" onClick={() => onStep(-1)} type="button">
          Previous
        </button>
        <figure className="gallery-viewer-image">
          <Image alt={photo.alt} fill sizes="100vw" src={encodeSrc(photo.src)} />
        </figure>
        <button aria-label="Next photograph" onClick={() => onStep(1)} type="button">
          Next
        </button>
      </div>
      <p>{photo.caption}</p>
      <ul className="gallery-viewer-filmstrip">
        {photos.map((item, index) => (
          <li key={item.src}>
            <button
              aria-current={index === activeIndex ? "true" : undefined}
              aria-label={`Show photograph ${index + 1}`}
              onClick={() => onSelect(index)}
              type="button"
            >
              <Image alt="" height={56} src={encodeSrc(item.src)} width={80} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
