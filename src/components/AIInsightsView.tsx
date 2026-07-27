import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { fetchAICompatibilityReport } from '../services/aiService';
import { AICompatibilityReport } from '../types';
import { sampleAICompatibilityReport } from '../data/mockData';
import {
  Brain,
  Sparkles,
  Users,
  Compass,
  MessageCircle,
  Heart,
  Zap,
  Loader2,
  RefreshCw,
  Lightbulb,
} from 'lucide-react';

export const AIInsightsView: React.FC = () => {
  const { friends, userProfile, setActiveTab, setSelectedFriendForChat } = useApp();

  const [selectedFriendId, setSelectedFriendId] = useState<string>(friends[0]?.id || '');
  const [report, setReport] = useState<AICompatibilityReport>(sampleAICompatibilityReport);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const activeFriend = friends.find((f) => f.id === selectedFriendId) || friends[0];

  const handleGenerateReport = async () => {
    if (!activeFriend) return;
    setIsLoading(true);
    try {
      const newReport = await fetchAICompatibilityReport(
        userProfile.name,
        activeFriend.name,
        activeFriend.relationshipCategory,
        `Shared game history: ${activeFriend.gamesPlayedTogether} sessions. Top category: ${activeFriend.topCategory}. Compatibility baseline: ${activeFriend.compatibilityScore}%.`
      );
      setReport(newReport);
    } catch (err) {
      console.error('Failed to generate AI report:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-28">
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/60 via-purple-900/40 to-slate-900 border border-indigo-500/30 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-44 h-44 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-3">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 inline-flex items-center gap-1.5">
            <Brain className="w-3.5 h-3.5 text-indigo-400" /> AI Relationship Intelligence
          </span>

          <h2 className="text-xl font-black text-slate-100">
            Personalized Compatibility & Growth Matrix
          </h2>

          <p className="text-xs text-slate-300 leading-relaxed">
            Our backend AI engine analyzes gameplay answers, emotional sentiment, and value alignment to provide deep communication profiles and tailored discussion prompts.
          </p>
        </div>
      </div>

      {/* Select Friend for Analysis */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-pink-400" />
          <span className="text-xs font-bold text-slate-300">Analyzing Connection With:</span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedFriendId}
            onChange={(e) => setSelectedFriendId(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-100 font-medium focus:outline-none focus:border-indigo-500"
          >
            {friends.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name} ({f.relationshipCategory})
              </option>
            ))}
          </select>

          <button
            onClick={handleGenerateReport}
            disabled={isLoading}
            className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-md disabled:opacity-50"
            title="Generate AI Report"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Overall Compatibility Score Card */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-100">
              {userProfile.name} & {activeFriend?.name}
            </h3>
            <p className="text-xs text-slate-400">{activeFriend?.relationshipCategory} Benchmark</p>
          </div>

          <div className="text-right">
            <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-indigo-400">
              {report.overallCompatibilityScore}%
            </span>
            <p className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">
              Compatibility Match
            </p>
          </div>
        </div>

        {/* Breakdown Bars */}
        <div className="grid grid-cols-3 gap-3 pt-2">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center">
            <p className="text-xs font-semibold text-slate-400">Friendship</p>
            <p className="text-lg font-black text-pink-400">{report.breakdown.friendship}%</p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center">
            <p className="text-xs font-semibold text-slate-400">Teamwork</p>
            <p className="text-lg font-black text-indigo-400">{report.breakdown.teamwork}%</p>
          </div>

          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-center">
            <p className="text-xs font-semibold text-slate-400">Romance/Bond</p>
            <p className="text-lg font-black text-purple-400">{report.breakdown.romance}%</p>
          </div>
        </div>
      </div>

      {/* Communication Style Profiles */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Compass className="w-4 h-4 text-pink-400" /> Communication Style Synergy
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
            <span className="text-[10px] text-pink-400 font-bold uppercase">{userProfile.name}</span>
            <p className="text-xs font-bold text-slate-100 mt-1">
              {report.communicationStyles.userAStyle}
            </p>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
            <span className="text-[10px] text-indigo-400 font-bold uppercase">{activeFriend?.name}</span>
            <p className="text-xs font-bold text-slate-100 mt-1">
              {report.communicationStyles.userBStyle}
            </p>
          </div>
        </div>

        <p className="text-xs text-slate-300 bg-slate-950/60 border border-slate-800 rounded-2xl p-4 leading-relaxed">
          {report.communicationStyles.synergySummary}
        </p>
      </div>

      {/* Alignment Matrix Dimensions */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" /> Alignment Matrix
        </h3>

        <div className="space-y-3">
          {report.alignmentMatrix.map((item, idx) => (
            <div key={idx} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-200">{item.dimension}</span>
                <span className="font-bold text-indigo-400">{item.matchPercentage}% Match</span>
              </div>

              <div className="w-full h-1.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-pink-500 to-indigo-500 rounded-full"
                  style={{ width: `${item.matchPercentage}%` }}
                />
              </div>

              <p className="text-[11px] text-slate-400">{item.insight}</p>
            </div>
          ))}
        </div>
      </div>

      {/* AI Personalized Conversation Starters */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-amber-400" /> Weekly AI Conversation Starters
        </h3>

        <div className="space-y-2.5">
          {report.conversationStarters.map((starter, idx) => (
            <div
              key={idx}
              className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-3.5 flex items-start gap-3"
            >
              <span className="w-5 h-5 rounded-full bg-pink-500/10 text-pink-400 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                {idx + 1}
              </span>
              <p className="text-xs text-slate-200 leading-relaxed">{starter}</p>
            </div>
          ))}
        </div>

        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-amber-300">Actionable Weekly Bonding Tip</p>
            <p className="text-xs text-slate-200 mt-0.5">{report.bondingTip}</p>
          </div>

          <button
            onClick={() => {
              setSelectedFriendForChat(activeFriend);
              setActiveTab('friends');
            }}
            className="px-3.5 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-xs rounded-xl shadow-md flex items-center gap-1 whitespace-nowrap"
          >
            <MessageCircle className="w-3.5 h-3.5" /> Discuss in Chat
          </button>
        </div>
      </div>
    </div>
  );
};
