# Firestore Security Specification — OMAN Beyond the Ordinary

## 1. Data Invariants
1. **Strict Owner Isolation (PII & Private Trips)**:
   - Every `/users/{userId}` document contains PII (`email`, `fullName`, `savedNotes`) and may ONLY be `get`, `create`, or `update` by `request.auth.uid == userId` when `request.auth.token.email_verified == true`.
   - `list` is strictly denied on `/users` so no user can enumerate other travelers.
2. **Master Gate & Subcollection Isolation**:
   - `/users/{userId}/trips/{tripId}` and `/users/{userId}/favorites/{favoriteId}` require `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
   - On `create` and `update` of subcollections, `exists(/databases/$(database)/documents/users/$(userId))` verifies the parent profile exists (no orphaned subcollection records).
   - On `list`, `resource.data.userId == request.auth.uid` is enforced directly on the resource without `get()`/`exists()` lookups.
3. **Immutable Ownership & Server Timestamps**:
   - `uid` / `userId` and `createdAt` are immutable after creation (`incoming().uid == existing().uid`, `incoming().createdAt == existing().createdAt`).
   - `createdAt` / `savedAt` must equal `request.time` on create; `updatedAt` must equal `request.time` on create and update.
4. **Terminal State Locking**:
   - Trips with `status == 'completed'` are locked against further edits by clients (they can still be read or deleted by the owner).
5. **Strict Key & Volumetric Bounds**:
   - Every write enforces `keys().hasAll(...)` + `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, string `.size()` bounds, regex ID validation (`^[a-zA-Z0-9_\-]+$`), and bounded arrays (`selectedRegionIds.size() <= 20`, `travelInterests.size() <= 15`, `days.size() <= 31`).

## 2. Adversarial Payloads ("Dirty Dozen")
1. **Cross-User Profile Read**: User B attempts `get /users/userA` -> `PERMISSION_DENIED`.
2. **Users Collection Scrape**: User A attempts `list /users` -> `PERMISSION_DENIED`.
3. **Unverified Email Write**: User A with `email_verified: false` attempts `create /users/userA` -> `PERMISSION_DENIED`.
4. **UID Spoofing on Profile Create**: User A attempts `create /users/userA` with `{ uid: "userB" }` -> `PERMISSION_DENIED`.
5. **Shadow Field Injection on Profile**: User A sends `{ ..., isAdmin: true }` on `create` or `update` -> `PERMISSION_DENIED`.
6. **Resource Poisoning on Notes/Name**: User A sends `savedNotes` with 5,000 chars (`> 2000`) -> `PERMISSION_DENIED`.
7. **Client Timestamp Forgery**: User A sends `createdAt` set to a past client date instead of `request.time` -> `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: User A attempts to change `createdAt` or `uid` on profile `update` -> `PERMISSION_DENIED`.
9. **Cross-User Trip Create**: User A attempts `create /users/userB/trips/t1` -> `PERMISSION_DENIED`.
10. **Malicious Path ID Injection**: User A attempts `create /users/userA/trips/bad$id..` -> `PERMISSION_DENIED`.
11. **Terminal State Edit**: User A attempts `update` on a trip whose `existing().status == 'completed'` -> `PERMISSION_DENIED`.
12. **Unbounded Array Flood**: User A sends 50 entries in `selectedRegionIds` (`> 20`) -> `PERMISSION_DENIED`.
