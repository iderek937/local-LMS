import { useCallback, useEffect, useMemo, useState } from "react"
import { pickDirectory, supportsFileSystemAccess } from "./lib/fs"
import type { Course, Progress } from "./types.ts";
import { flattenLessons, scanCourses } from "./lib/scanner";
import { BrowserRouter, Link, Route, Routes, useNavigate } from "react-router";
import HomePage from "./pages/HomePage.tsx";
import CoursePage from "./pages/CoursePage.tsx";
import { getAllProgress, getRootHandle, saveProgress, saveRootHandle, clearRootHandle } from "./lib/storage.ts";

function AppInner() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [rootHandle, setRootHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [rootName, setRootName] = useState<string | null>(null);
  const [needsReconnect, setNeedsReconnect] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progressMap, setProgressMap] = useState<Map<string, Progress>>(new Map());
  const [loading, setLoading] = useState(true);

  const lessons = useMemo(() => flattenLessons(courses), [courses]);

  const refreshProgress = useCallback(async () => {
    const all = await getAllProgress();
    setProgressMap(new Map(all.map((p) => [p.lessonId, p])));
  }, []);

  const loadFromHandle = useCallback(async (handle: FileSystemDirectoryHandle) => {
    const scanned = await scanCourses(handle);
    setCourses(scanned);
    setRootHandle(handle);
    setRootName(handle.name);
    setNeedsReconnect(false);
    setError(null);
    await saveRootHandle(handle);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await refreshProgress();
        const saved = await getRootHandle();
        if (!saved) return;

        const perm = await saved.queryPermission({ mode: 'read' });
        if (perm === 'granted') {
          await loadFromHandle(saved);
        } else {
          setRootHandle(saved);
          setRootName(saved.name);
          setNeedsReconnect(true);
        }
      } catch (e) {
        console.error(e);
        setError('Failed to restore the saved folder.');
      } finally {
        setLoading(false);
      }
    })();
  }, [loadFromHandle, refreshProgress]);

  const handleOpenDirectory = async () => {
    setError(null);
    if (!supportsFileSystemAccess()) {
      setError("Your browser does not support folder access. Use Chrome, Edge or Brave.");
      return;
    }

    try {
      const handle = await pickDirectory();
      await loadFromHandle(handle);
      navigate('/');
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
      console.error(e);
      setError('Could not open the folder');
    }
  }

  const handleReconnect = async () => {
    if (!rootHandle) return;
    try {
      const perm = await rootHandle.requestPermission({ mode: 'read' });
      if (perm === 'granted') {
        await loadFromHandle(rootHandle);
      } else {
        setError('Permission was not granted');
      }
    } catch (e) {
      console.error(e);
      setError('Could not reconnect to the folder');
    }
  }

  const handleRescan = async () => {
    if (!rootHandle) return;
    await loadFromHandle(rootHandle);
  }

  const handleChangeFolder = async () => {
    await clearRootHandle();
    setCourses([]);
    setRootHandle(null);
    setRootName(null);
    setNeedsReconnect(false);
    await handleOpenDirectory();
  }

  const upsertProgress = async (patch: Progress) => {
    await saveProgress(patch);
    setProgressMap((prev) => {
      const next = new Map(prev);
      next.set(patch.lessonId, patch);
      return next;
    });
  }

  return (
    <div className="min-h-full">
      <header className="flex items-center gap-3 px-4 py-4">
        <Link to="/" className="text-lg font-semibold">Local LMS</Link>
        <div className="ml-auto flex items-center gap-2">
          {rootName && <span className="text-sm text-zinc-400">Folder: {rootName}</span>}
          {rootHandle && (
            <button className="rounded px-3 py-1.5 text-sm" onClick={handleRescan}>
              Rescan
            </button>
          )}
          {rootHandle && (
            <button className="rounded px-3 py-1.5 text-sm" onClick={handleChangeFolder}>
                Change folder
            </button>
          )}
          <button className="rounded bg-indigo-600 px-3 py-1.5 text-sm font-medium text-zinc-100"
            onClick={handleOpenDirectory}
          >Open Courses Directory</button>
        </div>
      </header>

      {error && (
        <div className="mx-4 mt-4 rounded border border-red-800 bg-red-950/40 px-4 py-3 text-red-200">
          {error}
        </div>
      )}

      {loading ? (
        <div className="p-8">Loading ...</div>
      ) : needsReconnect ?(
        <div className="p-8">
          <p className="mb-4">
            You previously opened <strong>{rootName}</strong>. Permission is needed to read it again.
          </p>
          <button className="px-4 py-2 font-medium" onClick={handleReconnect}>Reconnect Folder</button>
        </div>
      ) : (
        <Routes>
          <Route
            path="/"
            element={
              <HomePage
                courses={courses}
                lessons={lessons}
                progressMap={progressMap}
                hasFolder={!!rootHandle}
              />
            }
          />
          <Route
            path="/course/:courseId/*"
            element={
              <CoursePage
                courses={courses}
                progressMap={progressMap}
                upsertProgress={upsertProgress}
              />
            }
          />
        </Routes>
      )}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppInner />
    </BrowserRouter>
  )
}
