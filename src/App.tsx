import { useCallback, useState } from "react"
import { pickDirectory, supportsFileSystemAccess } from "./lib/fs"
import type { Course } from "./types.ts";
import { scanCourses } from "./lib/scanner";
import { BrowserRouter, Route, Routes } from "react-router";
import HomePage from "./pages/HomePage.tsx";
import CoursePage from "./pages/CoursePage.tsx";

function AppInner() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [rootHandle, setRootHandle] = useState<FileSystemDirectoryHandle | null>(null);
  const [rootName, setRootName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFromHandle = useCallback(async (handle: FileSystemDirectoryHandle) => {
    const scanned = await scanCourses(handle);
    console.log(scanned);
    setCourses(scanned);
    setRootHandle(handle);
    setRootName(handle.name);
    setError(null);
    console.log(courses);
  }, []);

  const handleOpenDirectory = async () => {
    if (!supportsFileSystemAccess()) {
      setError("Your browser does not support folder access. Use Chrome, Edge or Brave.");
      return;
    }

    try {
      const handle = await pickDirectory();
      console.log(handle);
      await loadFromHandle(handle);
    } catch (e: unknown) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
      console.error(e);
      setError('Could not open the folder');
    }
  }

  return (
    <div className="min-h-full">
      <header className="flex items-center gap-3 px-4 py-3">
        <div className="text-lg font-semibold">Local LMS</div>
        <div className="">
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

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              courses={courses}
            />
          }
        />
        <Route
          path="/course/:courseId/*"
          element={
            <CoursePage
              courses={courses}
            />
          }
        />
      </Routes>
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
