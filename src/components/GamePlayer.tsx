import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import confetti from 'canvas-confetti';
import { getFormattedQuestionText } from '../utils/questionFormatter';
import {
  X,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  Send,
  Flag,
  Trophy,
  Lock,
  MessageSquare,
  Mic,
  Users,
  Search,
  Check,
  Clock,
  Bot,
  HelpCircle,
} from 'lucide-react';

export const GamePlayer: React.FC = () => {
  const {
    activeGameSession,
    submitGameAnswer,
    triggerFollowUp,
    submitFollowUpAnswer,
    addDiscussionNote,
    markReadyForNextQuestion,
    nextGameQuestion,
    closeGameSession,
    decks,
    userProfile,
  } = useApp();

  const [openText, setOpenText] = useState('');
  const [followUpText, setFollowUpText] = useState('');
  const [discussionInput, setDiscussionInput] = useState('');
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [showInAppChatInPerson, setShowInAppChatInPerson] = useState(false);

  const [currentEnv, setCurrentEnv] = useState<'in_person' | 'remote'>(
    activeGameSession?.playEnvironment || (activeGameSession?.isGameNight ? 'in_person' : 'remote')
  );

  useEffect(() => {
    if (activeGameSession?.playEnvironment) {
      setCurrentEnv(activeGameSession.playEnvironment);
    }
  }, [activeGameSession?.id, activeGameSession?.playEnvironment]);

  useEffect(() => {
    // Reset local inputs when question index or step changes
    if (activeGameSession) {
      setOpenText('');
      setFollowUpText('');
      setDiscussionInput('');
    }
  }, [activeGameSession?.currentQuestionIndex, activeGameSession?.currentStep]);

  // Handle Confetti on game completion
  useEffect(() => {
    if (activeGameSession?.isCompleted) {
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  }, [activeGameSession?.isCompleted]);

  if (!activeGameSession) return null;

  const currentDeck = decks.find((d) => d.id === activeGameSession.deckId);
  const currentQuestion = currentDeck?.questions[activeGameSession.currentQuestionIndex];
  const displayedQuestionText = getFormattedQuestionText(currentQuestion, activeGameSession.questionFormatPreference);
  const followUpQuestion = currentQuestion?.followUpQuestion;

  const userMainAnswer = activeGameSession.answers.find((a) => a.userId === userProfile.id);
  const userFollowUpAnswer = (activeGameSession.followUpAnswers || []).find((a) => a.userId === userProfile.id);

  const isUserLockedIn = !!userMainAnswer;
  const isUserFollowUpLockedIn = !!userFollowUpAnswer;

  const handleOpenSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!openText.trim()) return;
    submitGameAnswer(openText);
    setOpenText('');
  };

  const handleOptionSelect = (index: number) => {
    const optText = currentQuestion?.options?.[index] || `Option ${index + 1}`;
    submitGameAnswer(optText, index);
  };

  const handleFlagSelect = (flag: 'red' | 'green') => {
    submitGameAnswer(flag === 'green' ? 'Green Flag' : 'Red Flag', undefined, flag);
  };

  const handleFollowUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!followUpText.trim()) return;
    submitFollowUpAnswer(followUpText);
    setFollowUpText('');
  };

  const handleDiscussionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!discussionInput.trim()) return;
    addDiscussionNote(discussionInput);
    setDiscussionInput('');
  };

  const handleSendQuickReaction = (reactionText: string) => {
    addDiscussionNote(reactionText);
  };

  const handleSimulateAudioNote = () => {
    setIsRecordingAudio(true);
    setTimeout(() => {
      setIsRecordingAudio(false);
      addDiscussionNote('🎙️ [Voice Note 0:12] "Honestly, I had no idea you felt that way!"', 'https://example.com/voice.mp3');
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-2xl flex flex-col justify-between p-4 sm:p-6 overflow-y-auto">
      {/* Game Header */}
      <div className="max-w-xl mx-auto w-full flex items-center justify-between pb-4 border-b border-slate-800/80">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/10 text-pink-300 border border-pink-500/20">
              {activeGameSession.category}
            </span>

            <button
              onClick={() => setCurrentEnv((prev) => (prev === 'in_person' ? 'remote' : 'in_person'))}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 transition-all ${
                currentEnv === 'in_person'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-pink-500/20 text-pink-300 border-pink-500/40 hover:bg-pink-500/30'
              }`}
              title="Click to toggle between In-Person Game Night and Remote App Chat modes"
            >
              {currentEnv === 'in_person' ? '🗣️ In-Person Game Night' : '📱 Remote App Play'}
            </button>

            {activeGameSession.isGameNight && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20 flex items-center gap-1">
                <Users className="w-3 h-3" /> Party Night (3+ Players)
              </span>
            )}
          </div>
          <h2 className="text-base font-bold text-slate-100 mt-1">{activeGameSession.deckTitle}</h2>
        </div>

        <button
          onClick={closeGameSession}
          className="p-2 rounded-full bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Game Area */}
      <div className="max-w-xl mx-auto w-full my-auto py-6 space-y-5">
        {!activeGameSession.isCompleted ? (
          <>
            {/* Progress & Step Banner */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs text-slate-400 font-semibold">
                <span>
                  Question {activeGameSession.currentQuestionIndex + 1} of{' '}
                  {currentDeck?.questions.length || 10}
                </span>
                {activeGameSession.currentStep === 'followup' ? (
                  <span className="text-fuchsia-400 font-bold animate-pulse">
                    🔍 Dig Deeper Follow-Up Phase
                  </span>
                ) : activeGameSession.currentStep === 'revealed_discussion' ? (
                  <span className="text-emerald-400 font-bold">
                    💬 Active Discussion Phase
                  </span>
                ) : (
                  <span className="text-pink-400">
                    Level {currentQuestion?.vulnerabilityLevel || 1} Vulnerability
                  </span>
                )}
              </div>

              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 via-rose-500 to-fuchsia-500 transition-all duration-300"
                  style={{
                    width: `${
                      ((activeGameSession.currentQuestionIndex + 1) /
                        (currentDeck?.questions.length || 10)) *
                      100
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* Participant Lock-In Status Bar */}
            <div className="bg-slate-900/90 border border-slate-800/80 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-pink-400" /> Player Lock-In Status
                </span>
                <span className="text-[10px] text-slate-500 font-medium">
                  Answers hidden until ALL players lock in
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {activeGameSession.participants.map((p) => {
                  const isAnsLocked = activeGameSession.answers.some((a) => a.userId === p.id);
                  return (
                    <div
                      key={p.id}
                      className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 text-xs font-semibold transition-all ${
                        isAnsLocked
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      <img
                        src={p.avatar}
                        alt={p.name}
                        className="w-5 h-5 rounded-full object-cover border border-slate-700"
                      />
                      <span>{p.id === userProfile.id ? 'You' : p.name}</span>
                      {isAnsLocked ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* STEP 1: ANSWERING QUESTION STEP */}
            {activeGameSession.currentStep === 'answering' && (
              <div className="space-y-4">
                {/* Question Box */}
                <div className="bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {currentQuestion?.type === 'memory'
                        ? '🎓 Memory & Story Prompt'
                        : currentQuestion?.type === 'open'
                        ? '🗣️ Open Explanation'
                        : currentQuestion?.type === 'flag'
                        ? '🚩 Red or Green Flag'
                        : currentQuestion?.type === 'swipe'
                        ? '👍/👎 Stance Check'
                        : '💬 Multiple Choice'}
                    </span>

                    {activeGameSession.questionFormatPreference && (
                      <span className="text-[10px] font-bold text-pink-300 bg-pink-500/10 px-2 py-0.5 rounded-md border border-pink-500/20">
                        {activeGameSession.questionFormatPreference === 'open_explain'
                          ? 'Focus: Open & Story'
                          : activeGameSession.questionFormatPreference === 'yes_no'
                          ? 'Focus: Yes / No Stances'
                          : 'Focus: Balanced Mix'}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg sm:text-xl font-black text-slate-100 leading-snug">
                    "{displayedQuestionText}"
                  </h3>

                  {currentQuestion?.discussionTip && (
                    <p className="text-xs text-pink-300 bg-pink-500/10 border border-pink-500/20 rounded-2xl p-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-pink-400 flex-shrink-0" />
                      <span>
                        <strong>Coaching Tip:</strong> {currentQuestion.discussionTip}
                      </span>
                    </p>
                  )}
                </div>

                {/* Input Controls */}
                {!isUserLockedIn ? (
                  <div className="space-y-4">
                    {/* FORMAT OVERRIDE OR QUESTION TYPE CHECK */}
                    {activeGameSession.questionFormatPreference === 'yes_no' ||
                    (activeGameSession.questionFormatPreference !== 'open_explain' &&
                      (currentQuestion?.type === 'swipe' ||
                        (currentQuestion?.options?.length === 2 &&
                          currentQuestion?.options?.[0].toLowerCase() === 'yes' &&
                          currentQuestion?.options?.[1].toLowerCase() === 'no'))) ? (
                      /* CASE: Yes / No Stance Check */
                      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-pink-400 uppercase tracking-wider flex items-center gap-1.5">
                            👍/👎 Reflective Yes / No Stance
                          </span>
                          <span className="text-[10px] text-slate-500">Quick Lock-In</span>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => submitGameAnswer(openText.trim() ? `Yes: ${openText.trim()}` : 'Yes')}
                            className="p-4 bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/40 hover:border-emerald-400 rounded-2xl font-black text-emerald-300 text-sm transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95 group"
                          >
                            <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center font-black text-xs">✓</span>
                            <span>YES</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => submitGameAnswer(openText.trim() ? `No: ${openText.trim()}` : 'No')}
                            className="p-4 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-500/40 hover:border-rose-400 rounded-2xl font-black text-rose-300 text-sm transition-all flex items-center justify-center gap-2 shadow-lg active:scale-95 group"
                          >
                            <span className="w-6 h-6 rounded-full bg-rose-500 text-slate-950 flex items-center justify-center font-black text-xs">✕</span>
                            <span>NO</span>
                          </button>
                        </div>

                        <div className="space-y-2 pt-1 border-t border-slate-800/80">
                          <span className="text-[11px] font-semibold text-slate-400 block">
                            Want to elaborate or share a quick story with your Yes / No stance? (Optional)
                          </span>
                          <textarea
                            value={openText}
                            onChange={(e) => setOpenText(e.target.value)}
                            placeholder="Add brief details or story context to your stance..."
                            rows={2}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500 resize-none leading-relaxed"
                          />
                        </div>
                      </div>
                    ) : currentQuestion?.type === 'flag' ? (
                      /* CASE 2: Red Flag / Green Flag Scenario */
                      <div className="space-y-3 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
                        <span className="text-xs font-bold text-slate-300 block text-center">
                          Select Your Stance: Red Flag or Green Flag?
                        </span>

                        <div className="grid grid-cols-2 gap-4">
                          <button
                            type="button"
                            onClick={() => handleFlagSelect('red')}
                            className="p-5 bg-red-950/40 hover:bg-red-900/60 border border-red-500/40 hover:border-red-400 rounded-2xl font-bold text-red-300 text-sm transition-all flex flex-col items-center gap-2 active:scale-95 shadow-md"
                          >
                            <Flag className="w-6 h-6 text-red-400" />
                            <span>Red Flag 🚩</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleFlagSelect('green')}
                            className="p-5 bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/40 hover:border-emerald-400 rounded-2xl font-bold text-emerald-300 text-sm transition-all flex flex-col items-center gap-2 active:scale-95 shadow-md"
                          >
                            <Flag className="w-6 h-6 text-emerald-400" />
                            <span>Green Flag 🟢</span>
                          </button>
                        </div>
                      </div>
                    ) : (currentQuestion?.type === 'choice' || currentQuestion?.type === 'prediction' || currentQuestion?.type === 'vote') && currentQuestion.options ? (
                      /* CASE 3: Multiple Choice / Prediction / Vote Options */
                      <div className="space-y-3 bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
                        <span className="text-xs font-bold text-slate-300 block mb-1">
                          Select the Option That Fits Best:
                        </span>
                        {currentQuestion.options.map((opt, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => handleOptionSelect(idx)}
                            className="w-full p-4 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-pink-500/50 rounded-2xl text-left text-xs font-semibold text-slate-100 transition-all flex items-center justify-between group shadow-md"
                          >
                            <span>{opt}</span>
                            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-pink-400" />
                          </button>
                        ))}
                      </div>
                    ) : (
                      /* CASE 4: Open Story & Memory Prompts */
                      <form onSubmit={handleOpenSubmit} className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                            <MessageSquare className="w-4 h-4 text-pink-400" /> Explain or Share Your Story
                          </span>
                          <span className="text-[10px] text-slate-500">Unfiltered Answer</span>
                        </div>

                        {/* Inspiration Chips for Quick Memory / Thoughts */}
                        <div className="flex flex-wrap gap-1.5">
                          {['🎓 Student Days', '🌟 Unforgettable Moment', '💖 Shared Triumph', '😂 Laughed Till We Cried'].map((chip) => (
                            <button
                              key={chip}
                              type="button"
                              onClick={() => setOpenText((prev) => (prev ? `${prev} [${chip}]` : `${chip}: `))}
                              className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-slate-300 rounded-xl transition-all"
                            >
                              + {chip}
                            </button>
                          ))}
                        </div>

                        <div className="relative">
                          <textarea
                            value={openText}
                            onChange={(e) => setOpenText(e.target.value)}
                            placeholder={
                              currentQuestion?.type === 'memory'
                                ? "Describe this memory in detail—where were you, who was there, and why it stays with you..."
                                : "Type your full thoughts and story here (answers locked until both reveal)..."
                            }
                            rows={4}
                            className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500 resize-none leading-relaxed"
                          />

                          <button
                            type="button"
                            onClick={handleSimulateAudioNote}
                            disabled={isRecordingAudio}
                            className="absolute bottom-3 right-3 p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl border border-slate-700 transition-all flex items-center gap-1 text-[10px] font-bold"
                            title="Record spoken story memory"
                          >
                            <Mic className={`w-3.5 h-3.5 ${isRecordingAudio ? 'text-rose-400 animate-pulse' : 'text-pink-400'}`} />
                            <span>{isRecordingAudio ? 'Recording...' : 'Voice Story'}</span>
                          </button>
                        </div>

                        <button
                          type="submit"
                          disabled={!openText.trim()}
                          className="w-full py-3.5 bg-gradient-to-r from-pink-500 via-purple-500 to-rose-500 text-slate-950 font-black text-xs rounded-2xl hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.99]"
                        >
                          <Lock className="w-4 h-4" /> Lock In My Story & Answer
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  /* User Waiting Box with Participant Lock Status & Blurred Previews */
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl relative overflow-hidden">
                    <div className="text-center space-y-2">
                      <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
                        <Lock className="w-6 h-6" />
                      </div>
                      <h4 className="text-sm font-black text-slate-100">Your Answer is Sealed! 🔒</h4>
                      <p className="text-xs text-slate-400">
                        Participant lock status tracking active. Answers will unblur and reveal once all friends lock in.
                      </p>
                    </div>

                    {/* Participant Lock Status Matrix */}
                    <div className="space-y-2.5 pt-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        Participant Lock Status
                      </span>
                      <div className="grid grid-cols-1 gap-2">
                        {activeGameSession.participants.map((participant) => {
                          const hasLocked = activeGameSession.answers.some((a) => a.userId === participant.id);
                          return (
                            <div
                              key={participant.id}
                              className="bg-slate-950 border border-slate-800 rounded-2xl p-3 flex items-center justify-between"
                            >
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={participant.avatar}
                                  alt={participant.name}
                                  className="w-7 h-7 rounded-full object-cover border border-slate-700"
                                />
                                <span className="text-xs font-bold text-slate-200">
                                  {participant.name} {participant.id === userProfile.id ? '(You)' : ''}
                                </span>
                              </div>

                              {hasLocked ? (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 flex items-center gap-1">
                                  <Check className="w-3 h-3" /> Locked In
                                </span>
                              ) : (
                                <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1 animate-pulse">
                                  <Clock className="w-3 h-3" /> Answering...
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Blurred Answer Card Preview */}
                    <div className="space-y-2 pt-2 border-t border-slate-800/80">
                      <span className="text-[11px] font-bold text-slate-400 block">
                        Locked Responses (Unblurs automatically on reveal)
                      </span>
                      <div className="relative rounded-2xl border border-slate-800/80 bg-slate-950 p-4 overflow-hidden">
                        <div className="filter blur-md opacity-30 select-none space-y-2">
                          <p className="text-xs font-bold text-slate-300">"I strongly felt that five years ago..."</p>
                          <p className="text-xs text-slate-400">"My core story involves a memorable trip and shared reflection..."</p>
                        </div>
                        <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm flex flex-col items-center justify-center p-3 text-center">
                          <Lock className="w-5 h-5 text-pink-400 mb-1 animate-bounce" />
                          <span className="text-xs font-bold text-slate-200">Answers Hidden Until All Locked In</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => submitGameAnswer(userMainAnswer?.answerText || 'Ready')}
                      className="w-full py-3 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-slate-950 font-black text-xs rounded-2xl hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                      <span>⚡ Fast-Forward Reveal (Simulate All Players Lock-In)</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STEP 2: FOLLOW-UP QUESTION STEP */}
            {activeGameSession.currentStep === 'followup' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-fuchsia-950/60 via-purple-900/40 to-slate-900 border border-fuchsia-500/40 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl relative overflow-hidden">
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 inline-flex items-center gap-1">
                      <HelpCircle className="w-3.5 h-3.5 text-fuchsia-400" /> DIG DEEPER: FOLLOW-UP QUESTION (1/1)
                    </span>
                  </div>

                  <h3 className="text-lg sm:text-xl font-black text-slate-100 leading-snug">
                    "{followUpQuestion?.text || `What specific past experience or value led to your previous answer?`}"
                  </h3>

                  {followUpQuestion?.discussionTip && (
                    <p className="text-xs text-fuchsia-200 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-2xl p-3">
                      💡 {followUpQuestion.discussionTip}
                    </p>
                  )}
                </div>

                {!isUserFollowUpLockedIn ? (
                  <form onSubmit={handleFollowUpSubmit} className="space-y-3">
                    <textarea
                      value={followUpText}
                      onChange={(e) => setFollowUpText(e.target.value)}
                      placeholder="Answer the follow-up prompt to unpack your story..."
                      rows={3}
                      className="w-full bg-slate-900 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-fuchsia-500 resize-none"
                    />
                    <button
                      type="submit"
                      disabled={!followUpText.trim()}
                      className="w-full py-3.5 bg-gradient-to-r from-fuchsia-500 via-purple-500 to-indigo-500 text-slate-950 font-bold text-xs rounded-2xl hover:opacity-90 transition-all shadow-lg flex items-center justify-center gap-1.5 disabled:opacity-40"
                    >
                      <Lock className="w-4 h-4" /> Lock In Follow-Up Answer
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 text-center space-y-3">
                    <p className="text-xs text-emerald-400 font-bold">Follow-Up Answer Sealed!</p>
                    <button
                      onClick={() => submitFollowUpAnswer(userFollowUpAnswer?.answerText || 'Ready')}
                      className="w-full py-2.5 bg-fuchsia-500/20 text-fuchsia-300 font-bold text-xs rounded-2xl border border-fuchsia-500/30"
                    >
                      Reveal Follow-Up Comparison
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3: REVEAL & DISCUSSION PHASE */}
            {activeGameSession.currentStep === 'revealed_discussion' && (
              <div className="space-y-4">
                {/* Main Question Reminder */}
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Question Card
                  </span>
                  <p className="text-xs font-bold text-slate-200">
                    "{currentQuestion?.text}"
                  </p>
                </div>

                {/* Side-by-Side Revealed Answers */}
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> All Answers Unlocked & Revealed!
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {activeGameSession.participants.length} Players Matched
                    </span>
                  </div>

                  <div className="space-y-3">
                    {activeGameSession.participants.map((participant) => {
                      const mainAns = activeGameSession.answers.find((a) => a.userId === participant.id);
                      const followUpAns = (activeGameSession.followUpAnswers || []).find((a) => a.userId === participant.id);

                      return (
                        <div
                          key={participant.id}
                          className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2 relative overflow-hidden"
                        >
                          <div className="flex items-center gap-2">
                            <img
                              src={participant.avatar}
                              alt={participant.name}
                              className="w-6 h-6 rounded-full object-cover border border-slate-700"
                            />
                            <span className="text-xs font-bold text-pink-400">
                              {participant.name} {participant.id === userProfile.id ? '(You)' : ''}
                            </span>
                          </div>

                          <p className="text-sm font-semibold text-slate-100 pl-8 border-l-2 border-pink-500">
                            "{mainAns?.answerText || 'No answer submitted'}"
                          </p>

                          {followUpAns && (
                            <div className="mt-2 pl-8 pt-2 border-t border-slate-900 space-y-1">
                              <span className="text-[10px] font-bold text-fuchsia-400 flex items-center gap-1">
                                <HelpCircle className="w-3 h-3" /> Dig Deeper Follow-Up:
                              </span>
                              <p className="text-xs text-slate-300 italic">
                                "{followUpAns.answerText}"
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* AI Discussion Catalyst Box */}
                  <div className="bg-gradient-to-r from-fuchsia-950/40 via-purple-950/30 to-indigo-950/40 border border-fuchsia-500/30 rounded-2xl p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <Bot className="w-4 h-4 text-fuchsia-400" />
                      <span className="text-xs font-bold text-fuchsia-300">
                        AI Discussion Catalyst
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      💡 <strong>Conversation Spark:</strong> Compare how your perspectives align or differ above. Ask each other: <em>"What past memory or core value led you to answer this way?"</em>
                    </p>
                  </div>
                </div>

                {/* Interactive Discussion Chat or Face-to-Face Mode */}
                {currentEnv === 'in_person' ? (
                  <div className="bg-gradient-to-r from-emerald-950/60 via-slate-900 to-teal-950/60 border border-emerald-500/40 rounded-3xl p-5 space-y-3 shadow-xl">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-emerald-300 flex items-center gap-1.5 uppercase tracking-wide">
                        🗣️ Face-to-Face Game Night Mode
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowInAppChatInPerson((prev) => !prev)}
                        className="text-[11px] font-bold text-pink-400 hover:underline"
                      >
                        {showInAppChatInPerson ? 'Hide In-App Chat' : 'Optional: In-App Chat'}
                      </button>
                    </div>

                    <p className="text-xs text-slate-200 leading-relaxed">
                      You are playing together in person! Talk and discuss your answers out loud in the room. No in-app typing required. Tap below when ready for the next question!
                    </p>

                    {showInAppChatInPerson && (
                      <div className="pt-3 border-t border-slate-800 space-y-3">
                        {/* Discussion Notes Feed */}
                        {activeGameSession.discussionNotes && activeGameSession.discussionNotes.length > 0 && (
                          <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                            {activeGameSession.discussionNotes.map((note) => (
                              <div key={note.id} className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5 text-xs space-y-1">
                                <div className="flex justify-between items-center">
                                  <span className="font-bold text-pink-300 text-[11px]">{note.userName}</span>
                                  <span className="text-[10px] text-slate-500">{note.timestamp}</span>
                                </div>
                                <p className="text-slate-200">{note.text}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <form onSubmit={handleDiscussionSubmit} className="flex gap-2">
                          <input
                            type="text"
                            value={discussionInput}
                            onChange={(e) => setDiscussionInput(e.target.value)}
                            placeholder="Optional: leave a note in app..."
                            className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500"
                          />
                          <button
                            type="submit"
                            disabled={!discussionInput.trim()}
                            className="px-3.5 py-2 bg-pink-500 text-slate-950 font-bold text-xs rounded-2xl hover:opacity-90 transition-all disabled:opacity-40"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                ) : (
                  /* Remote Mode: Full Interactive In-App Discussion Chat & Voice Notes */
                  <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-3.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                        <MessageSquare className="w-4 h-4 text-pink-400" /> Remote Mode: Discuss & React In-App
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentEnv('in_person')}
                        className="text-[10px] font-bold text-emerald-400 hover:underline"
                      >
                        🗣️ Switch to In-Person Mode
                      </button>
                    </div>

                    {/* Quick Reaction Chips */}
                    <div className="flex flex-wrap gap-1.5">
                      {['Mind Blown 🤯', 'Total Match 💖', 'Tell Me More ☕', 'Haha No Way! 😂'].map((chip) => (
                        <button
                          key={chip}
                          onClick={() => handleSendQuickReaction(chip)}
                          className="px-2.5 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-slate-300 rounded-xl transition-all"
                        >
                          {chip}
                        </button>
                      ))}
                    </div>

                    {/* Discussion Notes Feed */}
                    {activeGameSession.discussionNotes && activeGameSession.discussionNotes.length > 0 && (
                      <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {activeGameSession.discussionNotes.map((note) => (
                          <div key={note.id} className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5 text-xs space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-pink-300 text-[11px]">{note.userName}</span>
                              <span className="text-[10px] text-slate-500">{note.timestamp}</span>
                            </div>
                            <p className="text-slate-200">{note.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Discussion Input & Audio Note Button */}
                    <form onSubmit={handleDiscussionSubmit} className="flex gap-2">
                      <input
                        type="text"
                        value={discussionInput}
                        onChange={(e) => setDiscussionInput(e.target.value)}
                        placeholder="Type a reaction or thought..."
                        className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500"
                      />
                      <button
                        type="button"
                        onClick={handleSimulateAudioNote}
                        disabled={isRecordingAudio}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl border border-slate-700 transition-all flex items-center justify-center"
                        title="Record quick voice note"
                      >
                        <Mic className={`w-4 h-4 ${isRecordingAudio ? 'text-rose-400 animate-pulse' : ''}`} />
                      </button>
                      <button
                        type="submit"
                        disabled={!discussionInput.trim()}
                        className="px-3.5 py-2 bg-pink-500 text-slate-950 font-bold text-xs rounded-2xl hover:opacity-90 transition-all disabled:opacity-40"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  </div>
                )}

                {/* Bottom Action Controls */}
                <div className="space-y-2 pt-1">
                  {/* Dig Deeper Follow-Up Button (if follow-up question exists and hasn't been asked) */}
                  {followUpQuestion && !activeGameSession.hasAskedFollowUp && (
                    <button
                      onClick={triggerFollowUp}
                      className="w-full py-3 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-indigo-600 hover:opacity-90 text-white font-bold text-xs rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 border border-fuchsia-400/30"
                    >
                      <HelpCircle className="w-4 h-4 text-fuchsia-200" />
                      <span>🔍 Dig Deeper: Ask Follow-Up Question (1/1)</span>
                    </button>
                  )}

                  {/* Ready / Next Question Button */}
                  <button
                    onClick={() => markReadyForNextQuestion(userProfile.id)}
                    className="w-full py-3.5 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-xs rounded-2xl hover:opacity-90 transition-all shadow-xl flex items-center justify-center gap-1.5"
                  >
                    <span>✅ Ready for Next Question</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Game Completed Screen */
          <div className="text-center space-y-6 bg-slate-900/90 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-500 p-0.5 mx-auto shadow-2xl shadow-pink-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
                <Trophy className="w-10 h-10 text-amber-400" />
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-black text-slate-100">Session Complete! 🎉</h2>
              <p className="text-xs text-slate-400 mt-1">
                You and your friends explored deep topics with 100% authentic lock-in answers!
              </p>
            </div>

            <div className="bg-pink-500/10 border border-pink-500/30 rounded-2xl p-4 inline-block">
              <p className="text-xs text-pink-300 font-semibold">Group Alignment Score</p>
              <p className="text-3xl font-black text-pink-400">{activeGameSession.matchScore}%</p>
            </div>

            <button
              onClick={closeGameSession}
              className="w-full py-3.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-2xl border border-slate-700 transition-all shadow-md"
            >
              Back to Play Hub
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
