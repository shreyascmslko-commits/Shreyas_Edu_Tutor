# ConceptVerse — Understand. Experiment. Discover.

**ConceptVerse** is an interactive educational technology platform built initially for **ICSE Classes 9 and 10 (Academic Year 2026–27)**, designed to scale to additional boards and age groups.

- **Founder:** Shreyas Chaturvedi (Class 9, City Montessori School, Lucknow, India)
- **Contact Email:** `shreyas.cms.lko@gmail.com` (email contact only; no mobile number is published)
- **Cloud Student Accounts & Resume Sync:** Students can sign in with Google via Firebase Authentication to save their learning progress, completed chapters, visited virtual labs, 3D flashcard mastery, quiz history, mistake notebook, study notes, revision goals, invention studio blueprints, and exact last active workspace in Cloud Firestore—allowing them to resume right where they left off across sessions and devices.

---

## Key Capabilities

1. **Student Login & Cloud Resume Portal** — Dedicated Student Login page with Google Sign-In, editable Class Level & School Profile, and instant "Resume Where You Left Off" restoration.
2. **Seven Complete Subject Worlds** — Mathematics, Physics, Chemistry, Biology, English Language, English Literature, and Robotics, Electronics & AI, organised clearly into Class 9 ICSE, Class 10 ICSE, and Optional Enrichment modules with printable revision sheets.
3. **31 Deterministic Virtual Laboratories** across 5 disciplines (Physics, Chemistry, Biology, Mathematics, CS & Robotics).
4. **Practice, 3D Formula Flashcards, Timed Mock Tests & Mistake Notebook** — Multi-format ICSE questions, 18 interactive 3D-flip formula flashcards with keyboard navigation, and automatic mistake tracking.
5. **Deep Focus Pomodoro Timer & Quick Jump (`⌘K` / `Ctrl+K`)** — Circular animated study timer that automatically logs completed study minutes, plus instant command-palette search across all labs, subjects, glossary terms, and flashcards.
6. **Discovery Universe & Invention/AI Studio** — Interactive Cross-Subject Concept Map, Searchable Glossary, Multi-Subject Formula Calculator, "Why Does This Happen?" conceptual explainers, Guided Learning Pathways, Invention Studio, and server-side AI study tools.

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm

### Installation
```bash
npm install
```

### Local Development
Runs the Express API server with Vite middleware on port `3000`:
```bash
npm run dev
```

### Run Unit Tests
Executes the Vitest suite covering all 5 deterministic STEM/CS engines and Firestore payload sanitizers:
```bash
npm test
```

### Lint Security Rules
Validates `firestore.rules` against `@firebase/eslint-plugin-security-rules`:
```bash
npx eslint firestore.rules
```

### Production Build & Start
```bash
npm run build
npm start
```

---

## Contact
Email: `shreyas.cms.lko@gmail.com`
