# Security Specification for CommonGround Firebase Firestore

## Data Invariants
1. User profiles (`/users/{userId}`) can only be created or modified by the authenticated user matching `userId`.
2. Friends subcollections (`/users/{userId}/friends/{friendId}`) can only be read/written by the owning user `userId`.
3. Game sessions (`/gameSessions/{sessionId}`) can be read by authenticated users, and updated by session participants or host.
4. Messages inside game sessions (`/gameSessions/{sessionId}/messages/{messageId}`) can be created by authenticated participants where `senderId == request.auth.uid`.

## Dirty Dozen Security Test Scenarios
1. Impersonate another user's profile update.
2. Inject ghost fields into UserProfile.
3. Overwrite gameSession hostId as non-host.
4. Modify another user's friends list.
5. Post a message with fake senderId.
6. Excessive payload size injection in bio/text.
7. Unauthenticated read on user document.
8. Delete gameSession as non-host.
9. Invalid ID pattern injection.
10. Unverified write attempt if email verification enabled.
11. Modifying system/immutable timestamps.
12. Blanket list queries without query filters.
