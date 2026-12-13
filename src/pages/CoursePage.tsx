import { Link, useNavigate, useParams } from "react-router";
import type { Course, Lesson, Progress } from "../types"
import CourseTree from "../components/CourseTree";
import { useEffect, useMemo } from "react";
import LessonViewer from "../components/LessonViewer";

type CoursePageProps = {
  courses: Course[];
  progressMap: Map<string, Progress>;
  upsertProgress: (p: Progress) => Promise<void>;
};

const CoursePage = ({ courses, progressMap, upsertProgress }: CoursePageProps) => {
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
  const currentLesson: Lesson | null = lessons?.find((l) => l.id === lessonId) ?? lessons?.[0] ?? null;

  useEffect(() => {
    if (course && !lessonId && lessons?.[0]) {
      navigate(
        `/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(lessons?.[0].id)}`,
        {replace: true}
      )
    }
  }, [course, lessons, lessonId, navigate]);

  if (!course) {
    return (
      <div>
        Course not found.<Link to="/">Go to home</Link>
      </div>
    )
  }

  const currentIndex = currentLesson ? lessons?.findIndex((l) => l.id === currentLesson.id) ?? -1 : -1;

  const goTo = (lesson: Lesson) => {
    navigate(`/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(lesson.id)}`);
  }
  const goNext = () => {
    if (lessons && currentIndex >= 0 && currentIndex < lessons.length - 1) goTo(lessons[currentIndex + 1]);
  }
  const goPrev = () => {
    if (lessons && currentIndex > 0) goTo(lessons[currentIndex - 1]);
  }

  return (
    <div className="grid h-[calc(100vh-61px)] grid-cols-[1fr_320px]">
      {currentLesson ?
        (
          <main className="overflow-y-auto p-4">
            <LessonViewer
              lesson={currentLesson}
              course={course}
              progress={progressMap.get(currentLesson.id)}
              upsertProgress={upsertProgress}
              onNext={goNext}
              onPrev={goPrev}
              hasNext={!!lessons && currentIndex < lessons.length - 1}
              hasPrev={currentIndex > 0}
            />
          </main>
        ) : (
          <div>This course has no supported lessons.</div>
        )}

      <aside className="overflow-y-auto border-l border-zinc-800 p-3">
        <CourseTree
          course={course}
          currentLessonId={currentLesson?.id ?? null}
          progressMap={progressMap}
          onSelect={goTo}
        />
      </aside>
    </div>
  )
}

export default CoursePage
