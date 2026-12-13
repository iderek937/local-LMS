import { openDB, type DBSchema } from "idb";
import type { LessonNote, Progress } from "../types";

interface LocalLmsDB extends DBSchema {
  progress: {
    key: string;
    value: Progress;
    indexes: { 'by-lastOpenedAt': number };
  };
  notes: {
    key: string;
    value: LessonNote;
  };
  handles: {
    key: string;
    value: FileSystemDirectoryHandle;
  };
  settings: {
    key: string;
    value: unknown;
  }
}

const dbPromise = openDB<LocalLmsDB>('local-lms', 1, {
  upgrade(db) {
    const progress = db.createObjectStore('progress', { keyPath: 'lessonId' });
    progress.createIndex('by-lastOpenedAt', 'lastOpenedAt');

    db.createObjectStore('notes', { keyPath: 'lessonId' });
    db.createObjectStore('handles');
    db.createObjectStore('settings');
  },
});

// Progress
export async function getProgress(lessonId: string): Promise<Progress | undefined> {
  return (await dbPromise).get('progress', lessonId);
}

export async function saveProgress(progress: Progress): Promise<void> {
  await (await dbPromise).put('progress', progress);
}

export async function getAllProgress(): Promise<Progress[]> {
  return (await dbPromise).getAll('progress');
}

export async function clearAllProgress(): Promise<void> {
  await (await dbPromise).clear('progress');
}

// notes
export async function getLessonNote(lessonId: string): Promise<LessonNote | undefined> {
  return (await dbPromise).get('notes', lessonId);
}

export async function saveLessonNote(note: LessonNote): Promise<void> {
  await (await dbPromise).put('notes', note);
}

export async function getAllNotes(): Promise<LessonNote[]> {
  return (await dbPromise).getAll('notes');
}

// Folder handle
export async function saveRootHandle(handle: FileSystemDirectoryHandle): Promise<void> {
  await (await dbPromise).put('handles', handle, 'root');
}

export async function getRootHandle(): Promise<FileSystemDirectoryHandle | undefined> {
  return (await dbPromise).get('handles','root');
}

export async function clearRootHandle(): Promise<void> {
  await (await dbPromise).delete('handles','root');
}

// Settings
export async function getSetting<T>(key: string): Promise<T | undefined> {
  return (await dbPromise).get('settings', key) as Promise<T | undefined>;
}
export async function setSetting(key: string, value: unknown): Promise<void> {
  await (await dbPromise).put('settings', value, key);
}
