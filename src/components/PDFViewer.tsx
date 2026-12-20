import { useEffect, useState } from 'react'
import type { Lesson } from '../types'

const PDFViewer = ({ lesson }: { lesson: Lesson }) => {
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
        if (!cancelled) setError('Could not load this PDF.');
      }
    })();

    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    }
  }, [lesson.id, lesson.fileHandle]);

  if (error) return <div className='rounded border border-red-800 p-4 text-red-200'>{error}</div>
  if(!src) return <div className='text-zinc-400'>Loading PDF...</div>

  return (
    <iframe
        title={lesson.title}
      src={src}
      className='w-full h-[75vh] rounded border border-zinc-800 bg-white'
    />
  )
}

export default PDFViewer
