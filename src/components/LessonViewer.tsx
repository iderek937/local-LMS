import type { Course, Lesson } from "../types";
import VideoPlayer from "./VideoPlayer";

type Props = {
  lesson: Lesson;
  course: Course;
  onNext: () => void;
  onPrev: () => void;
  hasNext: boolean;
  hasPrev: boolean;
};

const LessonViewer = ({ lesson, course, onNext, onPrev, hasNext, hasPrev }: Props) => {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-col flex-wrap items-start gap-3">
        <h1 className="w-full text-2xl font-semibold truncate">{course.name}</h1>
        <p>{lesson.title}</p>
      </div>

      {lesson.type === 'video' && (
        <VideoPlayer
          lesson={lesson}
          onEndedNext={hasNext ? onNext: undefined}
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
