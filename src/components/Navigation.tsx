import React from 'react';
import { useApp } from '../context/AppContext';
import {
  Flame,
  Sparkles,
  Sun,
  Moon,
  Home,
  Users,
  Gamepad2,
  Brain,
  User,
  Crown,
} from 'lucide-react';

export const Navigation: React.FC = () => {
  const {
    userProfile,
    themeMode,
    toggleTheme,
    activeTab,
    setActiveTab,
    setIsProModalOpen,
  } = useApp();

  return (
    <>
      {/* Top Header Bar */}
      <header className="sticky top-0 z-30 bg-slate-900/80 dark:bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/80 px-4 py-3 transition-colors">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-500 p-0.5 shadow-lg shadow-pink-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-pink-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-lg text-slate-100 tracking-tight leading-none">
                  Common Ground
                </h1>
                {userProfile.isPro && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                    <Crown className="w-3 h-3 text-amber-400" /> PRO
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">Deepen your connections</p>
            </div>
          </div>

          {/* User Stats & Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak Pill */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-semibold">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500 animate-pulse" />
              <span>{userProfile.globalStreaks}</span>
            </div>

            {/* Level & XP Pill */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700/60 text-xs font-medium">
              <span className="text-pink-400 font-bold">Lvl {userProfile.level}</span>
              <span className="text-slate-500">•</span>
              <span className="text-slate-400">{userProfile.xp} XP</span>
            </div>

            {/* Pro Upgrade Button */}
            {!userProfile.isPro && (
              <button
                onClick={() => setIsProModalOpen(true)}
                className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-bold text-xs hover:opacity-90 transition-opacity shadow-md shadow-amber-500/10"
              >
                <Crown className="w-3.5 h-3.5" /> Deeper Pro
              </button>
            )}

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700/60 transition-colors"
              title={`Switch to ${themeMode === 'dark' ? 'Light' : 'Dark'} mode`}
            >
              {themeMode === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-300" />}
            </button>
          </div>
        </div>
      </header>

      {/* Bottom Floating Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/90 dark:bg-slate-950/90 backdrop-blur-2xl border-t border-slate-800/80 px-2 py-2">
        <div className="max-w-md mx-auto flex items-center justify-around">
          {/* Feed Tab */}
          <button
            onClick={() => setActiveTab('feed')}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'feed'
                ? 'text-pink-400 bg-pink-500/10 border border-pink-500/20 font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px]">Feed</span>
          </button>

          {/* Friends & Chat Tab */}
          <button
            onClick={() => setActiveTab('friends')}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all relative ${
              activeTab === 'friends'
                ? 'text-pink-400 bg-pink-500/10 border border-pink-500/20 font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[11px]">Friends</span>
            <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-pink-500 ring-2 ring-slate-950" />
          </button>

          {/* Play Center Tab */}
          <button
            onClick={() => setActiveTab('play')}
            className={`flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl transition-all ${
              activeTab === 'play'
                ? 'text-pink-400 bg-pink-500/10 border border-pink-500/20 font-medium scale-105'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className={`p-1.5 rounded-xl ${activeTab === 'play' ? 'bg-gradient-to-tr from-pink-500 to-rose-500 text-slate-950' : ''}`}>
              <Gamepad2 className="w-5 h-5" />
            </div>
            <span className="text-[11px]">Play Hub</span>
          </button>

          {/* AI Insights Tab */}
          <button
            onClick={() => setActiveTab('ai')}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'ai'
                ? 'text-pink-400 bg-pink-500/10 border border-pink-500/20 font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Brain className="w-5 h-5" />
            <span className="text-[11px]">AI Insights</span>
          </button>

          {/* Passport / Profile Tab */}
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
              activeTab === 'profile'
                ? 'text-pink-400 bg-pink-500/10 border border-pink-500/20 font-medium'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-5 h-5" />
            <span className="text-[11px]">Passport</span>
          </button>
        </div>
      </nav>
    </>
  );
};
