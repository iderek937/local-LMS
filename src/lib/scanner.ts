import type { Course, Lesson, Section } from "../types";
import { getBaseName, getExtension, shouldSkipEntry } from "./fs";
import { detectLessonType, isSupportedLesson } from "./fileTypes";
import { sortByName } from "./sort";

type DirHandle = FileSystemDirectoryHandle;
type FileHandle = FileSystemFileHandle;

async function listEntries(dir: DirHandle): Promise<Array<[string, FileSystemHandle]>> {
  const entries: Array<[string, FileSystemHandle]> = [];
  for await (const [name, handle] of dir.entries()) {
    if(!shouldSkipEntry(name)) entries.push([name, handle]);
  }
  return entries;
}

function makeLesson(fileHandle: FileHandle, parentPath: string): Lesson {
  const name = fileHandle.name;
  const id = `${parentPath}/${name}`;
  return {
    id,
    title: getBaseName(name),
    type: detectLessonType(name),
    fileHandle,
    extension: getExtension(name)
  }
}

async function scanSection(dir: DirHandle, coursePath: string): Promise<Section> {
  const entries = await listEntries(dir);
  const lessons: Lesson[] = [];

  for (const [, handle] of entries) {
    if (handle.kind === 'file' && isSupportedLesson(handle.name)) {
      lessons.push(makeLesson(handle as FileHandle, `${coursePath}/${dir.name}`));
    }
  }

  return {
    id: `${coursePath}/${dir.name}`,
    name: dir.name,
    lessons: sortByName(lessons, (l) => l.title),
  }
}

async function scanCourse(dir: DirHandle): Promise<Course> {
  const coursePath = dir.name;
  const entries = await listEntries(dir);
  const sections: Section[] = [];
  const looseLessons: Lesson[] = [];

  for (const [, handle] of entries) {
    if (handle.kind === 'directory') {
      sections.push(await scanSection(handle as DirHandle, coursePath));
    } else if (handle.kind === 'file') {
      looseLessons.push(makeLesson(handle as FileHandle, coursePath));
    }
  }

  if (looseLessons.length > 0) {
    sections.push({
      id: `${coursePath}/__general__`,
      name: 'General',
      lessons: sortByName(looseLessons, (l) => l.title)
    })
  }

  return {
    id: coursePath,
    name: dir.name,
    sections: sortByName(sections, (s) => (s.name === 'General' ? '0000-General' : s.name)),
  }
}

export async function scanCourses(root: DirHandle): Promise<Course[]> {
  const entries = await listEntries(root);
  const courses: Course[] = [];

  for (const [, handle] of entries) {
    if (handle.kind === 'directory') {
      courses.push((await scanCourse(handle as DirHandle)));
    }
  }

  return sortByName(courses, (c) => c.name);
}

export function flattenLessons(courses: Course[]): Lesson[] {
  return courses.flatMap((c) => c.sections.flatMap((s) => s.lessons));
}
