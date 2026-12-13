# ConceptVerse Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Owner PII Isolation:** `/students/{studentId}` contains student email and learning records. Only the authenticated, email-verified user with `request.auth.uid == studentId` may `get`, `create`, `update`, or `delete` their own document. Listing `/students` is strictly denied (`allow list: if false`).
2. **Master Gate Relational Sync:** Documents in `/students/{studentId}/notes/{noteId}`, `/students/{studentId}/goals/{goalId}`, and `/students/{studentId}/projects/{projectId}` can only be read or mutated when the parent `/students/{studentId}` document exists and its `.uid` equals `request.auth.uid`.
3. **Immutable Ownership & Timestamps:** `uid`, `ownerUid`, and `createdAt` can never be mutated after creation. `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
4. **Volumetric & Structural Guards:** Every string field enforces strict `.size()` bounds; every array enforces strict max item count and first-element type checks when non-empty; every document ID enforces `^[a-zA-Z0-9_\-]+$` with length `<= 128`.
5. **Action-Based Updates & Zero Shadow Fields:** Create enforces `keys().hasAll(...) && keys().hasOnly(...)`. Update wraps all logic with `isValid[Entity](incoming())` and uses explicit `affectedKeys().hasOnly(...)` action branches.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Cross-User Profile Read:** User B attempts `get` on `/students/userA`.
2. **Collection Enumeration:** User A attempts `list` on `/students`.
3. **Identity Spoofing on Create:** User A attempts to create `/students/userA` with `{ uid: "userB", ... }`.
4. **Shadow Field Injection:** User A attempts to create or update `/students/userA` with extra ghost field `{ isAdmin: true }`.
5. **Unverified Email Write:** Authenticated user with `email_verified: false` attempts to create `/students/userA`.
6. **Client Timestamp Forgery:** User A sends a hardcoded past `createdAt` or `updatedAt` instead of `serverTimestamp()`.
7. **Immutable Field Tampering:** User A attempts to modify `createdAt` or `uid` during an update on `/students/userA`.
8. **ID Poisoning:** User A attempts to create `/students/userA/notes/../../evil$id!` with invalid characters or >128 chars.
9. **Resource Exhaustion (1MB String):** User A attempts to store a 5000-char string in `StudentNote.content` (limit 2000).
10. **Array Overflow / Type Poisoning:** User A sends `completedChapterIds: [12345]` or >100 items on `/students/userA`.
11. **Orphaned Subcollection Write:** User A attempts to write `/students/userA/notes/note1` before `/students/userA` exists.
12. **Unauthorised Subcollection List:** User B attempts to list `/students/userA/notes` or query without matching `ownerUid`.
