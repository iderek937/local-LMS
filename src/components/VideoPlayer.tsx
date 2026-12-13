import { useEffect, useRef, useState } from "react";
import type { Lesson, Progress } from "../types";
import { getSetting, setSetting } from "../lib/storage";

type Props = {
  lesson: Lesson;
  progress: Progress | undefined;
  upsertProgress: (p: Progress) => Promise<void>;
  onEndedNext?: () => void;
};

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

const VideoPlayer = ({ lesson, progress, upsertProgress, onEndedNext }: Props) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [autoplayNext, setAutoplayNext] = useState(false);
  const [speed, setSpeed] = useState(1);
  const lastSavedAt = useRef(0);

  useEffect(() => {
    getSetting<number>('playbackSpeed').then((s) => {
      if (typeof s === 'number') setSpeed(s);
    })
    getSetting<boolean>('autoplayNext').then((v) => {
      if (typeof v === 'boolean') setAutoplayNext(v);
    })
  }, []);

  useEffect(() => {
    let url = '';
    let cancelled = false;

    (async () => {
      try {
        const file = await lesson.fileHandle.getFile();
        if (cancelled) return;
        url = URL.createObjectURL(file);
        setSrc(url);
      } catch (e) {
        console.error(e);
        if (!cancelled) setError('Could not load this file. It may have been moved or renamed');
      }
    })();

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    }
  }, [lesson.id, lesson.fileHandle]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, [speed, src]);

  const persist = async (force = false) => {
    const video = videoRef.current;
    if (!video) return;
    const now = Date.now();
    if (!force && now - lastSavedAt.current < 5000) return;
    lastSavedAt.current = now;

    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const position = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    const completed = progress?.completed || (duration > 0 && position / duration >= 0.9);

    await upsertProgress({
      lessonId: lesson.id,
      position,
      duration,
      completed,
      lastOpenedAt: now,
      updatedAt: now
    });
  }

  const handleLoadedMetaData = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (progress && !progress.completed && progress.position > 5 && progress.duration > 0) {
      if (progress.position < progress.duration - 3) {
        video.currentTime = progress.position;
      }
    }

    await upsertProgress({
      lessonId: lesson.id,
      position: progress?.position ?? 0,
      duration: Number.isFinite(video.duration) ? video.duration : progress?.duration ?? 0,
      completed: progress?.completed ?? false,
      lastOpenedAt: Date.now(),
      updatedAt: Date.now()
    });
  }

  const handleEnded = async () => {
    await persist(true);
    await upsertProgress({
      lessonId: lesson.id,
      position: videoRef.current?.duration ?? progress?.duration ?? 0,
      duration: videoRef.current?.duration ?? progress?.duration ?? 0,
      completed: true,
      lastOpenedAt: Date.now(),
      updatedAt: Date.now(),
    })
    if (autoplayNext && onEndedNext) onEndedNext();
  }

  const handleSpeedChange = async (next: number) => {
    setSpeed(next);
    await setSetting('playbackSpeed', next);
  }

  const handleAutoplayChange = async (next: boolean) => {
    setAutoplayNext(next);
    await setSetting('autoplayNext', next);
  }

  return (
    <div>
      {error ? (
        <div>
          <p>{error}</p>
        </div>
      ) : (
            <video
              ref={videoRef}
              key={lesson.id}
              autoPlay={autoplayNext}
              src={src ?? undefined}
              controls
              onLoadedMetadata={handleLoadedMetaData}
              onTimeUpdate={() => persist(false)}
              onPause={() => persist(true)}
              onEnded={handleEnded}
              onError={() =>
                setError(`This video could not be played (${lesson.extension} || 'unknown format').`)
              }
            />
      )}

      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">
          <span className="text-zinc-400">Speed</span>
          <select
            value={speed}
            onChange={(e) => handleSpeedChange(Number(e.target.value))}
            className="rounded border border-zinc-700  px-2 py-1"
          >
            {SPEEDS.map((s) => (
              <option key={s} value={s}>{s}x</option>
            ))}
          </select>
        </label>
        <label className="flex items-center gap-2 text-zinc-300">
        <input
        type="checkbox"
        checked={autoplayNext}
        onChange={(e) => handleAutoplayChange(e.target.checked)}
        />
          Autoplay next
        </label>
      </div>
    </div>
  )
}

export default VideoPlayer
