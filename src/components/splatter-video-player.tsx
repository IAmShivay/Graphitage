"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { Play, Pause, Volume2, VolumeX, ExternalLink } from "lucide-react";
import { FOUNDER_STRINGS } from "@/constants/index";

interface SplatterVideoPlayerProps {
  embedUrl?: string;
  directUrl?: string;
  title?: string;
}

export function SplatterVideoPlayer({
  embedUrl = FOUNDER_STRINGS.YOUTUBE_EMBED_URL,
  directUrl = FOUNDER_STRINGS.YOUTUBE_DIRECT_URL,
  title = FOUNDER_STRINGS.VIDEO_TITLE,
}: SplatterVideoPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const isInView = useInView(iframeRef);

  // Don't keep decoding video while it's scrolled away; resume on return unless the viewer paused it.
  useEffect(() => {
    if (!isPlaying) return;
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: isInView ? "playVideo" : "pauseVideo", args: [] }),
      "*"
    );
  }, [isInView, isPlaying]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!iframeRef.current?.contentWindow) return;
    const func = isPlaying ? "pauseVideo" : "playVideo";
    iframeRef.current.contentWindow.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "*"
    );
    setIsPlaying(!isPlaying);
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!iframeRef.current?.contentWindow) return;
    const func = isMuted ? "unMute" : "mute";
    iframeRef.current.contentWindow.postMessage(
      JSON.stringify({ event: "command", func, args: [] }),
      "*"
    );
    setIsMuted(!isMuted);
  };

  const control =
    "w-9 h-9 rounded-full flex items-center justify-center bg-black/55 text-white transition-colors hover:bg-white hover:text-black cursor-pointer";

  return (
    // A plain, thin frame: the work should carry the visual weight, not a fake camera HUD.
    <div
      className="relative w-full aspect-video overflow-hidden rounded-2xl border select-none"
      style={{ borderColor: "var(--card-border)", backgroundColor: "var(--card-bg)" }}
    >
      <iframe
        ref={iframeRef}
        src={embedUrl}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
        className="h-full w-full border-0"
      />

      <div className="absolute bottom-3 right-3 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? FOUNDER_STRINGS.PAUSE_LABEL : FOUNDER_STRINGS.PLAY_LABEL}
          className={control}
        >
          {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current translate-x-0.5" />}
        </button>
        <button
          type="button"
          onClick={toggleMute}
          aria-label={isMuted ? FOUNDER_STRINGS.UNMUTE_LABEL : FOUNDER_STRINGS.MUTE_LABEL}
          className={control}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
        </button>
        <a
          href={directUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={FOUNDER_STRINGS.EXPAND_LABEL}
          className={control}
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
