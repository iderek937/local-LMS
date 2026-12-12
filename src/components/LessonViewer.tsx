import type { Course, Lesson } from "../types";
import VideoPlayer from "./VideoPlayer";

type Props = {
  lesson: Lesson;
  course: Course;
};

const LessonViewer = ({ lesson, course }: Props) => {
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold">{course.name}</h1>
      </div>

      {lesson.type === 'video' && (
        <VideoPlayer
          lesson={lesson}
        />
      )}
    </div>
  )
}

export default LessonViewer
