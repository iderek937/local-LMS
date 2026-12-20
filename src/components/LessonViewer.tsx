import type { Course, Lesson, Progress } from "../types";
import NoteViewer from "./NoteViewer";
import PDFViewer from "./PDFViewer";
import VideoPlayer from "./VideoPlayer";

type Props = {
  lesson: Lesson;
  course: Course;
  progress: Progress | undefined;
  upsertProgress: (p: Progress) => Promise<void>;
  onNext: () => void;
  onPrev: () => void;
  hasNext: boolean;
  hasPrev: boolean;
};

const LessonViewer = ({ lesson, course, progress, upsertProgress, onNext, onPrev, hasNext, hasPrev }: Props) => {
  const markCompleted = async (completed: boolean) => {
    await upsertProgress({
      lessonId: lesson.id,
      position: progress?.position ?? 0,
      duration: progress?.duration ?? 0,
      completed,
      lastOpenedAt: Date.now(),
      updatedAt: Date.now()
    });
  }

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-col flex-wrap items-start gap-3">
        <h1 className="w-full text-2xl font-semibold truncate">{course.name}</h1>
        <p>{lesson.title}</p>
        <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="ml-auto flex items-center gap-2 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={!!progress?.completed}
            onChange={(e) => markCompleted(e.target.checked)}
          />
            Mark as Completed
        </label>
        </div>
      </div>

      {lesson.type === 'video' && (
        <VideoPlayer
          lesson={lesson}
          progress={progress}
          upsertProgress={upsertProgress}
          onEndedNext={hasNext ? onNext: undefined}
        />
      )}

      {lesson.type === 'note' && (
        <NoteViewer
          lesson={lesson}
        />
      )}

      {lesson.type === 'pdf' && (
        <PDFViewer
          lesson={lesson}
        />
      )}

      <div className="mt-4 flex gap-2">
        <button
          onClick={onPrev}
          disabled={!hasPrev}
        >
          Previous
        </button>
        <button
          onClick={onNext}
          disabled={!hasNext}
        >
          Next
        </button>
      </div>
    </div>
  )
}

export default LessonViewer
