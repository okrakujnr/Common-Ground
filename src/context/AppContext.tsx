import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UserProfile,
  Friend,
  GameDeck,
  ChatMessage,
  ActivityPost,
  SharedMemory,
  Badge,
  GameSession,
  GameAnswer,
  GameDiscussionNote,
  GameInvite,
  FriendCategory,
  QuestionFormatPreference,
} from '../types';
import {
  initialUserProfile,
  initialBadges,
  initialFriends,
  initialDecks,
  initialChatMessages,
  initialSharedMemories,
  initialActivityPosts,
  initialGameInvites,
} from '../data/mockData';
import {
  saveGameSessionToFirestore,
  saveUserProfileToFirestore,
  saveFriendCategoryToFirestore,
  subscribeToGameSession,
} from '../services/firestoreService';

interface AppContextType {
  isAuthenticated: boolean;
  userEmail: string;
  createAccount: (email: string, password: string, displayName?: string) => void;
  loginAccount: (email: string, password: string) => void;
  logoutAccount: () => void;
  userProfile: UserProfile;
  setUserProfile: React.Dispatch<React.SetStateAction<UserProfile>>;
  friends: Friend[];
  setFriends: React.Dispatch<React.SetStateAction<Friend[]>>;
  decks: GameDeck[];
  setDecks: React.Dispatch<React.SetStateAction<GameDeck[]>>;
  chatMessages: { [friendId: string]: ChatMessage[] };
  activityPosts: ActivityPost[];
  sharedMemories: SharedMemory[];
  badges: Badge[];
  themeMode: 'dark' | 'light';
  toggleTheme: () => void;
  gameInvites: GameInvite[];
  sendGameInvites: (deck: GameDeck, selectedFriendIds: string[], playEnvironment?: 'in_person' | 'remote', questionFormatPreference?: QuestionFormatPreference) => void;
  acceptGameInvite: (inviteId: string) => void;
  rejectGameInvite: (inviteId: string) => void;
  activeGameSession: GameSession | null;
  startGameSession: (deck: GameDeck, participantIds: string[], mode?: 'live' | 'async', isGameNight?: boolean, playEnvironment?: 'in_person' | 'remote', questionFormatPreference?: QuestionFormatPreference) => void;
  submitGameAnswer: (answerText: string, selectedOptionIndex?: number, flagType?: 'red' | 'green') => void;
  triggerFollowUp: () => void;
  submitFollowUpAnswer: (answerText: string, selectedOptionIndex?: number) => void;
  addDiscussionNote: (text: string, voiceUrl?: string) => void;
  markReadyForNextQuestion: (participantId?: string) => void;
  nextGameQuestion: () => void;
  finishGameSession: () => void;
  closeGameSession: () => void;
  sendChatMessage: (friendId: string, text?: string, imageUrl?: string, voiceUrl?: string, gameCard?: ChatMessage['gameCard']) => void;
  addFriend: (newFriend: Partial<Friend>) => void;
  updateFriendCategory: (friendId: string, category: FriendCategory) => void;
  addSharedMemory: (memory: Omit<SharedMemory, 'id' | 'likes'>) => void;
  addActivityPost: (content: string, type?: ActivityPost['type']) => void;
  likeActivityPost: (postId: string) => void;
  selectedFriendForDetail: Friend | null;
  setSelectedFriendForDetail: (friend: Friend | null) => void;
  selectedFriendForChat: Friend | null;
  setSelectedFriendForChat: (friend: Friend | null) => void;
  isProModalOpen: boolean;
  setIsProModalOpen: (open: boolean) => void;
  activeTab: 'feed' | 'friends' | 'play' | 'ai' | 'profile';
  setActiveTab: (tab: 'feed' | 'friends' | 'play' | 'ai' | 'profile') => void;
  addXp: (amount: number) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme state
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('cg_theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  useEffect(() => {
    localStorage.setItem('cg_theme', themeMode);
    if (themeMode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [themeMode]);

  const toggleTheme = () => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem('cg_auth');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return Boolean(parsed.isAuthenticated);
      } catch {
        return false;
      }
    }
    return false; // Requires initial account creation or login
  });

  const [userEmail, setUserEmail] = useState<string>(() => {
    const saved = localStorage.getItem('cg_auth');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.email || '';
      } catch {
        return '';
      }
    }
    return '';
  });

  const createAccount = (email: string, _password: string, displayName?: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const usernameFromEmail = cleanEmail.split('@')[0] || 'user';
    const name = displayName?.trim() || usernameFromEmail.charAt(0).toUpperCase() + usernameFromEmail.slice(1);
    const friendCode = 'CG-' + Math.floor(1000 + Math.random() * 9000);

    const freshProfile: UserProfile = {
      id: 'user_' + Math.random().toString(36).substring(2, 9),
      name: name,
      username: usernameFromEmail,
      email: cleanEmail,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      bio: 'New member at CommonGround! Ready to build deeper connections ✨',
      relationshipStatus: 'Single',
      traits: ['New Member', 'Conversations', 'Games'],
      level: 1,
      xp: 0,
      totalXpForNextLevel: 1000,
      globalStreaks: 1,
      totalGamesPlayed: 0,
      friendCode: friendCode,
      isPro: false,
      privacy: {
        showStats: true,
        showActivityFeed: true,
        showOnlineStatus: true,
      },
    };

    const authData = { isAuthenticated: true, email: cleanEmail };
    localStorage.setItem('cg_auth', JSON.stringify(authData));

    setIsAuthenticated(true);
    setUserEmail(cleanEmail);
    setUserProfile(freshProfile);
  };

  const loginAccount = (email: string, _password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const authData = { isAuthenticated: true, email: cleanEmail };
    localStorage.setItem('cg_auth', JSON.stringify(authData));

    setIsAuthenticated(true);
    setUserEmail(cleanEmail);

    setUserProfile((prev) => ({
      ...prev,
      email: cleanEmail,
    }));
  };

  const logoutAccount = () => {
    localStorage.removeItem('cg_auth');
    localStorage.removeItem('cg_user');
    setIsAuthenticated(false);
    setUserEmail('');
  };

  // State initialization with localStorage fallback
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('cg_user');
    return saved ? JSON.parse(saved) : initialUserProfile;
  });

  const [friends, setFriends] = useState<Friend[]>(() => {
    const saved = localStorage.getItem('cg_friends');
    return saved ? JSON.parse(saved) : initialFriends;
  });

  const [decks, setDecks] = useState<GameDeck[]>(() => {
    const saved = localStorage.getItem('cg_decks');
    return saved ? JSON.parse(saved) : initialDecks;
  });

  const [chatMessages, setChatMessages] = useState<{ [friendId: string]: ChatMessage[] }>(() => {
    const saved = localStorage.getItem('cg_chat_messages');
    return saved ? JSON.parse(saved) : initialChatMessages;
  });

  const [sharedMemories, setSharedMemories] = useState<SharedMemory[]>(() => {
    const saved = localStorage.getItem('cg_memories');
    return saved ? JSON.parse(saved) : initialSharedMemories;
  });

  const [activityPosts, setActivityPosts] = useState<ActivityPost[]>(() => {
    const saved = localStorage.getItem('cg_posts');
    return saved ? JSON.parse(saved) : initialActivityPosts;
  });

  const [badges] = useState<Badge[]>(initialBadges);

  // Game Invites state
  const [gameInvites, setGameInvites] = useState<GameInvite[]>(() => {
    const saved = localStorage.getItem('cg_game_invites');
    return saved ? JSON.parse(saved) : initialGameInvites;
  });

  useEffect(() => {
    localStorage.setItem('cg_game_invites', JSON.stringify(gameInvites));
  }, [gameInvites]);

  // Active view states
  const [activeTab, setActiveTab] = useState<'feed' | 'friends' | 'play' | 'ai' | 'profile'>('feed');
  const [selectedFriendForDetail, setSelectedFriendForDetail] = useState<Friend | null>(null);
  const [selectedFriendForChat, setSelectedFriendForChat] = useState<Friend | null>(null);
  const [isProModalOpen, setIsProModalOpen] = useState<boolean>(false);

  // Active Game Session
  const [activeGameSession, setActiveGameSession] = useState<GameSession | null>(null);

  // Auto save to localStorage and sync to Firestore
  useEffect(() => {
    localStorage.setItem('cg_user', JSON.stringify(userProfile));
    if (userProfile && userProfile.id) {
      saveUserProfileToFirestore(userProfile);
    }
  }, [userProfile]);

  // Sync activeGameSession state to Firestore for cross-session/page refresh persistence
  useEffect(() => {
    if (activeGameSession && activeGameSession.id) {
      saveGameSessionToFirestore(activeGameSession);
    }
  }, [activeGameSession]);

  // Listen to real-time updates for activeGameSession from Firestore
  useEffect(() => {
    if (!activeGameSession || !activeGameSession.id) return;

    const unsubscribe = subscribeToGameSession(activeGameSession.id, (incoming) => {
      setActiveGameSession((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          ...incoming,
        };
      });
    });

    return () => unsubscribe();
  }, [activeGameSession?.id]);

  // Check URL query parameters for deep-link invite on boot
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const inviteUsername = params.get('invite') || params.get('addFriend');
      const inviteCode = params.get('code');

      if (inviteUsername || inviteCode) {
        const usernameToAdd = inviteUsername || `user_${inviteCode}`;
        // Check if already friends
        const exists = friends.some((f) => f.username.toLowerCase() === usernameToAdd.toLowerCase());
        if (!exists) {
          addFriend({
            name: usernameToAdd.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
            username: usernameToAdd.toLowerCase(),
            relationshipCategory: 'Best Friends',
            bio: 'Connected via deep-link invite 🔗',
          });
          // Switch to friends tab
          setActiveTab('friends');
        }
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cg_friends', JSON.stringify(friends));
  }, [friends]);

  useEffect(() => {
    localStorage.setItem('cg_decks', JSON.stringify(decks));
  }, [decks]);

  useEffect(() => {
    localStorage.setItem('cg_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem('cg_memories', JSON.stringify(sharedMemories));
  }, [sharedMemories]);

  useEffect(() => {
    localStorage.setItem('cg_posts', JSON.stringify(activityPosts));
  }, [activityPosts]);

  const addXp = (amount: number) => {
    setUserProfile((prev) => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      let nextLevelXp = prev.totalXpForNextLevel;

      while (newXp >= nextLevelXp) {
        newLevel += 1;
        newXp -= nextLevelXp;
        nextLevelXp = Math.floor(nextLevelXp * 1.2);
      }

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        totalXpForNextLevel: nextLevelXp,
      };
    });
  };

  const startGameSession = (
    deck: GameDeck,
    participantIds: string[],
    mode: 'live' | 'async' = 'live',
    isGameNight?: boolean,
    playEnvironment: 'in_person' | 'remote' = 'remote',
    questionFormatPreference: QuestionFormatPreference = 'mix'
  ) => {
    const participantObjects = participantIds.map((id) => {
      if (id === userProfile.id) {
        return { id: userProfile.id, name: userProfile.name, avatar: userProfile.avatar };
      }
      const fr = friends.find((f) => f.id === id);
      return {
        id,
        name: fr?.name || 'Friend',
        avatar: fr?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      };
    });

    // Ensure self is in participants
    if (!participantObjects.some((p) => p.id === userProfile.id)) {
      participantObjects.unshift({ id: userProfile.id, name: userProfile.name, avatar: userProfile.avatar });
    }

    const session: GameSession = {
      id: `sess_${Date.now()}`,
      deckId: deck.id,
      deckTitle: deck.title,
      category: deck.category,
      participants: participantObjects,
      mode,
      playEnvironment,
      questionFormatPreference,
      isGameNight: isGameNight || participantObjects.length > 2,
      currentQuestionIndex: 0,
      currentStep: 'answering',
      hasAskedFollowUp: false,
      answers: [],
      followUpAnswers: [],
      discussionNotes: [],
      readyParticipants: [],
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };

    setActiveGameSession(session);
  };

  const submitGameAnswer = (answerText: string, selectedOptionIndex?: number, flagType?: 'red' | 'green') => {
    if (!activeGameSession) return;

    const currentDeck = decks.find((d) => d.id === activeGameSession.deckId);
    if (!currentDeck || !currentDeck.questions[activeGameSession.currentQuestionIndex]) return;

    const question = currentDeck.questions[activeGameSession.currentQuestionIndex];

    const myAnswer: GameAnswer = {
      questionId: question.id,
      userId: userProfile.id,
      userName: userProfile.name,
      answerText,
      selectedOptionIndex,
      flagType,
      timestamp: new Date().toISOString(),
    };

    // Filter out previous answer by user if re-locking
    const existingOtherAnswers = activeGameSession.answers.filter((a) => a.userId !== userProfile.id);
    let updatedAnswers = [...existingOtherAnswers, myAnswer];

    // For other participants, generate simulated lock-in answers if not present yet
    const otherParticipants = activeGameSession.participants.filter((p) => p.id !== userProfile.id);

    otherParticipants.forEach((p, idx) => {
      const alreadyAnswered = updatedAnswers.some((a) => a.userId === p.id);
      if (!alreadyAnswered) {
        let partnerOptionIdx = selectedOptionIndex !== undefined
          ? (selectedOptionIndex + idx + 1) % (question.options?.length || 2)
          : undefined;

        let partnerAnswerText = 'I think it depends heavily on the timing and shared values.';
        if (question.type === 'choice' || question.type === 'prediction' || question.type === 'vote') {
          partnerAnswerText = question.options?.[partnerOptionIdx || 0] || 'Option A';
        } else if (question.type === 'flag') {
          partnerAnswerText = flagType === 'green' ? 'Green Flag' : 'Red Flag';
        } else if (question.type === 'open' || question.type === 'memory') {
          const sampleThoughts = [
            'For me, it was when we stayed up till 3 AM discussing life goals on the balcony.',
            'Being genuinely present without looking at phones during busy weeks.',
            'Sharing an unscripted laugh over something that went completely wrong.',
            'Knowing that we have each other\'s back no matter what happens.'
          ];
          partnerAnswerText = sampleThoughts[idx % sampleThoughts.length];
        }

        updatedAnswers.push({
          questionId: question.id,
          userId: p.id,
          userName: p.name,
          answerText: partnerAnswerText,
          selectedOptionIndex: partnerOptionIdx,
          flagType,
          timestamp: new Date().toISOString(),
        });
      }
    });

    // Check if ALL participants locked in
    const allLockedIn = activeGameSession.participants.every((p) =>
      updatedAnswers.some((a) => a.userId === p.id)
    );

    setActiveGameSession((prev) =>
      prev
        ? {
            ...prev,
            answers: updatedAnswers,
            currentStep: allLockedIn ? 'revealed_discussion' : 'answering',
          }
        : null
    );

    addXp(25);
  };

  const triggerFollowUp = () => {
    if (!activeGameSession) return;
    setActiveGameSession((prev) =>
      prev
        ? {
            ...prev,
            currentStep: 'followup',
            hasAskedFollowUp: true,
          }
        : null
    );
  };

  const submitFollowUpAnswer = (answerText: string, selectedOptionIndex?: number) => {
    if (!activeGameSession) return;

    const currentDeck = decks.find((d) => d.id === activeGameSession.deckId);
    if (!currentDeck || !currentDeck.questions[activeGameSession.currentQuestionIndex]) return;

    const question = currentDeck.questions[activeGameSession.currentQuestionIndex];
    const followUp = question.followUpQuestion;

    const myFollowUp: GameAnswer = {
      questionId: followUp?.id || `fu_${question.id}`,
      userId: userProfile.id,
      userName: userProfile.name,
      answerText,
      selectedOptionIndex,
      isFollowUp: true,
      timestamp: new Date().toISOString(),
    };

    let updatedFollowUpAnswers = [...(activeGameSession.followUpAnswers || []), myFollowUp];

    // Other participants simulated follow-up answers
    const otherParticipants = activeGameSession.participants.filter((p) => p.id !== userProfile.id);
    otherParticipants.forEach((p, idx) => {
      const alreadyAnswered = updatedFollowUpAnswers.some((a) => a.userId === p.id);
      if (!alreadyAnswered) {
        const sampleFollowUps = [
          'It really made me reflect on what I value most in friendships.',
          'I realized how past experiences shape my knee-jerk reaction here.',
          'Honestly, seeing how we differ on this opens up a great conversation!'
        ];
        updatedFollowUpAnswers.push({
          questionId: followUp?.id || `fu_${question.id}`,
          userId: p.id,
          userName: p.name,
          answerText: sampleFollowUps[idx % sampleFollowUps.length],
          isFollowUp: true,
          timestamp: new Date().toISOString(),
        });
      }
    });

    setActiveGameSession((prev) =>
      prev
        ? {
            ...prev,
            followUpAnswers: updatedFollowUpAnswers,
            currentStep: 'revealed_discussion',
          }
        : null
    );

    addXp(20);
  };

  const addDiscussionNote = (text: string, voiceUrl?: string) => {
    if (!activeGameSession) return;

    const newNote: GameDiscussionNote = {
      id: `note_${Date.now()}`,
      userId: userProfile.id,
      userName: userProfile.name,
      userAvatar: userProfile.avatar,
      text,
      voiceNoteUrl: voiceUrl,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setActiveGameSession((prev) =>
      prev
        ? {
            ...prev,
            discussionNotes: [...(prev.discussionNotes || []), newNote],
          }
        : null
    );
  };

  const markReadyForNextQuestion = (participantId?: string) => {
    if (!activeGameSession) return;
    const pId = participantId || userProfile.id;

    const currentReady = activeGameSession.readyParticipants || [];
    const updatedReady = currentReady.includes(pId) ? currentReady : [...currentReady, pId];

    // Advance directly if caller triggers or all participants marked ready
    setActiveGameSession((prev) =>
      prev
        ? {
            ...prev,
            readyParticipants: updatedReady,
          }
        : null
    );

    nextGameQuestion();
  };

  const nextGameQuestion = () => {
    if (!activeGameSession) return;
    const currentDeck = decks.find((d) => d.id === activeGameSession.deckId);
    if (!currentDeck) return;

    if (activeGameSession.currentQuestionIndex + 1 < currentDeck.questions.length) {
      setActiveGameSession((prev) =>
        prev
          ? {
              ...prev,
              currentQuestionIndex: prev.currentQuestionIndex + 1,
              currentStep: 'answering',
              hasAskedFollowUp: false,
              answers: [],
              followUpAnswers: [],
              discussionNotes: [],
              readyParticipants: [],
            }
          : null
      );
    } else {
      finishGameSession();
    }
  };

  const finishGameSession = () => {
    if (!activeGameSession) return;

    const matchScore = Math.floor(Math.random() * 18) + 82; // 82 - 99% match
    const completedSession: GameSession = {
      ...activeGameSession,
      isCompleted: true,
      matchScore,
      topDisagreement: 'Weekend morning wakeup schedule vs late night activities',
    };

    setActiveGameSession(completedSession);

    // Update global games played & XP
    setUserProfile((prev) => ({
      ...prev,
      totalGamesPlayed: prev.totalGamesPlayed + 1,
      globalStreaks: prev.globalStreaks + 1,
    }));
    addXp(150);

    // If played with a friend, post automated result card to their chat!
    const partner = activeGameSession.participants.find((p) => p.id !== userProfile.id);
    if (partner) {
      sendChatMessage(partner.id, undefined, undefined, undefined, {
        sessionId: completedSession.id,
        deckTitle: completedSession.deckTitle,
        category: completedSession.category,
        status: 'completed',
        matchScore,
        summaryText: `Game Complete! Match Score: ${matchScore}%. Top alignment in ${completedSession.category}!`,
      });

      // Also update friend streak count
      setFriends((prev) =>
        prev.map((f) =>
          f.id === partner.id
            ? {
                ...f,
                streakCount: f.streakCount + 1,
                gamesPlayedTogether: f.gamesPlayedTogether + 1,
                lastActive: 'Just now',
              }
            : f
        )
      );

      // Create milestone activity post
      addActivityPost(
        `Completed a session of "${completedSession.deckTitle}" with @${partner.name}! Matched with ${matchScore}% alignment 🎉`,
        'game_result'
      );
    }
  };

  const closeGameSession = () => {
    setActiveGameSession(null);
  };

  const sendGameInvites = (
    deck: GameDeck,
    selectedFriendIds: string[],
    playEnvironment: 'in_person' | 'remote' = 'remote',
    questionFormatPreference: QuestionFormatPreference = 'mix'
  ) => {
    const allParticipantIds = Array.from(new Set([userProfile.id, ...selectedFriendIds]));
    const newInvite: GameInvite = {
      id: `inv_${Date.now()}`,
      senderId: userProfile.id,
      senderName: userProfile.name,
      senderAvatar: userProfile.avatar,
      deckId: deck.id,
      deckTitle: deck.title,
      category: deck.category,
      participantIds: allParticipantIds,
      playEnvironment,
      questionFormatPreference,
      status: 'pending',
      createdAt: 'Just now',
    };

    setGameInvites((prev) => [newInvite, ...prev]);

    // Send in-chat card invite to each friend
    selectedFriendIds.forEach((friendId) => {
      const styleLabel = questionFormatPreference === 'open_explain'
        ? '🗣️ Open & Story Explanations'
        : questionFormatPreference === 'yes_no'
        ? '👍/👎 Yes/No Stances'
        : '🔀 Balanced Mix';

      sendChatMessage(
        friendId,
        `🎮 Sent you an invitation to play "${deck.title}" (${styleLabel} • ${playEnvironment === 'in_person' ? '🗣️ Face-to-Face' : '📱 Remote App'})! Tap to accept and join.`,
        undefined,
        undefined,
        {
          sessionId: newInvite.id,
          deckTitle: deck.title,
          category: deck.category,
          status: 'pending',
        }
      );
    });

    addActivityPost(`Sent game invitations for "${deck.title}" to ${selectedFriendIds.length} friend${selectedFriendIds.length > 1 ? 's' : ''}! 🎮`, 'game_result');
    addXp(30);
  };

  const acceptGameInvite = (inviteId: string) => {
    const invite = gameInvites.find((i) => i.id === inviteId);
    if (!invite) return;

    setGameInvites((prev) =>
      prev.map((i) => (i.id === inviteId ? { ...i, status: 'accepted' } : i))
    );

    const deck = decks.find((d) => d.id === invite.deckId) || decks[0];
    if (deck) {
      startGameSession(
        deck,
        invite.participantIds,
        'live',
        invite.participantIds.length > 2,
        invite.playEnvironment || 'remote',
        invite.questionFormatPreference || 'mix'
      );
    }
  };

  const rejectGameInvite = (inviteId: string) => {
    setGameInvites((prev) =>
      prev.map((i) => (i.id === inviteId ? { ...i, status: 'rejected' } : i))
    );
  };

  const sendChatMessage = (
    friendId: string,
    text?: string,
    imageUrl?: string,
    voiceUrl?: string,
    gameCard?: ChatMessage['gameCard']
  ) => {
    const newMsg: ChatMessage = {
      id: `m_${Date.now()}`,
      senderId: userProfile.id,
      senderName: userProfile.name,
      senderAvatar: userProfile.avatar,
      text,
      imageUrl,
      voiceUrl,
      gameCard,
      timestamp: 'Just now',
    };

    setChatMessages((prev) => {
      const existing = prev[friendId] || [];
      return {
        ...prev,
        [friendId]: [...existing, newMsg],
      };
    });
  };

  const addFriend = (newFriendData: Partial<Friend>) => {
    const friend: Friend = {
      id: `f_${Date.now()}`,
      name: newFriendData.name || 'New Friend',
      username: newFriendData.username || 'new_friend',
      avatar: newFriendData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      status: 'online',
      relationshipCategory: (newFriendData.relationshipCategory as FriendCategory) || 'Best Friends',
      streakCount: 1,
      lastActive: 'Just now',
      compatibilityScore: 88,
      topCategory: 'Icebreakers',
      gamesPlayedTogether: 0,
      bio: newFriendData.bio || 'Excited to connect on Common Ground!',
      traits: newFriendData.traits || ['Travel', 'Music'],
    };

    setFriends((prev) => [...prev, friend]);
    addXp(50);
  };

  const updateFriendCategory = (friendId: string, category: FriendCategory) => {
    setFriends((prev) =>
      prev.map((f) => (f.id === friendId ? { ...f, relationshipCategory: category } : f))
    );
    if (selectedFriendForDetail && selectedFriendForDetail.id === friendId) {
      setSelectedFriendForDetail((prev) => (prev ? { ...prev, relationshipCategory: category } : null));
    }
    if (userProfile && userProfile.id) {
      saveFriendCategoryToFirestore(userProfile.id, friendId, category);
    }
  };

  const addSharedMemory = (memoryData: Omit<SharedMemory, 'id' | 'likes'>) => {
    const memory: SharedMemory = {
      ...memoryData,
      id: `mem_${Date.now()}`,
      likes: 1,
    };

    setSharedMemories((prev) => [memory, ...prev]);
    addXp(75);
    addActivityPost(`Added a new shared memory with ${memoryData.friendName}: "${memoryData.title}" 📸`, 'memory');
  };

  const addActivityPost = (content: string, type: ActivityPost['type'] = 'user_thought') => {
    const post: ActivityPost = {
      id: `p_${Date.now()}`,
      authorName: userProfile.name,
      authorUsername: userProfile.username,
      authorAvatar: userProfile.avatar,
      type,
      content,
      likesCount: 1,
      isLiked: true,
      timeAgo: 'Just now',
    };

    setActivityPosts((prev) => [post, ...prev]);
    addXp(20);
  };

  const likeActivityPost = (postId: string) => {
    setActivityPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const isLiked = !p.isLiked;
          return {
            ...p,
            isLiked,
            likesCount: isLiked ? p.likesCount + 1 : p.likesCount - 1,
          };
        }
        return p;
      })
    );
  };

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        userEmail,
        createAccount,
        loginAccount,
        logoutAccount,
        userProfile,
        setUserProfile,
        friends,
        setFriends,
        decks,
        setDecks,
        chatMessages,
        activityPosts,
        sharedMemories,
        badges,
        themeMode,
        toggleTheme,
        gameInvites,
        sendGameInvites,
        acceptGameInvite,
        rejectGameInvite,
        activeGameSession,
        startGameSession,
        submitGameAnswer,
        nextGameQuestion,
        finishGameSession,
        closeGameSession,
        sendChatMessage,
        addFriend,
        updateFriendCategory,
        addSharedMemory,
        addActivityPost,
        likeActivityPost,
        selectedFriendForDetail,
        setSelectedFriendForDetail,
        selectedFriendForChat,
        setSelectedFriendForChat,
        isProModalOpen,
        setIsProModalOpen,
        activeTab,
        setActiveTab,
        addXp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
