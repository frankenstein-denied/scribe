# Upload consent pop-up (instructor dashboard)

## Intent
Before an instructor uploads files, show terms they must agree to, and be transparent about how files are
processed — including that SCRIBE does not keep the original file.

## Approaches
- **Once per instructor, permanent server record** (`/uploadConsents/{email}_v{n}`, create-only, admin-readable,
  uploads blocked by rules without it). Strongest audit trail. Not chosen for now.
- **Every upload, no record (chosen).** For the demo, the instructor agrees each time they upload. Nothing is stored.

Original file handling: originals were cached in the uploader's browser (IndexedDB) for "Open file". Chosen:
stop keeping them entirely so the pop-up can truthfully say the original is never kept.

## Behavior
- **Browse:** clicking "browse" opens the consent dialog; "I agree" then opens the file picker (same user gesture).
- **Drop:** dropped files are held as pending; the dialog opens; "I agree" uploads them, "Cancel" discards them.
- "I agree" is disabled until the "I have read and agree to these terms" checkbox is ticked. The checkbox resets
  each time the dialog opens.
- Escape / backdrop click = Cancel.

## Dialog content
1. Your file is read on this computer and its text is extracted.
2. The text is split into passages and stored in SCRIBE with your name, email, the file's name and the subject.
3. Any signed-in SorSU user may be shown these passages in answers, quizzes and the assistant; SCRIBE counts how
   often each file is used.
4. The original file is never kept — not on our servers and not on this computer. It is discarded right after reading.
5. You can remove a file at any time. This deletes its passages from SCRIBE, so students can no longer search or be shown them. Text already saved in a student's chats or study sets stays there.
6. You confirm you have the right to share this material and it contains no private student data.

## Code changes
- New `components/instructor/upload-consent.tsx` dialog, wired into `app/instructor/page.tsx`.
- Remove `saveFile` / `loadFile` usage and both "Open file" buttons (materials list and graph side panel).
- On instructor page load, clear previously cached `material-file:*` entries from IndexedDB.

## Non-goals
- No stored consent record; no Firestore rule changes.

## Left to the builder
- Dialog styling, matching existing instructor page CSS.
