"use client";

import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Thumbs, Zoom } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import Image from "next/image";
import { X, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/thumbs";
import "swiper/css/zoom";

import { Button } from "@/components/ui/button";

interface MealImageCarouselProps {
  mainImage: string;
  images?: { image_url: string }[];
  alt: string;
  /** Optional overlay (badges) rendered on top of the main swiper */
  children?: React.ReactNode;
}

// ✅ Custom rounded nav button — responsive size + position
function NavButton({
  onClick,
  position,
  ariaLabel,
  children,
}: {
  onClick: () => void;
  position: "left" | "right";
  ariaLabel: string;
  children: React.ReactNode;
}) {
  return (
    <Button
      variant={"default"}
      type="button"
      aria-label={ariaLabel}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`
        absolute top-1/2 -translate-y-1/2 z-20
        ${position === "left" ? "left-2 sm:left-3" : "right-2 sm:right-3"}
        h-8 w-8 sm:h-10 sm:w-10
        rounded-full
        flex items-center justify-center
        bg-white/90 hover:bg-white text-black
        backdrop-blur-sm
        shadow-lg hover:shadow-xl
        transition-all duration-200
        active:scale-95
      `}
    >
      {children}
    </Button>
  );
}

export default function MealImageCarousel({
  mainImage,
  images = [],
  alt,
  children,
}: MealImageCarouselProps) {
  const [mainSwiper, setMainSwiper] = useState<SwiperType | null>(null);
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [zoomSwiper, setZoomSwiper] = useState<SwiperType | null>(null);

  // Build unique image list: main image first, then carousel images
  const allImages = [mainImage, ...images.map((img) => img.image_url)].filter(
    Boolean,
  );
  const uniqueImages = Array.from(new Set(allImages));
  const hasMultiple = uniqueImages.length > 1;

  // Lock body scroll while lightbox is open
  useEffect(() => {
    if (lightboxOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [lightboxOpen]);

  // Close on Escape
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxOpen]);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  // Toggle zoom on click inside the lightbox
  const handleZoomClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!zoomSwiper) return;
    const zoom = (zoomSwiper as any).zoom;
    if (!zoom) return;
    if (zoom.scale > 1) {
      zoom.out();
    } else {
      zoom.in();
    }
  };

  return (
    <>
      <div className="space-y-2 sm:space-y-3">
        {/* ================= MAIN SWIPER ================= */}
        <div className="relative">
          <Swiper
            onSwiper={setMainSwiper}
            loop={hasMultiple}
            spaceBetween={8}
            navigation={false}
            thumbs={{
              swiper:
                thumbsSwiper && !(thumbsSwiper as any).destroyed
                  ? thumbsSwiper
                  : null,
            }}
            modules={[FreeMode, Thumbs]}
            // ✅ Responsive height: 240 → 300 → 360 → 400
            className="h-60 sm:h-75 md:h-90 lg:h-100 w-full rounded-lg overflow-hidden"
          >
            {uniqueImages.map((src, idx) => (
              <SwiperSlide key={idx}>
                <div
                  className="relative h-full w-full cursor-zoom-in group"
                  onClick={() => openLightbox(idx)}
                >
                  <Image
                    src={src}
                    alt={`${alt} ${idx + 1}`}
                    fill
                    sizes="(max-width: 1023px) 100vw, 66vw"
                    className="object-cover"
                    priority={idx === 0}
                  />

                  {/* Hover hint (desktop only) */}
                  <div className="hidden sm:flex absolute inset-0 items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20 pointer-events-none">
                    <span className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-white text-xs px-3 py-1.5 rounded-full">
                      <ZoomIn className="h-3.5 w-3.5" />
                      Click to zoom
                    </span>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* ✅ Custom rounded nav buttons (main carousel) */}
          {hasMultiple && (
            <>
              <NavButton
                position="left"
                ariaLabel="Previous image"
                onClick={() => mainSwiper?.slidePrev()}
              >
                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
              </NavButton>
              <NavButton
                position="right"
                ariaLabel="Next image"
                onClick={() => mainSwiper?.slideNext()}
              >
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
              </NavButton>
            </>
          )}

          {/* Badges / overlay passed from parent */}
          {children}
        </div>

        {/* ================= THUMBS SWIPER ================= */}
        {hasMultiple && (
          <Swiper
            onSwiper={setThumbsSwiper}
            spaceBetween={6}
            slidesPerView={4}
            breakpoints={{
              0: { spaceBetween: 6, slidesPerView: 4 },
              640: { spaceBetween: 8, slidesPerView: 5 },
              1024: { spaceBetween: 10, slidesPerView: 6 },
            }}
            freeMode={true}
            watchSlidesProgress={true}
            modules={[FreeMode]}
            // ✅ Responsive height: 56 → 64 → 80
            className="h-14 sm:h-16 md:h-20"
          >
            {uniqueImages.map((src, idx) => (
              <SwiperSlide key={idx} className="cursor-pointer">
                <div className="relative h-14 sm:h-16 md:h-20 w-full rounded-md overflow-hidden border-2">
                  <Image
                    src={src}
                    alt={`${alt} thumbnail ${idx + 1}`}
                    fill
                    sizes="(max-width: 639px) 25vw, (max-width: 1023px) 20vw, 17vw"
                    className="object-cover"
                  />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>

      {/* ================= LIGHTBOX (ZOOMABLE) ================= */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
          onClick={() => setLightboxOpen(false)}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-2 right-2 sm:top-4 sm:right-4 z-30 text-white hover:bg-white/10 rounded-full"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
          >
            <X className="h-5 w-5 sm:h-6 sm:w-6" />
          </Button>

          <p className="absolute top-2 sm:top-6 left-1/2 -translate-x-1/2 text-white/70 text-[10px] sm:text-xs pointer-events-none z-20 text-center px-4">
            Click / tap image to zoom
            <span className="hidden sm:inline"> · Press Esc to close</span>
          </p>

          <div
            className="relative w-full h-full max-w-6xl max-h-[85vh] sm:max-h-[90vh] p-2 sm:p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <Swiper
              onSwiper={setZoomSwiper}
              initialSlide={lightboxIndex}
              loop={hasMultiple}
              spaceBetween={10}
              navigation={false}
              zoom={{ maxRatio: 3, minRatio: 1, toggle: false }}
              modules={[Zoom]}
              className="h-full w-full"
            >
              {uniqueImages.map((src, idx) => (
                <SwiperSlide key={idx}>
                  <div
                    className="swiper-zoom-container flex items-center justify-center h-full cursor-zoom-in"
                    onClick={handleZoomClick}
                  >
                    <img
                      src={src}
                      alt={`${alt} ${idx + 1}`}
                      className="max-h-full max-w-full object-contain select-none"
                      draggable={false}
                    />
                  </div>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* ✅ Custom rounded nav buttons (lightbox) */}
            {hasMultiple && (
              <>
                <NavButton
                  position="left"
                  ariaLabel="Previous image"
                  onClick={() => zoomSwiper?.slidePrev()}
                >
                  <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
                </NavButton>
                <NavButton
                  position="right"
                  ariaLabel="Next image"
                  onClick={() => zoomSwiper?.slideNext()}
                >
                  <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
                </NavButton>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
