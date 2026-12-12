import { Link, useNavigate, useParams } from "react-router";
import type { Course, Lesson } from "../types"
import CourseTree from "../components/CourseTree";
import { useMemo } from "react";
import LessonViewer from "../components/LessonViewer";

type CoursePageProps = {
  courses: Course[];
};

const CoursePage = ({ courses }: CoursePageProps) => {
  const { courseId, '*': rest } = useParams();
  const navigate = useNavigate();
  const course = courses.find((c) => c.id === decodeURIComponent((courseId ?? '')));

  const lessons = useMemo(
    () => course?.sections.flatMap((s) => s.lessons),
    [course]
  );

  const lessonId = rest?.startsWith('lesson/')
    ? decodeURIComponent(rest.slice('lesson/'.length))
    : null;
  const currentLesson: Lesson | null = lessons.find((l) => l.id === lessonId) ?? lessons[0] ?? null;

  if (!course) {
    return (
      <div>
        Course not found.<Link to="/">Go to home</Link>
      </div>
    )
  }

  const goTo = (lesson: Lesson) => {
    navigate(`/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(lesson.id)}`);
  }

  return (
    <div className="grid h-[calc(100vh-61px)] grid-cols-[1fr_320px]">
      <main className="overflow-y-auto p-4">
        <LessonViewer
          lesson={currentLesson}
          course={course}
        />
      </main>

      <aside className="overflow-y-auto border-l border-zinc-800 p-3">
        {/*<div className="mb-3">
          <Link to="/" className="text-sm text-zinc-400 hover:text-zinc-200">
            ← All courses
          </Link>
          <h2 className="mt-3">{course.name}</h2>
        </div>*/}

        <CourseTree
          course={course}
          onSelect={goTo}
        />
      </aside>
    </div>
  )
}

export default CoursePage
