import { sectionStats } from "../lib/progress";
import type { Course, Lesson, Progress, Section } from "../types"

type Props = {
  course: Course;
  currentLessonId: string | null;
  progressMap: Map<string, Progress>;
  onSelect: (lesson: Lesson) => void;
};

const icon: Record<string, string> = { video: '🎬 ', pdf: '📄', note: '📝', other: '📎 ' };

const CourseTree = ({ course, currentLessonId, progressMap, onSelect }: Props) => {
  if (course.sections.length === 1 && course.sections[0].name === 'General') {
    const section: Section = course.sections[0];

    return (
      <div>
        {
          <div key={section.id}>
            <ul className="space-y-1">
              {section.lessons.map((lesson) => {
                const done = progressMap.get(lesson.id)?.completed;
                const active = lesson.id === currentLessonId;

                return (
                  <li key={lesson.id}>
                    <button
                      onClick={() => onSelect(lesson)}
                      className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm
                        ${active ? 'bg-indigo-600/30 text-indigo-200' : 'hover:bg-zinc-800 text-zinc-300'}
                        `}>
                          <span className="w-4 text-center">{done? '✓':icon[lesson.type]}</span>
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
        const stats = sectionStats(section.lessons, progressMap);

        return (
          <div key={section.id}>
            <div className="mb-1 flex items-center justify-between text-sm font-medium text-zinc-300">
              <span>{section.name}</span>
              <span className="text-zinc-500">{stats.completed}/{stats.total}</span>
            </div>
            <ul className="space-y-2">
              {section.lessons.map((lesson) => {
                const done = progressMap.get(lesson.id)?.completed;
                const active = lesson.id === currentLessonId;
                return (
                  <li key={lesson.id}>
                    <button
                      onClick={() => onSelect(lesson)}
                      className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-sm
                        ${active ? 'bg-indigo-600/30 text-indigo-200' : 'hover:bg-zinc-800 text-zinc-300'}
                        `}
                    >
                      <span className="w-4 text-center">{done? '✓':icon[lesson.type]}</span>
                      <span className="truncate">{lesson.title}</span>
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
