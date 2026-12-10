import { Link } from "react-router";
import type { Course } from "../types";

type HomePageProps = {
  courses: Course[];
};

export default function HomePage({ courses }: HomePageProps) {

  return (
    <div className="p-6">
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
