import React from 'react';
import { useApp } from '../context/AppContext';
import { Crown, Sparkles, Wand2, ShieldCheck, Check, X, Brain } from 'lucide-react';

export const ProModal: React.FC = () => {
  const { isProModalOpen, setIsProModalOpen, userProfile, setUserProfile } = useApp();

  if (!isProModalOpen) return null;

  const handleSubscribe = () => {
    setUserProfile((prev) => ({ ...prev, isPro: true }));
    setIsProModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/40 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 relative shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-amber-500/20 rounded-full blur-3xl pointer-events-none" />

        <button
          onClick={() => setIsProModalOpen(false)}
          className="absolute top-4 right-4 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-3">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 p-0.5 mx-auto shadow-xl shadow-amber-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Crown className="w-8 h-8 text-amber-400" />
            </div>
          </div>

          <h2 className="text-2xl font-black text-slate-100">Deeper Pro</h2>
          <p className="text-xs text-slate-300">
            Elevate your relationships with full AI superpowers & exclusive game decks.
          </p>
        </div>

        {/* Feature List */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-2xl p-3.5">
            <Wand2 className="w-5 h-5 text-amber-400 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-100">Unlimited Custom AI Decks</p>
              <p className="text-[11px] text-slate-400">Generate bespoke 10-card decks for any topic</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-2xl p-3.5">
            <Brain className="w-5 h-5 text-indigo-400 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-100">Deep AI Compatibility Reports</p>
              <p className="text-[11px] text-slate-400">Full Alignment Matrix & Communication Profiles</p>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-slate-950 border border-slate-800 rounded-2xl p-3.5">
            <Sparkles className="w-5 h-5 text-pink-400 flex-shrink-0" />
            <div>
              <p className="text-xs font-bold text-slate-100">Exclusive Deeper Pro Badge</p>
              <p className="text-[11px] text-slate-400">Golden passport frame & priority match status</p>
            </div>
          </div>
        </div>

        <button
          onClick={handleSubscribe}
          className="w-full py-3.5 bg-gradient-to-r from-amber-500 via-rose-500 to-pink-500 text-slate-950 font-black text-sm rounded-2xl hover:opacity-90 transition-all shadow-xl shadow-amber-500/20"
        >
          {userProfile.isPro ? 'You are Currently Pro' : 'Activate Deeper Pro Access'}
        </button>
      </div>
    </div>
  );
};
