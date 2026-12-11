import type { Course } from "../types"

type Props = {
  course: Course;
};

const CourseTree = ({course}: Props) => {
  return (
    <div>
      {course.sections.map((section) => {
        return (
          <div key={section.id}>
            <div className="mb-1 flex items-center justify-between text-sm font-medium text-zinc-300">
              <span>{section.name}</span>
            </div>
            <ul className="space-y-1">
              {section.lessons.map((lesson) => {
                console.log(lesson);
                return (
                  <li key={lesson.id}>
                    <button className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm">
                      <span>----{lesson.title}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </div>
  )
}

export default CourseTree
