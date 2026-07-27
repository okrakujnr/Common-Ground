import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Mail, Lock, User, Eye, EyeOff, ArrowRight, ShieldCheck, Heart, Users, Zap } from 'lucide-react';

export const AuthScreen: React.FC = () => {
  const { createAccount, loginAccount } = useApp();

  const [mode, setMode] = useState<'create' | 'login'>('create');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (!password.trim() || password.length < 4) {
      setErrorMsg('Password must be at least 4 characters long.');
      return;
    }

    if (mode === 'create') {
      createAccount(email, password, displayName);
    } else {
      loginAccount(email, password);
    }
  };

  const handleQuickDemo = () => {
    createAccount('alex.demo@commonground.app', 'demo1234', 'Alex');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between items-center px-4 py-8 relative overflow-hidden font-sans">
      {/* Dynamic Background Blurs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-pink-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Header Brand */}
      <div className="text-center z-10 pt-4 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/10 border border-pink-500/30 text-pink-300 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5 text-pink-400 animate-pulse" />
          <span>Connect Deeper Together</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
          Common<span className="bg-gradient-to-r from-pink-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">Ground</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-sm mx-auto">
          The interactive card game & social hub designed for memorable conversations.
        </p>
      </div>

      {/* Main Auth Form Container */}
      <div className="w-full max-w-md z-10 my-auto">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {/* Mode Switcher Tabs */}
          <div className="flex bg-slate-950 p-1.5 rounded-2xl border border-slate-800/80">
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setErrorMsg('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                mode === 'create'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Create Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                mode === 'login'
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Sign In
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {errorMsg && (
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold text-center">
                {errorMsg}
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>Email Address</span>
                <span className="text-[10px] text-pink-400 font-normal">Required</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  required
                  className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500 transition-colors"
                />
              </div>
            </div>

            {/* Display Name (Only in Create Account) */}
            {mode === 'create' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>Display Name</span>
                  <span className="text-[10px] text-slate-500">Optional</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Password Field */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                <span>Set Password</span>
                <span className="text-[10px] text-pink-400 font-normal">Min 4 chars</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-10 pr-10 py-3 bg-slate-950 border border-slate-800 rounded-2xl text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 mt-2 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl hover:opacity-90 transition-all shadow-xl shadow-pink-500/20 flex items-center justify-center gap-2 group"
            >
              <span>{mode === 'create' ? 'Create Account & Start' : 'Sign In To Account'}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* Quick Demo Login Option */}
          <div className="pt-2 border-t border-slate-800/80 text-center space-y-2">
            <span className="text-[11px] text-slate-500 font-medium block">Want to quickly explore without typing?</span>
            <button
              type="button"
              onClick={handleQuickDemo}
              className="px-4 py-2 bg-slate-800/80 hover:bg-slate-800 text-pink-300 border border-slate-700/80 rounded-xl text-xs font-bold transition-colors inline-flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>Instant One-Click Demo Access</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer Feature Highlights */}
      <div className="w-full max-w-md z-10 grid grid-cols-3 gap-2 pt-4">
        <div className="bg-slate-900/60 border border-slate-800/60 p-2.5 rounded-2xl text-center space-y-1">
          <Heart className="w-4 h-4 text-pink-400 mx-auto" />
          <p className="text-[10px] font-bold text-slate-300">Deep Decks</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800/60 p-2.5 rounded-2xl text-center space-y-1">
          <Users className="w-4 h-4 text-purple-400 mx-auto" />
          <p className="text-[10px] font-bold text-slate-300">Live Game Rooms</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800/60 p-2.5 rounded-2xl text-center space-y-1">
          <ShieldCheck className="w-4 h-4 text-emerald-400 mx-auto" />
          <p className="text-[10px] font-bold text-slate-300">Account Verified</p>
        </div>
      </div>
    </div>
  );
};
