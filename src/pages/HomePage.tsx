import { Link } from "react-router";
import type { Course, Lesson, Progress } from "../types";

type HomePageProps = {
  courses: Course[];
  lessons: Lesson[];
  progressMap: Map<string, Progress>;
  hasFolder: boolean;
};

export default function HomePage({ courses, lessons, progressMap, hasFolder }: HomePageProps) {
  if (!hasFolder) {
    return (
      <div className="p-8">
        <h1 className="mb-2 text-2xl font-bold">Welcome to Local LMS</h1>
        <p>
          Open a course folder to get started. Your files stay on your machine.
        </p>
      </div>
    )
  }

  if (lessons.length == 0) {
    return (
      <div className="p-8">
        <h1 className="text-2xl mb-2 font-bold">No courses found</h1>
        <p>
          The selected folder has no course folders. Check the expected folder structure in the README.
        </p>
      </div>
    )
  }

  const continueItems = [...progressMap.values()]
    .filter((p) => !p.completed && p.lastOpenedAt > 0)
    .sort((a, b) => b.lastOpenedAt - a.lastOpenedAt)
    .slice(0, 6)
    .map((p) => {
      const lesson = lessons.find((l) => l.id === p.lessonId);
      const course = courses.find((c) => p.lessonId.startsWith((c.name + '/')));
      return lesson && course ? { lesson, course, progress: p } : null;
    })
    .filter(Boolean) as { lesson: Lesson, course: Course, progress: Progress }[];

  return (
    <div className="p-6">
      {continueItems.length > 0 && (
        <section className="mb-8">
          <h2 className="mb-3 text-xl font-semibold">Continue watching</h2>
          <div className="grid gap-3 md:grid-cols-2 xl: grid-cols-3">
            {continueItems.map(({ lesson, course }) => (
              <Link
                key={lesson.id}
                to={`/course/${encodeURIComponent(course.id)}/lesson/${encodeURIComponent(lesson.id)}`}
                className="rounded border border-zinc-800  hover:border-zinc-700"
              >
                <div className="text-sm">{course.name}</div>
                <div className="font-medium">{lesson.title}</div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2>Courses</h2>
        <div className="">
          {courses.map((course) => {
            return (
              <Link
                key={course.id}
                to={ `/course/${encodeURIComponent(course.id)}`}
              >
                <div className="">{course.name}</div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  )
}
