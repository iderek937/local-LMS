import { Link, useParams } from "react-router";
import type { Course } from "../types"
import CourseTree from "../components/CourseTree";

type CoursePageProps = {
  courses: Course[];
};

const CoursePage = ({ courses }: CoursePageProps) => {
  const { courseId } = useParams();
  const course = courses.find((c) => c.id === decodeURIComponent((courseId ?? '')));

  if (!course) {
    return (
      <div>
        Course not found.<Link to="/">Go to home</Link>
      </div>
    )
  }

  return (
    <div className="grid h-[calc(100vh-61px)] grid-cols-[320px_1fr]">
      <aside className="overflow-y-auto border-r border-zinc-800 p-3">
        <div className="mb-3">
          <Link to="/" className="text-sm text-zinc-400 hover:text-zinc-200">
            ← All courses
          </Link>
          <h2>{course.name}</h2>
        </div>

        <CourseTree course={course} />
      </aside>

      <main className="overflow-y-auto p-4">
      </main>
    </div>
  )
}

export default CoursePage
