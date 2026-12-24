"use client";

import { useEffect, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { FreeMode, Navigation, Thumbs, Zoom } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import Image from "next/image";
import { X, ZoomIn } from "lucide-react";

import "swiper/css";
import "swiper/css/free-mode";
import "swiper/css/navigation";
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

export default function MealImageCarousel({
  mainImage,
  images = [],
  alt,
  children,
}: MealImageCarouselProps) {
  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [zoomSwiper, setZoomSwiper] = useState<SwiperType | null>(null);

  // Build unique image list: main image first, then carousel images
  const allImages = [mainImage, ...images.map((img) => img.image_url)].filter(
    Boolean,
  );
  const uniqueImages = Array.from(new Set(allImages));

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
      <div className="space-y-3">
        {/* ================= MAIN SWIPER ================= */}
        <div className="relative">
          <Swiper
            loop={uniqueImages.length > 1}
            spaceBetween={10}
            navigation={uniqueImages.length > 1}
            thumbs={{
              swiper:
                thumbsSwiper && !(thumbsSwiper as any).destroyed
                  ? thumbsSwiper
                  : null,
            }}
            modules={[FreeMode, Navigation, Thumbs]}
            className="h-100 w-full rounded-lg overflow-hidden"
          >
            {uniqueImages.map((src, idx) => (
              <SwiperSlide key={idx}>
                <div
                  className="relative h-100 w-full cursor-zoom-in group"
                  onClick={() => openLightbox(idx)}
                >
                  <Image
                    src={src}
                    alt={`${alt} ${idx + 1}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 50vw"
                    className="object-cover"
                    priority={idx === 0}
                  />

                  {/* Hover hint */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20 pointer-events-none">
                    <span className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 text-white text-xs px-3 py-1.5 rounded-full">
                      <ZoomIn className="h-3.5 w-3.5" />
                      Click to zoom
                    </span>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Badges / overlay passed from parent */}
          {children}
        </div>

        {/* ================= THUMBS SWIPER ================= */}
        {uniqueImages.length > 1 && (
          <Swiper
            onSwiper={setThumbsSwiper}
            spaceBetween={10}
            slidesPerView={4}
            breakpoints={{
              640: { slidesPerView: 5 },
              1024: { slidesPerView: 6 },
            }}
            freeMode={true}
            watchSlidesProgress={true}
            modules={[FreeMode, Navigation, Thumbs]}
            className="h-20"
          >
            {uniqueImages.map((src, idx) => (
              <SwiperSlide key={idx} className="cursor-pointer">
                <div className="relative h-20 w-full rounded-md overflow-hidden border-2">
                  <Image
                    src={src}
                    alt={`${alt} thumbnail ${idx + 1}`}
                    fill
                    sizes="25vw"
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
            className="absolute top-4 right-4 z-10 text-white hover:bg-white/10"
            onClick={(e) => {
              e.stopPropagation();
              setLightboxOpen(false);
            }}
          >
            <X className="h-6 w-6" />
          </Button>

          <p className="absolute top-6 left-1/2 -translate-x-1/2 text-white/70 text-xs pointer-events-none">
            Click the image to zoom in / out · Press Esc to close
          </p>

          <div
            className="w-full h-full max-w-6xl max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <Swiper
              initialSlide={lightboxIndex}
              loop={uniqueImages.length > 1}
              spaceBetween={10}
              navigation={uniqueImages.length > 1}
              zoom={{ maxRatio: 3, minRatio: 1, toggle: false }}
              modules={[Navigation, Zoom]}
              onSwiper={setZoomSwiper}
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
          </div>
        </div>
      )}
    </>
  );
}
