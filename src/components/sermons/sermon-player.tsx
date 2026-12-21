"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  LoaderCircle,
  Maximize,
  Minimize,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { Sermon } from "@/types";
import { cn, formatTime } from "@/lib/utils";
import { SermonVisual } from "./sermon-visual";

function IconButton({
  label,
  onClick,
  children,
  className,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={cn(
        "inline-flex size-9 items-center justify-center rounded-full text-white/90 transition-colors duration-150 hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80",
        className,
      )}
    >
      {children}
    </button>
  );
}

/**
 * Custom sermon player.
 * - Artwork poster is inline SVG, so nothing is fetched until the visitor
 *   presses play (`preload="none"`).
 * - Never autoplays with sound; one tap starts playback on iPhone.
 * - Full keyboard support: Space/K play, M mute, F fullscreen, ←/→ seek.
 */
export function SermonPlayer({ sermon }: { sermon: Sermon }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reduceMotion = useReducedMotion();

  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [ended, setEnded] = useState(false);
  const [muted, setMuted] = useState(false);
  const [current, setCurrent] = useState(0);
  const [duration, setDuration] = useState(0);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [error, setError] = useState(false);

  const hasDuration = duration > 0 && Number.isFinite(duration);
  const progress = hasDuration ? (current / duration) * 100 : 0;

  const clearHideTimer = useCallback(() => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, []);

  const scheduleHide = useCallback(() => {
    clearHideTimer();
    hideTimer.current = setTimeout(() => setControlsVisible(false), 2800);
  }, [clearHideTimer]);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    if (videoRef.current && !videoRef.current.paused) scheduleHide();
  }, [scheduleHide]);

  useEffect(() => clearHideTimer, [clearHideTimer]);

  useEffect(() => {
    const onFsChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const start = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    setError(false);
    setStarted(true);
    setEnded(false);
    video.muted = false;
    video.play().catch(() => {
      // If playback is blocked, fall back to muted playback rather than failing.
      video.muted = true;
      setMuted(true);
      video.play().catch(() => setError(true));
    });
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!started || ended) {
      if (ended) video.currentTime = 0;
      start();
      return;
    }
    if (video.paused) {
      video.play().catch(() => setError(true));
    } else {
      video.pause();
    }
  }, [ended, start, started]);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setMuted(video.muted);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const node = containerRef.current;
    if (!node) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      node.requestFullscreen?.().catch(() => {});
    }
  }, []);

  const seek = useCallback(
    (value: number) => {
      const video = videoRef.current;
      if (!video || !hasDuration) return;
      video.currentTime = value;
      setCurrent(value);
      setEnded(false);
      revealControls();
    },
    [hasDuration, revealControls],
  );

  const onKeyDown = (e: React.KeyboardEvent) => {
    const video = videoRef.current;
    if (!video) return;
    switch (e.key) {
      case " ":
      case "k":
      case "K":
        e.preventDefault();
        togglePlay();
        break;
      case "m":
      case "M":
        toggleMute();
        break;
      case "f":
      case "F":
        toggleFullscreen();
        break;
      case "ArrowRight":
        e.preventDefault();
        seek(Math.min(duration, current + 5));
        break;
      case "ArrowLeft":
        e.preventDefault();
        seek(Math.max(0, current - 5));
        break;
    }
  };

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={`Video player: ${sermon.title}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onMouseMove={revealControls}
      onMouseLeave={() => playing && setControlsVisible(false)}
      onTouchStart={revealControls}
      className="group/player relative aspect-video w-full select-none overflow-hidden rounded-2xl bg-player shadow-lift outline-none ring-1 ring-black/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:rounded-3xl"
    >
      {/* Poster: uploaded cover or the editorial Medium-format fallback */}
      <SermonVisual
        sermon={sermon}
        className={cn(
          "transition-opacity duration-500",
          started && !error ? "opacity-0" : "opacity-100",
        )}
      />

      <video
        ref={videoRef}
        src={sermon.videoSrc}
        preload="none"
        playsInline
        disablePictureInPicture
        className={cn(
          "absolute inset-0 h-full w-full object-contain transition-opacity duration-300",
          started && !error ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onDurationChange={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrent(e.currentTarget.currentTime)}
        onPlay={() => {
          setPlaying(true);
          setEnded(false);
          scheduleHide();
        }}
        onPause={() => {
          setPlaying(false);
          setControlsVisible(true);
          clearHideTimer();
        }}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onEnded={() => {
          setEnded(true);
          setPlaying(false);
          setWaiting(false);
          setControlsVisible(true);
          clearHideTimer();
        }}
        onError={() => {
          setError(true);
          setWaiting(false);
          setPlaying(false);
        }}
        onClick={togglePlay}
      />

      {/* Legibility gradients (hidden until playback so the cover stays clean) */}
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent transition-opacity duration-300",
          started ? "opacity-100" : "opacity-0",
        )}
      />
      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/70 via-black/25 to-transparent transition-opacity duration-300",
          started && (controlsVisible || !playing || ended)
            ? "opacity-100"
            : "opacity-0",
        )}
      />

      {/* Top meta chips — only over the playing video, so the poster sits clean */}
      {started && !error ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between p-4 md:p-5">
          <span className="rounded-full bg-black/45 px-3 py-1 text-xs font-medium text-white/95 backdrop-blur-md">
            {sermon.series}
          </span>
          <span className="rounded-full bg-black/35 px-3 py-1 text-xs font-medium tabular-nums text-white/90 backdrop-blur-md">
            {hasDuration ? formatTime(duration) : `${sermon.durationMinutes} min`}
          </span>
        </div>
      ) : null}

      {/* Poster play button (before first play) */}
      {!started ? (
        <button
          type="button"
          onClick={start}
          aria-label={`Watch message: ${sermon.title}`}
          className="group absolute inset-0 flex flex-col items-center justify-center gap-4 focus-visible:outline-none"
        >
          <span className="flex size-20 items-center justify-center rounded-full bg-[#1a1468] text-white shadow-[0_18px_50px_-12px_rgba(12,10,60,0.6)] ring-4 ring-white/80 transition-[transform,background-color] duration-300 ease-out-soft group-hover:scale-105 group-hover:bg-[#251e8a] group-active:scale-95 group-focus-visible:ring-white md:size-24">
            <Play
              aria-hidden="true"
              className="ml-1 size-8 fill-current md:size-9"
            />
          </span>
          <span className="rounded-full bg-[#0c0c12]/85 px-3.5 py-1.5 text-xs font-medium tracking-wide text-white backdrop-blur-md md:text-sm">
            Watch message
          </span>
        </button>
      ) : null}

      {/* Error state */}
      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-player/90 p-6 text-center">
          <p className="max-w-xs text-sm leading-relaxed text-white/80">
            The video could not be loaded. Please check your connection and try
            again.
          </p>
          <button
            type="button"
            onClick={() => {
              setError(false);
              videoRef.current?.load();
              start();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#0c1712] transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            Try again
          </button>
        </div>
      ) : null}

      {/* Paused / buffering / ended overlays */}
      <AnimatePresence>
        {started && !error && !playing && !waiting && !ended ? (
          <motion.button
            key="resume"
            type="button"
            aria-label="Resume playback"
            onClick={togglePlay}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.18 }}
            className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#0c1712] shadow-2xl ring-1 ring-black/5 transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/60 md:size-[4.5rem]"
          >
            <Play aria-hidden="true" className="ml-1 size-6 fill-current md:size-7" />
          </motion.button>
        ) : null}

        {started && waiting && !error ? (
          <motion.div
            key="waiting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 flex items-center justify-center"
          >
            <LoaderCircle
              aria-hidden="true"
              className="size-10 animate-spin text-white/90"
            />
          </motion.div>
        ) : null}

        {started && ended && !error ? (
          <motion.div
            key="ended"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/45 backdrop-blur-[2px]"
          >
            <p className="text-sm font-medium text-white/85">Message complete</p>
            <button
              type="button"
              onClick={() => {
                seek(0);
                start();
              }}
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#0c1712] transition hover:bg-white/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
            >
              <RotateCcw aria-hidden="true" className="size-4" />
              Watch again
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Control bar */}
      <AnimatePresence>
        {started && !error ? (
          <motion.div
            key="controls"
            initial={false}
            animate={{
              opacity: controlsVisible || !playing ? 1 : 0,
              y: controlsVisible || !playing ? 0 : 8,
            }}
            transition={{ duration: 0.2 }}
            className={cn(
              "absolute inset-x-0 bottom-0 px-3 pb-3 pt-6 md:px-5 md:pb-4",
              controlsVisible || !playing
                ? "pointer-events-auto"
                : "pointer-events-none",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <input
              type="range"
              min={0}
              max={hasDuration ? duration : 1}
              step={0.1}
              value={hasDuration ? current : 0}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label="Seek"
              aria-valuetext={`${formatTime(current)} of ${formatTime(duration)}`}
              className="player-range block w-full cursor-pointer"
              style={{
                background: `linear-gradient(to right, #ffffff ${progress}%, rgba(255,255,255,0.25) ${progress}%)`,
              }}
            />
            <div className="mt-1.5 flex items-center justify-between">
              <div className="flex items-center gap-0.5">
                <IconButton
                  label={playing ? "Pause" : "Play"}
                  onClick={togglePlay}
                >
                  {playing ? (
                    <Pause aria-hidden="true" className="size-5 fill-current" />
                  ) : (
                    <Play aria-hidden="true" className="size-5 fill-current" />
                  )}
                </IconButton>
                <IconButton label={muted ? "Unmute" : "Mute"} onClick={toggleMute}>
                  {muted ? (
                    <VolumeX aria-hidden="true" className="size-5" />
                  ) : (
                    <Volume2 aria-hidden="true" className="size-5" />
                  )}
                </IconButton>
                <span className="ml-1.5 text-xs font-medium tabular-nums text-white/85 md:text-[13px]">
                  {formatTime(current)}
                  <span className="text-white/50"> / {formatTime(duration)}</span>
                </span>
              </div>
              <IconButton
                label={fullscreen ? "Exit fullscreen" : "Enter fullscreen"}
                onClick={toggleFullscreen}
              >
                {fullscreen ? (
                  <Minimize aria-hidden="true" className="size-5" />
                ) : (
                  <Maximize aria-hidden="true" className="size-5" />
                )}
              </IconButton>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <span className="sr-only" role="status" aria-live="polite">
        {playing ? "Playing" : started ? "Paused" : "Ready to play"}
      </span>
    </div>
  );
}
