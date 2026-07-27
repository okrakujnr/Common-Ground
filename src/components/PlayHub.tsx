import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { fetchCustomAIDeck } from '../services/aiService';
import { GameDeck, QuestionFormatPreference } from '../types';
import {
  Gamepad2,
  Wand2,
  Sparkles,
  Users,
  Search,
  Play,
  X,
  Loader2,
  Bot,
  UserPlus,
  CheckCircle2,
  XCircle,
  Send,
  Bell,
  Check,
} from 'lucide-react';

export const PlayHub: React.FC = () => {
  const {
    decks,
    setDecks,
    friends,
    startGameSession,
    userProfile,
    gameInvites,
    sendGameInvites,
    acceptGameInvite,
    rejectGameInvite,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedFriendId, setSelectedFriendId] = useState<string>(friends[0]?.id || '');
  const [selectedPlayEnv, setSelectedPlayEnv] = useState<'in_person' | 'remote'>('in_person');
  const [selectedQuestionFormat, setSelectedQuestionFormat] = useState<QuestionFormatPreference>('mix');
  
  // AI Modal State
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [customTopicInput, setCustomTopicInput] = useState('');
  const [isGeneratingAiDeck, setIsGeneratingAiDeck] = useState(false);

  // Invite Modal State
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [selectedDeckForInvite, setSelectedDeckForInvite] = useState<GameDeck | null>(null);
  const [selectedFriendIdsForInvite, setSelectedFriendIdsForInvite] = useState<string[]>([]);
  const [friendSearchQuery, setFriendSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const categories = [
    'All',
    'Deep Conversations',
    'Would You Rather',
    'Guess Me (Blind Prediction)',
    'Most Likely To',
    'Truth Challenges',
    'This or That',
    'Red Flag or Green Flag',
    'Future Us',
    'AI Custom Deck',
  ];

  const filteredDecks = decks.filter(
    (d) => selectedCategory === 'All' || d.category === selectedCategory
  );

  const pendingInvites = gameInvites.filter((i) => i.status === 'pending');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleLaunchQuickGame = (deck: GameDeck) => {
    const friendToPlayWith = selectedFriendId || friends[0]?.id;
    if (!friendToPlayWith) return;
    startGameSession(deck, [userProfile.id, friendToPlayWith], 'live', false, selectedPlayEnv, selectedQuestionFormat);
  };

  const handleOpenInviteModal = (deck?: GameDeck) => {
    setSelectedDeckForInvite(deck || decks[0]);
    setSelectedFriendIdsForInvite(friends.slice(0, 2).map((f) => f.id)); // Pre-select top 2 friends
    setIsInviteModalOpen(true);
  };

  const handleToggleFriendInvite = (friendId: string) => {
    setSelectedFriendIdsForInvite((prev) =>
      prev.includes(friendId) ? prev.filter((id) => id !== friendId) : [...prev, friendId]
    );
  };

  const handleSendInvitesSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeckForInvite || selectedFriendIdsForInvite.length === 0) return;

    sendGameInvites(selectedDeckForInvite, selectedFriendIdsForInvite, selectedPlayEnv, selectedQuestionFormat);
    setIsInviteModalOpen(false);
    showToast(`🚀 Game invites sent for ${selectedPlayEnv === 'in_person' ? 'In-Person Game Night' : 'Remote Play'}!`);
  };

  const handleGenerateAiDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTopicInput.trim()) return;

    setIsGeneratingAiDeck(true);
    try {
      const friendObj = friends.find((f) => f.id === selectedFriendId);
      const newDeck = await fetchCustomAIDeck(
        customTopicInput,
        'Deep Conversations',
        friendObj ? `With ${friendObj.name} (${friendObj.relationshipCategory})` : 'Friends'
      );

      setDecks((prev) => [newDeck, ...prev]);
      setIsAiModalOpen(false);
      setCustomTopicInput('');

      // Auto-start game with new deck
      if (friendObj) {
        startGameSession(newDeck, [userProfile.id, friendObj.id], 'live', false, selectedPlayEnv, selectedQuestionFormat);
      }
    } catch (err) {
      console.error('Failed to generate deck:', err);
    } finally {
      setIsGeneratingAiDeck(false);
    }
  };

  const filteredFriendsList = friends.filter(
    (f) =>
      f.name.toLowerCase().includes(friendSearchQuery.toLowerCase()) ||
      f.username.toLowerCase().includes(friendSearchQuery.toLowerCase())
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-28">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-500 text-slate-950 px-4 py-2.5 rounded-full font-bold text-xs shadow-2xl flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 fill-slate-950" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Incoming Pending Game Invites Banner */}
      {pendingInvites.length > 0 && (
        <div className="bg-gradient-to-r from-pink-950/60 via-purple-950/40 to-slate-900 border border-pink-500/40 rounded-3xl p-5 space-y-3.5 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-pink-500/20 text-pink-400 border border-pink-500/30">
                <Bell className="w-4 h-4 animate-bounce" />
              </span>
              <div>
                <h3 className="text-sm font-black text-slate-100">
                  Game Invitations Received ({pendingInvites.length})
                </h3>
                <p className="text-[11px] text-slate-400">Accept to launch live interactive game session!</p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {pendingInvites.map((invite) => (
              <div
                key={invite.id}
                className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={invite.senderAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                    alt={invite.senderName}
                    className="w-10 h-10 rounded-full object-cover border border-slate-700"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">
                      {invite.senderName} invited you to play!
                    </h4>
                    <p className="text-[11px] text-pink-400 font-semibold">{invite.deckTitle}</p>
                    <span className="text-[10px] text-slate-500">{invite.category} • {invite.createdAt}</span>
                  </div>
                </div>

                {/* Accept & Reject Action Buttons */}
                <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-0 border-slate-900">
                  <button
                    onClick={() => {
                      acceptGameInvite(invite.id);
                      showToast(`Accepted game invite from ${invite.senderName}!`);
                    }}
                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs rounded-xl shadow-md hover:opacity-90 flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Accept & Join
                  </button>

                  <button
                    onClick={() => {
                      rejectGameInvite(invite.id);
                      showToast(`Declined invitation.`);
                    }}
                    className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-rose-400 font-bold text-xs rounded-xl border border-slate-800 transition-all flex items-center gap-1"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Banner & Invite Friends CTA */}
      <div className="flex items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 rounded-3xl p-4 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-500 p-0.5 flex items-center justify-center">
            <Gamepad2 className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <h2 className="text-sm font-black text-slate-100">Interactive Play Hub</h2>
            <p className="text-xs text-slate-400">Play live or send game invites to friends</p>
          </div>
        </div>

        <button
          onClick={() => handleOpenInviteModal()}
          className="px-4 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:opacity-90 text-slate-950 font-black text-xs rounded-2xl shadow-lg transition-all flex items-center gap-1.5"
        >
          <UserPlus className="w-4 h-4 fill-slate-950" /> Invite Friends
        </button>
      </div>

      {/* AI Custom Deck Generator Promo Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-fuchsia-900/60 via-purple-900/40 to-slate-900 border border-fuchsia-500/30 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-48 h-48 bg-fuchsia-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 inline-flex items-center gap-1.5">
            <Wand2 className="w-3.5 h-3.5 text-fuchsia-400" /> AI Deck Creator Engine
          </span>

          <h2 className="text-xl font-black text-slate-100">
            Generate a Bespoke 10-Question Deck for Any Topic
          </h2>

          <p className="text-xs text-slate-300 leading-relaxed max-w-lg">
            Input any shared theme (e.g. "Planning our Tokyo trip", "Moving in together", "College study group") and our AI will build a tailored interactive deck instantly.
          </p>

          <button
            onClick={() => setIsAiModalOpen(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-fuchsia-500 to-indigo-500 hover:opacity-90 text-slate-950 font-black text-xs rounded-2xl shadow-lg transition-all flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 fill-slate-950" /> Create Custom AI Deck
          </button>
        </div>
      </div>

      {/* Choose Quick Participant & Environment Controls */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3.5 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-pink-400" />
            <span className="text-xs font-bold text-slate-300">Quick Partner:</span>
          </div>

          <select
            value={selectedFriendId}
            onChange={(e) => setSelectedFriendId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-100 font-medium focus:outline-none focus:border-pink-500"
          >
            {friends.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.relationshipCategory})
              </option>
            ))}
          </select>
        </div>

        {/* Play Environment Toggle */}
        <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-slate-400">Play Setting:</span>
          <div className="grid grid-cols-2 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 max-w-xs">
            <button
              type="button"
              onClick={() => setSelectedPlayEnv('in_person')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                selectedPlayEnv === 'in_person'
                  ? 'bg-emerald-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              🗣️ In-Person
            </button>

            <button
              type="button"
              onClick={() => setSelectedPlayEnv('remote')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1 ${
                selectedPlayEnv === 'remote'
                  ? 'bg-pink-500 text-slate-950 shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              📱 Remote Play
            </button>
          </div>
        </div>

        {/* Question Format Preference Selector */}
        <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-300">Featured Question Style:</span>
            <span className="text-[10px] text-pink-400 font-semibold">Configurable per session</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => setSelectedQuestionFormat('mix')}
              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all flex flex-col items-center gap-0.5 ${
                selectedQuestionFormat === 'mix'
                  ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <span>🔀 Balanced Mix</span>
              <span className="text-[8px] text-slate-500 font-normal">All Question Types</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedQuestionFormat('open_explain')}
              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all flex flex-col items-center gap-0.5 ${
                selectedQuestionFormat === 'open_explain'
                  ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <span>🗣️ Open & Explain</span>
              <span className="text-[8px] text-slate-500 font-normal">Memories & Stories</span>
            </button>

            <button
              type="button"
              onClick={() => setSelectedQuestionFormat('yes_no')}
              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold transition-all flex flex-col items-center gap-0.5 ${
                selectedQuestionFormat === 'yes_no'
                  ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              <span>👍/👎 Yes / No</span>
              <span className="text-[8px] text-slate-500 font-normal">Quick Stances</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-pink-500 text-slate-950 font-bold shadow-md shadow-pink-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Game Decks Library Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filteredDecks.map((deck) => (
          <div
            key={deck.id}
            className="bg-slate-900/90 border border-slate-800/80 rounded-3xl p-5 flex flex-col justify-between space-y-4 hover:border-pink-500/40 transition-all group shadow-lg"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  {deck.category}
                </span>

                {deck.badgeTag && (
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/10 text-pink-300 border border-pink-500/30">
                    {deck.badgeTag}
                  </span>
                )}
              </div>

              <h3 className="text-base font-bold text-slate-100 group-hover:text-pink-400 transition-colors">
                {deck.title}
              </h3>

              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                {deck.description}
              </p>
            </div>

            <div className="space-y-2 pt-3 border-t border-slate-800/60">
              <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                <span>{deck.questionCount || deck.questions.length} Cards</span>
                <span className="text-pink-400 font-bold">Yes/No & Discussion Phase</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleLaunchQuickGame(deck)}
                  className="py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:opacity-90 text-slate-950 text-xs font-bold rounded-2xl transition-all shadow-md flex items-center justify-center gap-1"
                >
                  <Play className="w-3.5 h-3.5 fill-slate-950" /> Play Now
                </button>

                <button
                  onClick={() => handleOpenInviteModal(deck)}
                  className="py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-pink-300 text-xs font-bold rounded-2xl border border-slate-700 transition-all flex items-center justify-center gap-1"
                >
                  <UserPlus className="w-3.5 h-3.5" /> Invite Friends
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* INVITE FRIENDS MODAL */}
      {isInviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full space-y-5 relative shadow-2xl my-auto">
            <button
              onClick={() => setIsInviteModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-500 p-0.5 flex items-center justify-center">
                <UserPlus className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100">Send Game Invitations</h3>
                <p className="text-xs text-slate-400">Invite friends to play together with Yes/No answers & discussion</p>
              </div>
            </div>

            <form onSubmit={handleSendInvitesSubmit} className="space-y-4">
              {/* Select Deck Dropdown */}
              <div>
                <label className="text-xs font-bold text-slate-300 mb-1.5 block">
                  Select Game Deck
                </label>
                <select
                  value={selectedDeckForInvite?.id || decks[0]?.id}
                  onChange={(e) => {
                    const found = decks.find((d) => d.id === e.target.value);
                    if (found) setSelectedDeckForInvite(found);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-100 font-bold focus:outline-none focus:border-pink-500"
                >
                  {decks.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title} ({d.category})
                    </option>
                  ))}
                </select>
              </div>

              {/* Play Setting Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  Game Mode & Setting
                </label>
                <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setSelectedPlayEnv('in_person')}
                    className={`p-2.5 rounded-xl text-xs font-bold transition-all text-left flex flex-col gap-0.5 ${
                      selectedPlayEnv === 'in_person'
                        ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
                        : 'text-slate-400 border border-transparent hover:text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-1 font-black">🗣️ In-Person Game Night</span>
                    <span className="text-[10px] text-slate-400 font-normal">Talk face-to-face; no in-app chat required</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedPlayEnv('remote')}
                    className={`p-2.5 rounded-xl text-xs font-bold transition-all text-left flex flex-col gap-0.5 ${
                      selectedPlayEnv === 'remote'
                        ? 'bg-pink-500/20 border border-pink-500/50 text-pink-300'
                        : 'text-slate-400 border border-transparent hover:text-slate-200'
                    }`}
                  >
                    <span className="flex items-center gap-1 font-black">📱 Remote App Play</span>
                    <span className="text-[10px] text-slate-400 font-normal">Includes live in-app text chat & voice notes</span>
                  </button>
                </div>
              </div>

              {/* Question Format Preference Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">
                  Featured Question Format
                </label>
                <div className="grid grid-cols-3 gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setSelectedQuestionFormat('mix')}
                    className={`p-2 rounded-xl text-[11px] font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                      selectedQuestionFormat === 'mix'
                        ? 'bg-pink-500/20 border border-pink-500/50 text-pink-300'
                        : 'text-slate-400 border border-transparent hover:text-slate-200'
                    }`}
                  >
                    <span>🔀 Balanced Mix</span>
                    <span className="text-[9px] text-slate-500 font-normal">All Question Types</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedQuestionFormat('open_explain')}
                    className={`p-2 rounded-xl text-[11px] font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                      selectedQuestionFormat === 'open_explain'
                        ? 'bg-pink-500/20 border border-pink-500/50 text-pink-300'
                        : 'text-slate-400 border border-transparent hover:text-slate-200'
                    }`}
                  >
                    <span>🗣️ Open & Explain</span>
                    <span className="text-[9px] text-slate-500 font-normal">Stories & Memories</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedQuestionFormat('yes_no')}
                    className={`p-2 rounded-xl text-[11px] font-bold transition-all flex flex-col items-center justify-center gap-0.5 ${
                      selectedQuestionFormat === 'yes_no'
                        ? 'bg-pink-500/20 border border-pink-500/50 text-pink-300'
                        : 'text-slate-400 border border-transparent hover:text-slate-200'
                    }`}
                  >
                    <span>👍/👎 Yes / No</span>
                    <span className="text-[9px] text-slate-500 font-normal">Quick Stances</span>
                  </button>
                </div>
              </div>

              {/* Friends Multi-Select List with Search */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-300">
                    Select Friends to Invite ({selectedFriendIdsForInvite.length} selected)
                  </label>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedFriendIdsForInvite(friends.map((f) => f.id))}
                      className="text-[11px] font-bold text-pink-400 hover:underline"
                    >
                      Select All
                    </button>
                    <span className="text-slate-700">•</span>
                    <button
                      type="button"
                      onClick={() => setSelectedFriendIdsForInvite([])}
                      className="text-[11px] font-bold text-slate-400 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                {/* Friend Search Input */}
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={friendSearchQuery}
                    onChange={(e) => setFriendSearchQuery(e.target.value)}
                    placeholder="Search friends by name or username..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-9 pr-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  />
                </div>

                {/* Friends List Items */}
                <div className="max-h-52 overflow-y-auto space-y-2 pr-1">
                  {filteredFriendsList.map((friend) => {
                    const isSelected = selectedFriendIdsForInvite.includes(friend.id);
                    return (
                      <div
                        key={friend.id}
                        onClick={() => handleToggleFriendInvite(friend.id)}
                        className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-pink-500/10 border-pink-500/40 text-slate-100'
                            : 'bg-slate-950 border-slate-800/80 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={friend.avatar}
                            alt={friend.name}
                            className="w-8 h-8 rounded-full object-cover border border-slate-700"
                          />
                          <div>
                            <h4 className="text-xs font-bold text-slate-200">{friend.name}</h4>
                            <p className="text-[10px] text-slate-500">@{friend.username} • {friend.relationshipCategory}</p>
                          </div>
                        </div>

                        <div
                          className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                            isSelected
                              ? 'bg-pink-500 border-pink-500 text-slate-950'
                              : 'border-slate-700 bg-slate-900'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Submit Invites Button */}
              <button
                type="submit"
                disabled={selectedFriendIdsForInvite.length === 0}
                className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-xs rounded-2xl hover:opacity-90 transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-40"
              >
                <Send className="w-4 h-4 fill-slate-950" /> Send Invites ({selectedFriendIdsForInvite.length})
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI DECK CREATOR MODAL */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 relative shadow-2xl">
            <button
              onClick={() => setIsAiModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-fuchsia-500 to-indigo-500 p-0.5 flex items-center justify-center">
                <Bot className="w-5 h-5 text-slate-950" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-100">AI Deck Generator</h3>
                <p className="text-xs text-slate-400">Powered by Gemini AI Engine</p>
              </div>
            </div>

            <form onSubmit={handleGenerateAiDeck} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-300 mb-1.5 block">
                  Describe Your Topic or Theme
                </label>
                <textarea
                  value={customTopicInput}
                  onChange={(e) => setCustomTopicInput(e.target.value)}
                  placeholder="e.g., 'Preparing for our first trip to Japan together' or 'Moving into our new apartment'..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-fuchsia-500 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isGeneratingAiDeck || !customTopicInput.trim()}
                className="w-full py-3 bg-gradient-to-r from-fuchsia-500 via-purple-600 to-indigo-600 text-slate-950 font-bold text-xs rounded-2xl hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isGeneratingAiDeck ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Crafting 10 Custom AI Cards...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4" /> Generate & Start Game
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
