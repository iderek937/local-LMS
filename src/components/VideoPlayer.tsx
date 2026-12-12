import { useEffect, useRef, useState } from "react";
import type { Lesson } from "../types";

type Props = {
  lesson: Lesson;
};

const VideoPlayer = ({ lesson }: Props) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [src, setSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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


  return (
    <div>
      {error ? (
        <div>
          <p>{error}</p>
        </div>
      ): (
        <video
          ref={videoRef}
          key={lesson.id}
          src={src ?? undefined}
          controls
          onError={() =>
            setError(`This video could not be played (${lesson.extension} || 'unknown format').`)
          }
        />
      )}
    </div>
  )
}

export default VideoPlayer
