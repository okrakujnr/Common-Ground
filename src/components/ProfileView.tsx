import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { RelationshipStatus } from '../types';
import {
  User,
  Crown,
  Flame,
  Sparkles,
  Trophy,
  QrCode,
  ShieldCheck,
  Settings,
  Edit2,
  X,
  Check,
  Moon,
  Lock,
  Copy,
  LogOut,
  Mail,
} from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { userProfile, setUserProfile, badges, setIsProModalOpen, userEmail, logoutAccount } = useApp();

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [editName, setEditName] = useState(userProfile.name);
  const [editBio, setEditBio] = useState(userProfile.bio);
  const [editStatus, setEditStatus] = useState<RelationshipStatus>(userProfile.relationshipStatus);
  const [copiedLink, setCopiedLink] = useState(false);

  const uniqueDeepLink = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?invite=${userProfile.username}&code=${userProfile.friendCode}`
    : `https://commonground.app/invite/${userProfile.username}?code=${userProfile.friendCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(uniqueDeepLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setUserProfile((prev) => ({
      ...prev,
      name: editName,
      bio: editBio,
      relationshipStatus: editStatus,
    }));
    setIsEditModalOpen(false);
  };

  const handlePrivacyToggle = (key: keyof typeof userProfile.privacy) => {
    setUserProfile((prev) => ({
      ...prev,
      privacy: {
        ...prev.privacy,
        [key]: !prev.privacy[key],
      },
    }));
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-28">
      {/* Deeper Passport Identity Card */}
      <div className="relative overflow-hidden bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl space-y-5">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-44 h-44 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={userProfile.avatar}
                alt={userProfile.name}
                className="w-20 h-20 rounded-full object-cover border-2 border-pink-500/40 shadow-xl"
              />
              {userProfile.isPro && (
                <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center border-2 border-slate-900">
                  <Crown className="w-3.5 h-3.5 fill-slate-950" />
                </span>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black text-slate-100">{userProfile.name}</h2>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/10 text-pink-300 border border-pink-500/30">
                  {userProfile.relationshipStatus}
                </span>
              </div>
              <p className="text-xs text-slate-400">@{userProfile.username} • Code: {userProfile.friendCode}</p>
              {(userEmail || userProfile.email) && (
                <p className="text-[11px] font-medium text-pink-300 flex items-center gap-1 mt-0.5">
                  <Mail className="w-3 h-3 text-pink-400" />
                  <span>{userEmail || userProfile.email}</span>
                  <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold border border-emerald-500/30 ml-1">
                    Verified
                  </span>
                </p>
              )}
              <p className="text-xs text-slate-300 italic mt-1 leading-snug">"{userProfile.bio}"</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="p-2.5 bg-slate-800 hover:bg-slate-700/80 text-slate-300 rounded-2xl border border-slate-700 transition-colors"
              title="Edit Profile"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={logoutAccount}
              className="p-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 rounded-2xl border border-rose-500/30 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Trait Tags */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {userProfile.traits.map((trait, idx) => (
            <span
              key={idx}
              className="px-3 py-1 bg-slate-950/80 border border-slate-800 text-slate-300 rounded-full text-[11px] font-semibold"
            >
              #{trait}
            </span>
          ))}
        </div>

        {/* Level & XP Progress Bar */}
        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-pink-400">Level {userProfile.level} Explorer</span>
            <span className="text-slate-400">
              {userProfile.xp} / {userProfile.totalXpForNextLevel} XP
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
            <div
              className="h-full bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 rounded-full"
              style={{
                width: `${(userProfile.xp / userProfile.totalXpForNextLevel) * 100}%`,
              }}
            />
          </div>
        </div>

        {/* Quick QR & Friend Code Row */}
        <div className="flex items-center justify-between bg-slate-950/60 border border-slate-800/80 rounded-2xl p-3.5">
          <div className="flex items-center gap-2.5">
            <QrCode className="w-5 h-5 text-pink-400" />
            <div>
              <p className="text-xs font-bold text-slate-200">Your Deeper Passport Code</p>
              <p className="text-[11px] text-slate-400 font-mono">{userProfile.friendCode}</p>
            </div>
          </div>

          <button
            onClick={() => setIsQrModalOpen(true)}
            className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold rounded-xl border border-slate-700 transition-colors"
          >
            Show QR
          </button>
        </div>
      </div>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 text-center">
          <Flame className="w-5 h-5 text-amber-500 fill-amber-500 mx-auto mb-1" />
          <p className="text-xl font-black text-slate-100">{userProfile.globalStreaks}</p>
          <p className="text-[11px] text-slate-400">Active Streaks</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 text-center">
          <Trophy className="w-5 h-5 text-pink-400 mx-auto mb-1" />
          <p className="text-xl font-black text-slate-100">{userProfile.totalGamesPlayed}</p>
          <p className="text-[11px] text-slate-400">Games Played</p>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 text-center">
          <Sparkles className="w-5 h-5 text-purple-400 mx-auto mb-1" />
          <p className="text-xl font-black text-slate-100">{badges.filter((b) => b.unlockedAt).length}</p>
          <p className="text-[11px] text-slate-400">Badges Earned</p>
        </div>
      </div>

      {/* Deeper Pro Banner */}
      {!userProfile.isPro && (
        <div className="bg-gradient-to-r from-amber-500/20 via-rose-500/10 to-slate-900 border border-amber-500/30 rounded-3xl p-5 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-amber-300">Upgrade to Deeper Pro</h3>
            </div>
            <p className="text-xs text-slate-300">Unlock unlimited custom AI decks & advanced compatibility reports</p>
          </div>

          <button
            onClick={() => setIsProModalOpen(true)}
            className="px-4 py-2 bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-bold text-xs rounded-xl shadow-md whitespace-nowrap"
          >
            Upgrade
          </button>
        </div>
      )}

      {/* Unlocked Badges Showcase */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-pink-400" /> Unlocked Badges & Trophies
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {badges.map((badge) => {
            const isUnlocked = !!badge.unlockedAt;

            return (
              <div
                key={badge.id}
                className={`p-3.5 rounded-2xl border flex items-center gap-3 transition-all ${
                  isUnlocked
                    ? 'bg-slate-950 border-slate-800 text-slate-100'
                    : 'bg-slate-950/40 border-slate-900 text-slate-500 opacity-60'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    isUnlocked ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30' : 'bg-slate-900 text-slate-600'
                  }`}
                >
                  <Trophy className="w-5 h-5" />
                </div>

                <div>
                  <h4 className="text-xs font-bold leading-tight">{badge.title}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{badge.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Privacy & Settings Toggles */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" /> Privacy & Profile Visibility
        </h3>

        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <p className="text-xs font-bold text-slate-200">Public Profile Stats</p>
              <p className="text-[11px] text-slate-400">Show level and streaks on public passport</p>
            </div>
            <input
              type="checkbox"
              checked={userProfile.privacy.showStats}
              onChange={() => handlePrivacyToggle('showStats')}
              className="accent-pink-500 w-4 h-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <p className="text-xs font-bold text-slate-200">Activity Feed Visibility</p>
              <p className="text-[11px] text-slate-400">Post game results and streak updates to feed</p>
            </div>
            <input
              type="checkbox"
              checked={userProfile.privacy.showActivityFeed}
              onChange={() => handlePrivacyToggle('showActivityFeed')}
              className="accent-pink-500 w-4 h-4 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-3 bg-slate-950 rounded-2xl border border-slate-800">
            <div>
              <p className="text-xs font-bold text-slate-200">Online & Game Status</p>
              <p className="text-[11px] text-slate-400">Allow friends to see when you're live</p>
            </div>
            <input
              type="checkbox"
              checked={userProfile.privacy.showOnlineStatus}
              onChange={() => handlePrivacyToggle('showOnlineStatus')}
              className="accent-pink-500 w-4 h-4 cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-4 relative shadow-2xl">
            <button
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-100">Edit Deeper Identity</h3>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-400 mb-1 block">Display Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-pink-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 mb-1 block">Bio</label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-slate-100 focus:outline-none focus:border-pink-500 resize-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-400 mb-1 block">Relationship Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as RelationshipStatus)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-pink-500"
                >
                  <option value="Single">Single</option>
                  <option value="In a Relationship">In a Relationship</option>
                  <option value="Married">Married</option>
                  <option value="It's Complicated">It's Complicated</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-xs rounded-2xl hover:opacity-90 transition-all shadow-lg"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Passport QR Code Modal */}
      {isQrModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-sm w-full text-center space-y-4 relative shadow-2xl">
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="absolute top-4 right-4 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-base font-bold text-slate-100">Passport QR Code</h3>
              <p className="text-xs text-slate-400">Scan to view profile and connect</p>
            </div>

            <div className="p-4 bg-white rounded-3xl mx-auto shadow-2xl inline-block border-4 border-slate-800">
              <QRCodeSVG
                value={uniqueDeepLink}
                size={170}
                bgColor="#FFFFFF"
                fgColor="#090d16"
                level="H"
                includeMargin={false}
              />
            </div>

            <div className="space-y-1">
              <p className="text-xs text-slate-400">
                Friend Code: <span className="text-pink-400 font-mono font-bold">{userProfile.friendCode}</span>
              </p>
            </div>

            <button
              onClick={handleCopyLink}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-2xl border border-slate-700 transition-all flex items-center justify-center gap-2 shadow-md"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span className="text-emerald-400">Copied Deep Link!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-pink-400" />
                  <span>Copy Passport Deep Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
