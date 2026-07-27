import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Flame,
  Sparkles,
  Heart,
  MessageCircle,
  Share2,
  Gamepad2,
  Send,
  Plus,
  Trophy,
  Zap,
} from 'lucide-react';

export const HomeFeed: React.FC = () => {
  const {
    userProfile,
    friends,
    activityPosts,
    addActivityPost,
    likeActivityPost,
    setActiveTab,
    decks,
    startGameSession,
  } = useApp();

  const [newPostText, setNewPostText] = useState('');
  const [dailyAnswerText, setDailyAnswerText] = useState('');
  const [isDailyAnswered, setIsDailyAnswered] = useState(false);

  const [replyPostId, setReplyPostId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);

  const handlePostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;
    addActivityPost(newPostText, 'user_thought');
    setNewPostText('');
  };

  const handleReplySubmit = (postId: string) => {
    if (!replyText.trim()) return;
    addActivityPost(`Replying to feed post: "${replyText}" 💬`, 'user_thought');
    setReplyText('');
    setReplyPostId(null);
  };

  const handleSharePost = (post: typeof activityPosts[0]) => {
    const textToCopy = `Check out this connection update on Common Ground: "${post.content}"`;
    navigator.clipboard.writeText(textToCopy);
    setCopiedPostId(post.id);
    setTimeout(() => setCopiedPostId(null), 2000);
  };

  const handleDailySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dailyAnswerText.trim()) return;
    setIsDailyAnswered(true);
    addActivityPost(`Answered today's Daily Question: "${dailyAnswerText}" 💭✨`, 'user_thought');
  };

  const topFriend = friends.find((f) => f.isBestFriend || f.streakCount > 20) || friends[0];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-24">
      {/* Daily Relationship Question Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-pink-900/40 via-purple-900/30 to-slate-900 border border-pink-500/30 p-6 shadow-xl shadow-pink-500/5">
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2 mb-3">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30 flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" /> Question of the Day
          </span>
          <span className="text-xs text-slate-400">July 25, 2026</span>
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-slate-100 mb-2 leading-snug">
          "What is one unspoken habit of your best friend that you secretly adore?"
        </h2>
        <p className="text-xs text-slate-400 mb-4">
          Answer to log today's response, boost your global streak, and see what your network answered.
        </p>

        {!isDailyAnswered ? (
          <form onSubmit={handleDailySubmit} className="flex gap-2">
            <input
              type="text"
              value={dailyAnswerText}
              onChange={(e) => setDailyAnswerText(e.target.value)}
              placeholder="Type your answer here..."
              className="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-2xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500/80"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 hover:opacity-90 text-slate-950 font-bold text-sm rounded-2xl shadow-md transition-all flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" /> Share
            </button>
          </form>
        ) : (
          <div className="bg-pink-500/10 border border-pink-500/30 rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-pink-300 font-semibold mb-0.5">Your Response Saved!</p>
              <p className="text-sm text-slate-200 font-medium">"{dailyAnswerText}"</p>
            </div>
            <div className="flex items-center gap-1 px-3 py-1 bg-amber-500/20 border border-amber-500/40 rounded-full text-amber-300 font-bold text-xs">
              <Flame className="w-4 h-4 text-amber-400" /> +1 Streak
            </div>
          </div>
        )}
      </div>

      {/* Streak & Quick Play Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Streak Feature Card */}
        <div className="bg-slate-900/70 border border-slate-800/80 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 p-0.5 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Flame className="w-6 h-6 text-amber-400 fill-amber-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-black text-slate-100">{userProfile.globalStreaks}</span>
                <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">Days</span>
              </div>
              <p className="text-xs text-slate-400">Global Bond Streak</p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('play')}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700/80 text-xs text-slate-200 font-semibold rounded-2xl border border-slate-700 transition-colors"
          >
            Keep Streak
          </button>
        </div>

        {/* Quick Game Match Card */}
        <div className="bg-slate-900/70 border border-slate-800/80 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 to-purple-600 p-0.5 flex items-center justify-center shadow-lg shadow-pink-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Gamepad2 className="w-6 h-6 text-pink-400" />
              </div>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-100 leading-tight">Quick Match</p>
              <p className="text-xs text-slate-400">Play with {topFriend?.name}</p>
            </div>
          </div>
          <button
            onClick={() => {
              if (decks[0]) {
                startGameSession(decks[0], [userProfile.id, topFriend.id]);
              }
            }}
            className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 hover:opacity-90 text-slate-950 text-xs font-bold rounded-2xl transition-all shadow-md flex items-center gap-1"
          >
            <Zap className="w-3.5 h-3.5 fill-slate-950" /> Play
          </button>
        </div>
      </div>

      {/* Post Creator Box */}
      <div className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-4 shadow-lg">
        <form onSubmit={handlePostSubmit} className="space-y-3">
          <div className="flex gap-3">
            <img
              src={userProfile.avatar}
              alt={userProfile.name}
              className="w-10 h-10 rounded-full object-cover border border-pink-500/30"
            />
            <textarea
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
              placeholder="Share a milestone, thought, or reflection with your network..."
              rows={2}
              className="flex-1 bg-slate-950/60 border border-slate-800 rounded-2xl p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500/60 resize-none"
            />
          </div>
          <div className="flex justify-between items-center pt-1 border-t border-slate-800/60">
            <span className="text-[11px] text-slate-500 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" /> Visible to friends
            </span>
            <button
              type="submit"
              disabled={!newPostText.trim()}
              className="px-4 py-1.5 bg-pink-500 hover:bg-pink-600 disabled:opacity-40 text-slate-950 font-bold text-xs rounded-xl transition-all"
            >
              Post
            </button>
          </div>
        </form>
      </div>

      {/* Social Activity Feed Timeline */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Zap className="w-4 h-4 text-pink-400" /> Seasonal Social Feed
          </h3>
          <span className="text-xs text-slate-500">Live Updates</span>
        </div>

        {activityPosts.map((post) => (
          <div
            key={post.id}
            className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-5 space-y-3.5 shadow-md hover:border-slate-700/80 transition-colors"
          >
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={post.authorAvatar}
                  alt={post.authorName}
                  className="w-10 h-10 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-100 leading-none mb-1">
                    {post.authorName}
                  </h4>
                  <p className="text-xs text-slate-400">@{post.authorUsername} • {post.timeAgo}</p>
                </div>
              </div>

              {/* Event Badge Indicator */}
              {post.type === 'streak' && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                  <Flame className="w-3.5 h-3.5 fill-amber-400" /> {post.streakCount}d Streak
                </span>
              )}
              {post.type === 'badge' && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-pink-500/10 text-pink-300 border border-pink-500/30 flex items-center gap-1">
                  <Trophy className="w-3.5 h-3.5 text-pink-400" /> Badge Unlocked
                </span>
              )}
              {post.type === 'game_result' && (
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-purple-500/10 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                  <Gamepad2 className="w-3.5 h-3.5 text-purple-400" /> {post.gameScore}% Match
                </span>
              )}
            </div>

            {/* Post Content */}
            <p className="text-sm text-slate-200 leading-relaxed">{post.content}</p>

            {/* Actions Footer */}
            <div className="space-y-2 pt-2 border-t border-slate-800/60 text-xs text-slate-400">
              <div className="flex items-center justify-between">
                <button
                  onClick={() => likeActivityPost(post.id)}
                  className={`flex items-center gap-1.5 hover:text-pink-400 transition-colors ${
                    post.isLiked ? 'text-pink-400 font-bold' : ''
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.isLiked ? 'fill-pink-400 text-pink-400' : ''}`} />
                  <span>{post.likesCount}</span>
                </button>

                <button
                  onClick={() => setReplyPostId(replyPostId === post.id ? null : post.id)}
                  className={`flex items-center gap-1.5 hover:text-slate-200 transition-colors ${
                    replyPostId === post.id ? 'text-pink-400 font-bold' : ''
                  }`}
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Reply</span>
                </button>

                <button
                  onClick={() => handleSharePost(post)}
                  className="flex items-center gap-1.5 hover:text-slate-200 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{copiedPostId === post.id ? 'Copied!' : 'Share'}</span>
                </button>
              </div>

              {/* Inline Reply Drawer */}
              {replyPostId === post.id && (
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write a reply..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500"
                    autoFocus
                  />
                  <button
                    onClick={() => handleReplySubmit(post.id)}
                    className="px-3 py-1.5 bg-pink-500 text-slate-950 font-bold text-xs rounded-xl hover:opacity-90"
                  >
                    Send
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
