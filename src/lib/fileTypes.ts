import type { LessonType } from "../types";
import { getExtension } from "./fs";

const VIDEO = new Set(['.mp4', '.webm', '.m4v', '.mov', '.mkv', '.avi']);
const PDF = new Set(['.pdf']);
const NOTE = new Set(['.md', '.markdown', '.txt']);

export function detectLessonType(name: string): LessonType {
  const ext = getExtension(name);
  console.log(ext)
  if (VIDEO.has(ext)) return 'video';
  if (PDF.has(ext)) return 'pdf';
  if (NOTE.has(ext)) return 'note';
  return 'other';
}

export function isSupportedLesson(name: string): boolean {
  return detectLessonType(name) !== 'other';
}
