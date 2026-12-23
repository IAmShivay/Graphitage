"use client";

import { useEffect, useState } from "react";

export function useScrolledPast(offset: string) {
  const [past, setPast] = useState(false);

  useEffect(() => {
    const marker = document.createElement("div");
    marker.setAttribute("aria-hidden", "true");
    Object.assign(marker.style, { position: "absolute", top: offset, left: "0", width: "1px", height: "1px", pointerEvents: "none" });
    document.body.appendChild(marker);
    const observer = new IntersectionObserver(([entry]) => {
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(marker);
    return () => {
      observer.disconnect();
      marker.remove();
    };
  }, [offset]);

  return past;
}
