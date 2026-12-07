# Local LMS (L-LMS)
Local LMS lets me open a folder of downloaded courses (videos, PDFs, notes), watch them in order, and remembers exactly where I stopped. Everything stays on my machine.

## Project File Structure

```
src/
  components/     UI pieces (Sidebar, VideoPlayer, PdfViewer, ProgressBar)
  pages/          Home, CoursePage, LessonPage
  lib/
    scanner.ts    reads the folder and builds the course tree
    storage.ts    saves/loads progress (IndexedDB)
    sort.ts       natural sorting (2 before 10)
  types.ts        shared TypeScript types
  App.tsx
  main.tsx
```

## Expected Course File Structure

```
Courses/
  Python Basics/                 <- course
    01 Introduction/             <- section
      01 Welcome.mp4             <- lesson (video)
      02 Setup.mp4
      notes.md                   <- lesson (note)
    02 Functions/
      01 Defining functions.mp4
      slides.pdf                 <- lesson (pdf)
  React Course/
    ...
```

**Rules:** first level = courses, second level = sections, files inside = lessons. Files sitting directly inside a course folder (no section) go into a default section called "General".
