import { useEffect, useRef, useState } from "react";
import type { Lesson } from "../types";

type Props = {
  lesson: Lesson;
  onEndedNext?: () => void;
};

const VideoPlayer = ({ lesson, onEndedNext }: Props) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [autoplayNext, setAutoplayNext] = useState(true);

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

  const handleEnded = async () => {
    if (onEndedNext) onEndedNext();
  }

  const handleAutoplayChange = (next: boolean) => {
    setAutoplayNext(next);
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
              onEnded={handleEnded}
              onError={() =>
                setError(`This video could not be played (${lesson.extension} || 'unknown format').`)
              }
            />
      )}

      <div className="">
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
