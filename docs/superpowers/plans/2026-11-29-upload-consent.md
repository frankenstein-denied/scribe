# Upload Consent Pop-up Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Instructors must agree to upload terms in a pop-up on every upload, and SCRIBE stops keeping original files anywhere.

**Architecture:** A self-contained `UploadConsent` dialog component (modeled on `components/help/help-guide.tsx`'s focus-trap/Escape/backdrop handling) is rendered by `app/instructor/page.tsx`, which gates both the browse button and drag-and-drop behind it. The IndexedDB original-file cache in `lib/materials.ts` is replaced by a one-time cleanup of old entries.

**Tech Stack:** Next.js 16 / React 19 client components, idb-keyval, lucide-react, plain CSS in `app/instructor/dashboard.css`.

**Spec:** `docs/superpowers/specs/2026-11-29-upload-consent-design.md`

## Global Constraints

- Pop-up appears on **every** upload (browse and drop). No consent record is stored; no Firestore rule changes.
- "I agree" disabled until the checkbox "I have read and agree to these terms" is ticked; checkbox resets each time the dialog opens.
- Escape and backdrop click = Cancel.
- The original file is never kept: no `saveFile`/`loadFile`, no "Open file" buttons.
- Dialog copy is the six points in the spec's "Dialog content", verbatim in meaning.
- The project has no test runner. Verification is `npx tsc --noEmit`, `pnpm build`, and the manual checks listed per task.

## Review Focus

- Dropping files while the dialog is already open (second drop) — expected: pending files are replaced by the latest drop, dialog stays open, nothing uploads until agree.
- Cancel after a drop — expected: pending files discarded, nothing uploaded, no "rejected" banner.
- Agree via browse, then the instructor closes the native file picker without choosing — expected: nothing happens, no error.
- Dropping only unsupported files (e.g. `.png`) — expected: dialog still shows first; after agree, the existing "not uploaded" banner lists them.
- Keyboard-only use — expected: focus lands in the dialog on open, Tab stays inside it, Escape cancels, focus returns sensibly.

---

### Task 1: Stop keeping original files

**Files:**
- Modify: `lib/materials.ts:9-10` (comment), `:81-85` (blob helpers)
- Modify: `app/instructor/page.tsx` — imports (line 7, 14), `upload` (line ~117), `remove` (~134), `open` (~136-140), row action button (~222), graph panel button (~256), mount effect (~73)

**Interfaces:**
- Produces: `clearCachedFiles(): Promise<void>` in `lib/materials.ts` — deletes every idb-keyval key starting with `material-file:`; never throws (catch and ignore).

- [ ] **Step 1:** In `lib/materials.ts`, delete `saveFile`, `loadFile`, `deleteFile`; keep `blobKey` prefix logic only inside `clearCachedFiles`, implemented with idb-keyval `keys()` + `delMany()`. Update the header comment to say the original file is never stored, only extracted passages.
- [ ] **Step 2:** In `app/instructor/page.tsx`: remove the `saveFile(id, file)` call, the `deleteFile(id)` call in `remove`, the `open` function, both "Open file" buttons, and the now-unused `ExternalLink` import. Call `clearCachedFiles()` once in a `useEffect(() => { clearCachedFiles() }, [])`.
- [ ] **Step 3: Verify**
  Run: `npx tsc --noEmit` → no errors. Run: `grep -rn "saveFile\|loadFile\|deleteFile\|ExternalLink" app lib components` → no matches in instructor code.
- [ ] **Step 4: Commit**
  ```bash
  git add lib/materials.ts app/instructor/page.tsx
  git commit -m "Stop keeping original uploaded files in the browser"
  ```

### Task 2: Consent pop-up gating every upload

**Files:**
- Create: `components/instructor/upload-consent.tsx`
- Modify: `app/instructor/page.tsx` — browse button (~196), drop handler (~193), new state
- Modify: `app/instructor/dashboard.css` — dialog styles

**Interfaces:**
- Produces: `export function UploadConsent({ onAgree, onCancel }: { onAgree: () => void; onCancel: () => void }): JSX.Element` — rendered only while open (mounting = opening, so the checkbox state resets naturally).
- Consumes: Task 1's page (no `open`/`saveFile`).

- [ ] **Step 1: Build `UploadConsent`.** `'use client'`. Backdrop + `role="dialog" aria-modal="true" aria-labelledby="consent-title"`; copy the focus-on-open, Tab trap, Escape→`onCancel`, and mousedown-guarded backdrop click from `components/help/help-guide.tsx:14-65`. Title: "Before you upload". Body: an `<ol>` with the six points from the spec, point 4 in `<strong>`. Checkbox label: "I have read and agree to these terms". Buttons: "Cancel" (outline) and "I agree" (primary, `disabled={!checked}`).
- [ ] **Step 2: Gate uploads in the page.** Add state `consent: { files: File[] | null } | null` (`null` = closed; `files: null` = opened from browse). Browse button → `setConsent({ files: null })`. Drop handler → `setConsent({ files: Array.from(e.dataTransfer.files) })` (a second drop overwrites). `onAgree`: if `files` → `upload(files)`, else `fileInput.current?.click()` (runs inside the click gesture, so the picker opens); then `setConsent(null)`. `onCancel` → `setConsent(null)`. The hidden `<input type="file">` `onChange` keeps calling `upload` directly.
- [ ] **Step 3: Styles.** Add `.consent-backdrop` / `.consent-dialog` to `app/instructor/dashboard.css`, mirroring `.help-backdrop` / `.help-dialog` in `app/help.css:9-10,34-35` with `width:min(520px, calc(100vw - 32px))`, using existing color tokens so dark mode works.
- [ ] **Step 4: Verify**
  Run: `npx tsc --noEmit` and `pnpm build` → both succeed.
  Manual (`pnpm dev`, sign in as instructor): browse → dialog; agree disabled until ticked; agree opens picker. Drop a PDF → dialog; Cancel → nothing uploads; drop again → agree → file uploads and reaches "ready". Escape and backdrop cancel. Each Review Focus line behaves as stated. Reopen dialog → checkbox unticked.
- [ ] **Step 5: Commit**
  ```bash
  git add components/instructor/upload-consent.tsx app/instructor/page.tsx app/instructor/dashboard.css docs/superpowers
  git commit -m "Ask instructors to agree to upload terms before every upload"
  ```
