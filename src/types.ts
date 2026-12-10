export type LessonType = 'video' | 'pdf' | 'note' | 'other';

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  fileHandle: FileSystemFileHandle;
  extension: string;
}

export interface Section {
  id: string;
  name: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  name: string;
  sections: Section[];
}

export interface Progress {
  lessonId: string;
  position: number;
  duration: number;
  completed: boolean;
  lastOpenedAt: number;
  updatedAt: number;
}

export interface LessonNote {
  lessonId: string;
  text: string;
  updateAt: number;
}

export interface BackupFileV1 {
  version: 1;
  exportedAt: string;
  progress: Progress[];
  notes: LessonNote[];
  settings: Record<string, unknown>;
}
