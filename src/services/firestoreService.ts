import {
  doc,
  setDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { GameSession, UserProfile, FriendCategory } from '../types';

/**
 * Save or update a GameSession in Firestore so states like participant lock status
 * and playEnvironment persist across page refreshes and multi-user sessions.
 */
export async function saveGameSessionToFirestore(session: GameSession): Promise<void> {
  const path = `gameSessions/${session.id}`;
  try {
    const sessionRef = doc(db, 'gameSessions', session.id);
    const payload = {
      id: session.id,
      deckId: session.deckId,
      deckTitle: session.deckTitle,
      category: session.category,
      currentQuestionIndex: session.currentQuestionIndex,
      currentStep: session.currentStep,
      playEnvironment: session.playEnvironment || 'remote',
      questionFormatPreference: session.questionFormatPreference || 'mix',
      isCompleted: session.isCompleted ?? false,
      hostId: session.participants[0]?.id || 'user',
      participants: session.participants || [],
      answers: session.answers || [],
      readyParticipants: session.readyParticipants || [],
      updatedAt: new Date().toISOString(),
      createdAt: session.createdAt || new Date().toISOString(),
    };
    await setDoc(sessionRef, payload, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Subscribe to real-time GameSession updates from Firestore.
 */
export function subscribeToGameSession(
  sessionId: string,
  onUpdate: (sessionData: Partial<GameSession>) => void
) {
  const path = `gameSessions/${sessionId}`;
  const sessionRef = doc(db, 'gameSessions', sessionId);

  return onSnapshot(
    sessionRef,
    (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        onUpdate({
          id: data.id,
          deckId: data.deckId,
          currentQuestionIndex: data.currentQuestionIndex,
          currentStep: data.currentStep,
          playEnvironment: data.playEnvironment,
          questionFormatPreference: data.questionFormatPreference,
          isCompleted: data.isCompleted,
          participants: data.participants,
          answers: data.answers,
          readyParticipants: data.readyParticipants,
        });
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}

/**
 * Save or update user profile data in Firestore.
 */
export async function saveUserProfileToFirestore(profile: UserProfile): Promise<void> {
  const path = `users/${profile.id}`;
  try {
    const userRef = doc(db, 'users', profile.id);
    await setDoc(
      userRef,
      {
        id: profile.id,
        name: profile.name,
        username: profile.username,
        email: profile.email || '',
        avatar: profile.avatar,
        bio: profile.bio,
        relationshipStatus: profile.relationshipStatus,
        friendCode: profile.friendCode,
        xp: profile.xp,
        level: profile.level,
        globalStreaks: profile.globalStreaks,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

/**
 * Sync friend category updates to Firestore.
 */
export async function saveFriendCategoryToFirestore(
  userId: string,
  friendId: string,
  category: FriendCategory
): Promise<void> {
  const path = `users/${userId}/friends/${friendId}`;
  try {
    const friendRef = doc(db, 'users', userId, 'friends', friendId);
    await setDoc(friendRef, { id: friendId, relationshipCategory: category }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
