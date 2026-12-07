# GlobalWeb Studio — Security Specification

## Data Invariants
1. All writes require verified Google authentication (`request.auth != null && request.auth.token.email_verified == true`).
2. PII (`email`, `whatsapp`, `businessName`) is isolated in `/users/{userId}/private/info` and `/enquiries/{enquiryId}` — strictly readable only by the owning UID or a verified studio admin.
3. No user may self-assign admin status or mutate `admins/{userId}` unless already a verified studio admin.
4. `createdAt` and `ownerId`/`authorId` are immutable after creation; timestamps must equal `request.time`.
5. Terminal state locks prevent non-admin updates once `enquiries.status == 'completed'` or `agentLogs.status == 'resolved'`.
6. All `allow list` rules explicitly constrain `resource.data` (no blanket signed-in reads).
7. Every string field enforces strict `.size()` bounds; every document ID path variable is guarded by `isValidId()`.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read of `/enquiries/{id}` or `/users/{uid}/private/info`.
2. Unverified email spoofing an admin address (`email_verified: false`).
3. Shadow field injection (`{ ...validEnquiry, isAdmin: true }`) on create.
4. Cross-tenant `ownerId` spoofing (`ownerId: "victimUid"` while signed in as `attackerUid`).
5. Backdated client timestamp (`createdAt: Timestamp(2020-01-01)` instead of `request.time`).
6. Oversized payload injection (`message` > 3000 chars or `summary` > 5000 chars).
7. Document ID poisoning (`enquiryId` containing spaces, slashes, or > 128 chars).
8. Non-owner reading another client's enquiry (`get` or unfiltered `list`).
9. Updating an enquiry after terminal state `status: 'completed'` as non-admin.
10. Skipping initial enquiry status on create (`status: 'quoted'` instead of `'new'`).
11. Mutating immutable `ownerId` or `createdAt` during an update.
12. Non-admin creating or publishing a `/showcaseProjects/{id}` document.
