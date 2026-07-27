export type RelationshipStatus = 'Single' | 'In a Relationship' | 'Married' | 'It\'s Complicated';

export type FriendCategory = 'Best Friends' | 'Couples/Partners' | 'Family' | 'Colleagues' | 'Groups';

export type GameCategory =
  | 'Deep Conversations'
  | 'Would You Rather'
  | 'Guess Me (Blind Prediction)'
  | 'Most Likely To'
  | 'Truth Challenges'
  | 'Friendship Trivia'
  | 'Memory Lane'
  | 'This or That'
  | 'Red Flag or Green Flag'
  | 'Future Us'
  | 'AI Custom Deck';

export interface UserProfile {
  id: string;
  name: string;
  username: string;
  email?: string;
  avatar: string;
  bio: string;
  relationshipStatus: RelationshipStatus;
  traits: string[];
  level: number;
  xp: number;
  totalXpForNextLevel: number;
  globalStreaks: number;
  totalGamesPlayed: number;
  friendCode: string;
  isPro: boolean;
  privacy: {
    showStats: boolean;
    showActivityFeed: boolean;
    showOnlineStatus: boolean;
  };
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt?: string;
  category: 'Streaks' | 'Vulnerability' | 'Trivia' | 'Social' | 'AI';
}

export interface Friend {
  id: string;
  name: string;
  username: string;
  avatar: string;
  status: 'online' | 'offline' | 'in_game';
  relationshipCategory: FriendCategory;
  streakCount: number;
  lastActive: string;
  compatibilityScore: number;
  topCategory: string;
  gamesPlayedTogether: number;
  bio: string;
  traits: string[];
  isBestFriend?: boolean;
}

export interface FollowUpQuestion {
  id: string;
  text: string;
  type?: 'open' | 'choice';
  options?: string[];
  discussionTip?: string;
}

export interface QuestionCard {
  id: string;
  deckId: string;
  text: string;
  category: GameCategory;
  vulnerabilityLevel?: 1 | 2 | 3;
  type: 'choice' | 'open' | 'prediction' | 'flag' | 'swipe' | 'memory' | 'vote';
  options?: string[];
  globalCommunityStats?: { [optionIndex: number]: number }; // percentage
  discussionTip?: string;
  followUpQuestion?: FollowUpQuestion;
}

export interface GameDeck {
  id: string;
  title: string;
  description: string;
  category: GameCategory;
  icon: string;
  gradient: string;
  questionCount: number;
  level?: 1 | 2 | 3;
  badgeTag?: string;
  isAiGenerated?: boolean;
  questions: QuestionCard[];
}

export interface GameAnswer {
  questionId: string;
  userId: string;
  userName: string;
  answerText: string;
  selectedOptionIndex?: number;
  flagType?: 'red' | 'green';
  isFollowUp?: boolean;
  timestamp: string;
}

export interface GameDiscussionNote {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  text: string;
  voiceNoteUrl?: string;
  timestamp: string;
}

export type QuestionFormatPreference = 'mix' | 'yes_no' | 'open_explain';

export interface GameInvite {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  deckId: string;
  deckTitle: string;
  category: GameCategory;
  participantIds: string[];
  playEnvironment?: 'in_person' | 'remote';
  questionFormatPreference?: QuestionFormatPreference;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface GameSession {
  id: string;
  deckId: string;
  deckTitle: string;
  category: GameCategory;
  participants: { id: string; name: string; avatar: string }[];
  mode: 'live' | 'async';
  playEnvironment?: 'in_person' | 'remote';
  questionFormatPreference?: QuestionFormatPreference;
  isGameNight?: boolean;
  currentQuestionIndex: number;
  currentStep: 'answering' | 'followup' | 'revealed_discussion';
  hasAskedFollowUp?: boolean;
  answers: GameAnswer[];
  followUpAnswers?: GameAnswer[];
  discussionNotes?: GameDiscussionNote[];
  readyParticipants?: string[];
  isCompleted: boolean;
  matchScore?: number;
  topDisagreement?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  text?: string;
  imageUrl?: string;
  voiceUrl?: string;
  reaction?: string;
  timestamp: string;
  gameCard?: {
    sessionId: string;
    deckTitle: string;
    category: GameCategory;
    status: 'pending' | 'in_progress' | 'completed';
    matchScore?: number;
    summaryText?: string;
  };
}

export interface SharedMemory {
  id: string;
  friendId: string;
  friendName: string;
  title: string;
  date: string;
  imageUrl?: string;
  story: string;
  category: string;
  likes: number;
}

export interface ActivityPost {
  id: string;
  authorName: string;
  authorUsername: string;
  authorAvatar: string;
  type: 'streak' | 'badge' | 'game_result' | 'memory' | 'user_thought';
  content: string;
  badgeTitle?: string;
  badgeIcon?: string;
  streakCount?: number;
  gameScore?: number;
  friendTagged?: string;
  likesCount: number;
  isLiked?: boolean;
  timeAgo: string;
}

export interface AlignmentMatrixItem {
  dimension: string;
  matchPercentage: number;
  insight: string;
}

export interface AICompatibilityReport {
  userAName: string;
  userBName: string;
  overallCompatibilityScore: number;
  breakdown: {
    friendship: number;
    teamwork: number;
    romance: number;
  };
  communicationStyles: {
    userAStyle: string;
    userBStyle: string;
    synergySummary: string;
  };
  alignmentMatrix: AlignmentMatrixItem[];
  conversationStarters: string[];
  bondingTip: string;
}
