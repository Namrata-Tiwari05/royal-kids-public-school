import React, { useState, useEffect } from "react";
import { ImageOff } from "lucide-react";
import defaultAvatar from "@/assets/images/avatar-placeholder.jpg";

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackSrc?: string;
  aspectRatio?: string; // e.g., "aspect-video", "aspect-square", "aspect-[4/3]"
  className?: string;
  imgClassName?: string;
}

export function SafeImage({
  src,
  alt,
  fallbackSrc,
  aspectRatio,
  className = "",
  imgClassName = "",
  loading = "lazy",
  ...props
}: SafeImageProps) {
  const [imgSrc, setImgSrc] = useState<string>("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    // Reset state when src changes
    setImgSrc(src);
    setIsLoaded(false);
    setHasError(false);
  }, [src]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    if (!hasError) {
      setHasError(true);
      // Try configured fallbackSrc, then defaultAvatar, otherwise fallback to empty string
      setImgSrc(fallbackSrc || defaultAvatar);
    }
  };

  return (
    <div className={`relative overflow-hidden w-full h-full ${aspectRatio || ""} ${className}`}>
      {/* Shimmer Placeholder */}
      {!isLoaded && !hasError && (
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-200 via-neutral-100 to-neutral-200 dark:from-neutral-800 dark:via-neutral-700 dark:to-neutral-800 animate-pulse" />
      )}

      {/* Fallback Icon for critical errors (e.g. if fallback image also fails) */}
      {hasError && !imgSrc && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-100 dark:bg-neutral-800 text-neutral-400">
          <ImageOff className="w-8 h-8 mb-2" />
          <span className="text-xs">Image unavailable</span>
        </div>
      )}

      {/* Actual Image */}
      {imgSrc && (
        <img
          src={imgSrc}
          alt={alt}
          loading={loading}
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full transition-opacity duration-300 ${
            isLoaded ? "opacity-100" : "opacity-0"
          } ${imgClassName || "object-cover"}`}
          {...props}
        />
      )}
    </div>
  );
}
