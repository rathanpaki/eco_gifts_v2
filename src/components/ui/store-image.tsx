"use client";

import NextImage, { type ImageProps } from "next/image";
import { useState } from "react";
import { shouldBypassImageOptimization } from "@/lib/image-source";

// Keep the original photo available if the resize service or its upstream fails.
export function StoreImage({ src, alt, unoptimized, onError, ...props }: ImageProps) {
  const [failedSource, setFailedSource] = useState<ImageProps["src"] | null>(null);
  const direct = (unoptimized ?? (typeof src === "string"
    && shouldBypassImageOptimization(src))) || failedSource === src;

  return (
    <NextImage
      {...props}
      src={src}
      alt={alt}
      unoptimized={direct}
      onError={(event) => {
        if (!direct) setFailedSource(src);
        onError?.(event);
      }}
    />
  );
}
