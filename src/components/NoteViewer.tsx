import { useEffect, useState } from "react";
import type { Lesson } from "../types";
import remarkGfm from "remark-gfm";
import { MarkdownHooks } from "react-markdown";
import rehypeStarryNight from "rehype-starry-night"; // for higlighting code using color
import 'github-markdown-css/github-markdown.css';

const NoteViewer = ({ lesson }: { lesson: Lesson }) => {
  const [text, setText] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const file = await lesson.fileHandle.getFile();
        const content = await file.text();
        if (!cancelled) setText(content);
      } catch (e) {
        console.error(e);
        if (!cancelled) setText('Could not load this note.');
      }
    })();
    return () => {
      cancelled = true;
    }
  }, [lesson.id, lesson.fileHandle]);

  const isMarkdown = lesson.extension === '.md' || lesson.extension === '.markdown';

  return (
    <div className="rounded border border-zinc-800 p-6 markdown-body">
      {isMarkdown ? (
        <div className="prose prose-invert max-w-none">
          <MarkdownHooks
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeStarryNight]}
          >
            {text}
          </MarkdownHooks>
        </div>
      ) : (
          <pre className="whitespace-pre-wrap font-sans">{text}</pre>
      )}
    </div>
  )
};

export default NoteViewer
