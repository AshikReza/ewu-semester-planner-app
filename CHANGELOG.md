# Changelog

All notable Android releases of **EWU Semester Planner** are documented here.

## [v1.0.5] - 2026-12-30

### Added
- **Smart Daily Planner redesign** with quick-add capture, live Day Overview metrics, configurable break lengths (`0/5/10/15m`), Auto-plan to Focus Mode morph, interactive Reset with Undo, inset rounded priority pills, and centered vertical time axis
- **AI Flashcard Studio** in Study Hub (Bulk paste tab) with 1-tap presets (`Exam Cram`, `Definitions`, `Deep Concepts`, `Formulas`), live dark prompt console, and one-tap Copy & open in ChatGPT, Gemini, or Claude
- **Interactive file renaming** before saving Schedule PNG posters and A4 PDFs directly to device storage (`Pictures/SemPlan` and `Downloads/SemPlan`)
- **Profile redesign** with live 3-column Data & Backup ledger (`Courses` / `Graded` / `Backup Size`), side-by-side Export/Import tiles, separated Reset danger card, official `https://ewu-semplan.vercel.app/` link with 1-tap copy, redesigned Developer card, and dynamic version/year colophon

### Changed
- Reduced Study Hub Recall flashcard flip animation from 360° to a smoother 180°
- Redesigned Course Planner Draft Schedule time column, grouped section options sheet, and UG Life Tracker Active Week diary & Day View
- Upgraded Schedule PNG export with balanced warm poster margins and PDF export with clean full-page A4 Landscape/Portrait layout

### Fixed
- Dark mode contrast bug on the **Save as Image** button in the weekly schedule
- In-app updater displaying split-ABI Android `versionCode` (e.g. `Build 2011`) instead of the real build number (`Build 13 · arm64`)
- Stale fallback version label (`v1.0.2`) and hardcoded colophon year in Profile

## [v1.0.4] - 2026-12-30

### Added
- Watermark-free faculty PDF parser handling diagonal/translucent watermarks, wrapped multi-line faculty names, and expanded course code formats
- Full Study Hub redesign with circular radial progress timer, preset selector, ambient sound mixer, 3D Recall flashcards, exam countdown cards, and Insights chart
- Native Save to Device channel for PNG images and PDF documents

### Changed
- Removed rotating highlight box from Home; redesigned Advising Routine and narrow-phone Weekly load / Busiest day / Campus span summary cards
- Refined minimal Light/Dark CGPA summary cards for Live Tracker, Grade Report, and CSE Roadmap

### Fixed
- Course Planner AI Prompt Generator tab glitch
- Gmail profile avatar framing inside Profile identity card

## [v1.0.0] - 2026-12-03

### Added
- Initial public Android release (`arm64-v8a`) on GitHub Releases
- Native Google Sign-In in-app account picker and Firebase Firestore real-time sync
- Official EWU advising slip (`.xlsx`) importer with inline multi-slot timetable editor
- Student suite across Academics, Planning, Productivity, and Community
