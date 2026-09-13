import type { Guide } from "@/lib/guides";

export function GuideImage({
  image,
  variant,
  eager = false,
  priority = false,
}: {
  image: Guide["image"];
  variant: "card" | "hero";
  eager?: boolean;
  priority?: boolean;
}) {
  if (!image) {
    return (
      <figure className={`guide-figure guide-figure-${variant}`}>
        <div className="guide-image guide-image-placeholder">
          <span>Guide illustration coming soon</span>
        </div>
      </figure>
    );
  }
  const base = image.src.replace(/\.webp$/, "");
  const sizes =
    variant === "card"
      ? "(max-width: 350px) calc(100vw - 32px), (max-width: 700px) calc(100vw - 40px), (max-width: 800px) calc(100vw - 64px), (max-width: 1100px) calc((100vw - 96px) / 2), (max-width: 1424px) calc((100vw - 128px) / 2), 648px"
      : "(max-width: 350px) calc(100vw - 32px), (max-width: 700px) calc(100vw - 40px), (max-width: 800px) calc(100vw - 64px), (max-width: 1100px) calc(100vw - 284px), (max-width: 1151px) calc(100vw - 351px), 800px";

  return (
    <figure className={`guide-figure guide-figure-${variant}`}>
      {/* eslint-disable-next-line next/no-img-element -- Pre-optimized static WebP variants provide responsive images on Nitro. */}
      <img
        className="guide-image"
        src={image.src}
        srcSet={`${base}-480.webp 480w, ${base}-800.webp 800w, ${base}-1200.webp 1200w, ${image.src} ${image.width}w`}
        sizes={sizes}
        width={image.width}
        height={image.height}
        alt={image.alt}
        loading={eager || priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
      />
      {variant === "hero" && <figcaption>{image.caption}</figcaption>}
    </figure>
  );
}
