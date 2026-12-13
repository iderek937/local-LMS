import type { Course, Progress } from '../types';

export function calcPercent(completed: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((completed / total) * 100);
}

export function courseStats(course: Course, progressMap: Map<string, Progress>) {
  const lessons = course.sections.flatMap((s) => s.lessons);
  const total = lessons.length;
  const completed = lessons.filter((l) => progressMap.get(l.id)?.completed).length;
  return { total, completed, percent: calcPercent(completed, total) };
}

export function sectionStats(sectionLessons: { id: string }[], progressMap: Map<string, Progress>) {
  const total = sectionLessons.length;
  const completed = sectionLessons.filter((l) => progressMap.get(l.id)?.completed).length;
  return { total, completed, percent: calcPercent(completed, total) };
}
