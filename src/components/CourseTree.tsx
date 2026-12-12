import type { Course, Lesson, Section } from "../types"

type Props = {
  course: Course;
  onSelect: (lesson: Lesson) => void;
};

const icon: Record<string, string> = { video: '🎬 ', pdf: '📄', note: '📝', other: '📎 ' };

const CourseTree = ({ course, onSelect }: Props) => {
  if (course.sections.length === 1 && course.sections[0].name === 'General') {
    const section: Section = course.sections[0];

    return (
      <div>
        {
          <div key={section.id}>
            <ul className="space-y-1">
              {section.lessons.map((lesson) => {
                return (
                  <li key={lesson.id}>
                    <button
                      onClick={() => onSelect(lesson)}
                      className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm">
                      <span>{icon[lesson.type]}</span>
                      <span>{lesson.title}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        }
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {course.sections.map((section) => {
        return (
          <div key={section.id}>
            <div className="mb-1 flex items-center justify-between text-sm font-medium text-zinc-300">
              <span>{section.name}</span>
            </div>
            <ul className="space-y-2">
              {section.lessons.map((lesson) => {
                return (
                  <li key={lesson.id}>
                    <button
                      onClick={() => onSelect(lesson)}
                      className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm"
                    >
                      <span>{icon[lesson.type]}</span>
                      <span>{lesson.title}</span>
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
