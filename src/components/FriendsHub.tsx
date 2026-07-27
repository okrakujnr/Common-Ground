import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useApp } from '../context/AppContext';
import { Friend, FriendCategory } from '../types';
import {
  Users,
  Search,
  UserPlus,
  Flame,
  QrCode,
  MessageCircle,
  Gamepad2,
  Sparkles,
  Heart,
  Share2,
  X,
  Check,
  ChevronRight,
  ShieldCheck,
  Plus,
  Copy,
  Camera,
  Scan,
  ExternalLink,
} from 'lucide-react';

export const FriendsHub: React.FC = () => {
  const {
    friends,
    addFriend,
    updateFriendCategory,
    selectedFriendForDetail,
    setSelectedFriendForDetail,
    setSelectedFriendForChat,
    setActiveTab,
    sharedMemories,
    userProfile,
  } = useApp();

  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addMethodTab, setAddMethodTab] = useState<'username' | 'qrcode' | 'scan' | 'code'>('qrcode');
  const [inputUsername, setInputUsername] = useState('');
  const [inputCode, setInputCode] = useState('');
  const [addSuccessMessage, setAddSuccessMessage] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [simulatingScan, setSimulatingScan] = useState(false);

  const categoryOptions = [
    { label: 'All', value: 'All', icon: '🌐' },
    { label: 'Best Friends', value: 'Best Friends', icon: '⭐' },
    { label: 'Couples', value: 'Couples/Partners', icon: '💖' },
    { label: 'Colleagues', value: 'Colleagues', icon: '💼' },
    { label: 'Family', value: 'Family', icon: '🏡' },
    { label: 'Groups', value: 'Groups', icon: '👥' },
  ];

  const getCategoryCount = (val: string) => {
    if (val === 'All') return friends.length;
    if (val === 'Couples/Partners' || val === 'Couples') {
      return friends.filter(
        (f) => f.relationshipCategory === 'Couples/Partners' || (f.relationshipCategory as string) === 'Couples'
      ).length;
    }
    return friends.filter((f) => f.relationshipCategory === val).length;
  };

  // Construct unique profile deep link
  const uniqueDeepLink = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?invite=${userProfile.username}&code=${userProfile.friendCode}`
    : `https://commonground.app/invite/${userProfile.username}?code=${userProfile.friendCode}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(uniqueDeepLink);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleSimulateScan = (friendUsername: string = 'alex_m') => {
    setSimulatingScan(true);
    setTimeout(() => {
      setSimulatingScan(false);
      const existing = friends.find((f) => f.username.toLowerCase() === friendUsername.toLowerCase());
      if (existing) {
        setAddSuccessMessage(`Scanned QR! Connected with ${existing.name} (@${existing.username})`);
      } else {
        addFriend({
          name: friendUsername.replace('_', ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
          username: friendUsername,
          relationshipCategory: 'Best Friends',
          bio: 'Scanned from QR Code deep link 📸',
        });
        setAddSuccessMessage(`Scanned QR Code! Added @${friendUsername} to your connections.`);
      }
    }, 1200);
  };

  const filteredFriends = friends.filter((f) => {
    let matchesCategory = false;
    if (activeCategory === 'All') {
      matchesCategory = true;
    } else if (activeCategory === 'Couples/Partners' || activeCategory === 'Couples') {
      matchesCategory = f.relationshipCategory === 'Couples/Partners' || (f.relationshipCategory as string) === 'Couples';
    } else {
      matchesCategory = f.relationshipCategory === activeCategory;
    }
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.username.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addMethodTab === 'username' && inputUsername) {
      addFriend({
        name: inputUsername.charAt(0).toUpperCase() + inputUsername.slice(1),
        username: inputUsername.toLowerCase().replace('@', ''),
        relationshipCategory: 'Best Friends',
        bio: 'Connected via username search ✨',
      });
      setAddSuccessMessage(`Friend request sent to @${inputUsername}!`);
      setInputUsername('');
    } else if (addMethodTab === 'code' && inputCode) {
      addFriend({
        name: `Friend ${inputCode.toUpperCase()}`,
        username: `user_${inputCode.toLowerCase()}`,
        relationshipCategory: 'Best Friends',
        bio: 'Connected via 6-character Friend Code 🔑',
      });
      setAddSuccessMessage(`Successfully connected with code ${inputCode.toUpperCase()}!`);
      setInputCode('');
    }
  };

  // If a friend is selected for Deeper Bond detail page
  if (selectedFriendForDetail) {
    const friend = selectedFriendForDetail;
    const friendMemories = sharedMemories.filter((m) => m.friendId === friend.id || m.friendName === friend.name);

    return (
      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-28">
        {/* Detail Top Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setSelectedFriendForDetail(null)}
            className="flex items-center gap-1 text-sm font-semibold text-slate-300 hover:text-white bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700/80"
          >
            ← Back to Friends
          </button>

          <span className="text-xs font-bold px-3 py-1 bg-pink-500/10 text-pink-300 border border-pink-500/20 rounded-full flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" /> Deeper Bond Card
          </span>
        </div>

        {/* Friend Hero Card */}
        <div className="relative overflow-hidden bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-2xl text-center space-y-4">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -mt-16 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative inline-block">
            <img
              src={friend.avatar}
              alt={friend.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-slate-800 shadow-xl mx-auto"
            />
            <span
              className={`absolute bottom-1 right-1 w-5 h-5 rounded-full border-2 border-slate-900 ${
                friend.status === 'online'
                  ? 'bg-emerald-500'
                  : friend.status === 'in_game'
                  ? 'bg-purple-500'
                  : 'bg-slate-500'
              }`}
            />
          </div>

          <div>
            <h2 className="text-2xl font-black text-slate-100">{friend.name}</h2>
            <p className="text-xs text-slate-400">@{friend.username} • {friend.relationshipCategory}</p>
            <p className="text-xs text-slate-300 italic mt-2 px-6">"{friend.bio}"</p>
          </div>

          {/* Action Row */}
          <div className="flex justify-center gap-3 pt-2">
            <button
              onClick={() => {
                setSelectedFriendForChat(friend);
                setActiveTab('friends');
              }}
              className="px-5 py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-xs rounded-2xl flex items-center gap-2 shadow-md hover:opacity-90 transition-all"
            >
              <MessageCircle className="w-4 h-4" /> Open Chat
            </button>

            <button
              onClick={() => {
                setActiveTab('play');
              }}
              className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700/80 text-slate-200 font-bold text-xs rounded-2xl flex items-center gap-2 border border-slate-700 transition-all"
            >
              <Gamepad2 className="w-4 h-4 text-pink-400" /> Send Game
            </button>
          </div>
        </div>

        {/* Bond Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 text-center">
            <div className="flex justify-center mb-1">
              <Flame className="w-6 h-6 text-amber-500 fill-amber-500" />
            </div>
            <p className="text-xl font-black text-slate-100">{friend.streakCount}</p>
            <p className="text-[11px] text-slate-400 font-medium">Daily Streak</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 text-center">
            <div className="flex justify-center mb-1">
              <Sparkles className="w-6 h-6 text-pink-400" />
            </div>
            <p className="text-xl font-black text-slate-100">{friend.compatibilityScore}%</p>
            <p className="text-[11px] text-slate-400 font-medium">Compatibility</p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 text-center">
            <div className="flex justify-center mb-1">
              <Gamepad2 className="w-6 h-6 text-purple-400" />
            </div>
            <p className="text-xl font-black text-slate-100">{friend.gamesPlayedTogether}</p>
            <p className="text-[11px] text-slate-400 font-medium">Games Played</p>
          </div>
        </div>

        {/* Shared Memories Section */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
              <Heart className="w-4 h-4 text-pink-400 fill-pink-400" /> Shared Memory Timeline
            </h3>
            <span className="text-xs text-slate-500">{friendMemories.length} Memories</span>
          </div>

          {friendMemories.length === 0 ? (
            <div className="text-center py-6 border border-dashed border-slate-800 rounded-2xl">
              <p className="text-xs text-slate-400">No shared memories logged yet.</p>
              <p className="text-[11px] text-slate-500 mt-1">Play games together to automatically compile memories!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {friendMemories.map((mem) => (
                <div key={mem.id} className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5 flex gap-3">
                  {mem.imageUrl && (
                    <img src={mem.imageUrl} alt={mem.title} className="w-20 h-20 rounded-xl object-cover" />
                  )}
                  <div className="flex-1">
                    <div className="flex justify-between items-start">
                      <h4 className="text-xs font-bold text-slate-100">{mem.title}</h4>
                      <span className="text-[10px] text-slate-500">{mem.date}</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-2">{mem.story}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-28">
      {/* Search & Add Header */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or @username..."
            className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500/80"
          />
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="p-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold rounded-2xl shadow-md hover:opacity-90 transition-all flex items-center gap-1.5 text-xs"
        >
          <UserPlus className="w-4 h-4" /> Add Friend
        </button>
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categoryOptions.map((cat) => {
          const count = getCategoryCount(cat.value);
          const isActive = activeCategory === cat.value || activeCategory === cat.label;
          return (
            <button
              key={cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                isActive
                  ? 'bg-gradient-to-r from-pink-500 to-purple-600 text-slate-950 font-black shadow-md shadow-pink-500/20'
                  : 'bg-slate-900/80 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                isActive ? 'bg-slate-950/30 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Friends Cards List */}
      <div className="space-y-3">
        {filteredFriends.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 text-center space-y-2">
            <Users className="w-8 h-8 text-slate-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-300">No connections in this category</h3>
            <p className="text-xs text-slate-500">Try changing your category filter or add a new friend.</p>
          </div>
        ) : (
          filteredFriends.map((friend) => (
            <div
              key={friend.id}
              className="bg-slate-900/80 border border-slate-800/80 rounded-3xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700/80 transition-all group"
            >
              {/* Friend Info */}
              <div
                onClick={() => setSelectedFriendForDetail(friend)}
                className="flex items-center gap-3.5 cursor-pointer flex-1"
              >
                <div className="relative flex-shrink-0">
                  <img
                    src={friend.avatar}
                    alt={friend.name}
                    className="w-12 h-12 rounded-full object-cover border border-slate-700"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-slate-950 ${
                      friend.status === 'online'
                        ? 'bg-emerald-500'
                        : friend.status === 'in_game'
                        ? 'bg-purple-500'
                        : 'bg-slate-500'
                    }`}
                  />
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-sm font-bold text-slate-100 group-hover:text-pink-400 transition-colors">
                      {friend.name}
                    </h4>
                    {friend.isBestFriend && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/10 text-pink-300 border border-pink-500/20">
                        ⭐ Best Friend
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400">
                    @{friend.username}
                  </p>
                </div>
              </div>

              {/* Organization & Category Dropdown + Actions */}
              <div className="flex items-center gap-2 justify-between sm:justify-end pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800/60">
                {/* Custom Category Quick Switcher */}
                <select
                  value={friend.relationshipCategory}
                  onChange={(e) => updateFriendCategory(friend.id, e.target.value as FriendCategory)}
                  className="bg-slate-950/80 text-[11px] font-bold text-slate-300 border border-slate-800 rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-pink-500 cursor-pointer"
                  title="Organize Category"
                >
                  <option value="Best Friends">⭐ Best Friends</option>
                  <option value="Couples/Partners">💖 Couples</option>
                  <option value="Colleagues">💼 Colleagues</option>
                  <option value="Family">🏡 Family</option>
                  <option value="Groups">👥 Groups</option>
                </select>

                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold">
                  <Flame className="w-3.5 h-3.5 fill-amber-400" /> {friend.streakCount}d
                </div>

                <button
                  onClick={() => {
                    setSelectedFriendForChat(friend);
                    setActiveTab('friends');
                  }}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="Open Chat"
                >
                  <MessageCircle className="w-4 h-4" />
                </button>

                <button
                  onClick={() => setSelectedFriendForDetail(friend)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                  title="View Bond Card"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Friend Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full space-y-5 relative shadow-2xl">
            <button
              onClick={() => {
                setIsAddModalOpen(false);
                setAddSuccessMessage('');
              }}
              className="absolute top-4 right-4 p-1 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <h3 className="text-lg font-bold text-slate-100">Add a New Connection</h3>
              <p className="text-xs text-slate-400">Expand your social graph on Common Ground</p>
            </div>

            {/* Modal Tabs */}
            <div className="flex rounded-2xl bg-slate-950 p-1 border border-slate-800 text-xs font-semibold">
              <button
                onClick={() => { setAddMethodTab('qrcode'); setAddSuccessMessage(''); }}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  addMethodTab === 'qrcode' ? 'bg-pink-500 text-slate-950 font-bold' : 'text-slate-400'
                }`}
              >
                My QR Code
              </button>
              <button
                onClick={() => { setAddMethodTab('scan'); setAddSuccessMessage(''); }}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  addMethodTab === 'scan' ? 'bg-pink-500 text-slate-950 font-bold' : 'text-slate-400'
                }`}
              >
                Scan Camera
              </button>
              <button
                onClick={() => { setAddMethodTab('username'); setAddSuccessMessage(''); }}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  addMethodTab === 'username' ? 'bg-pink-500 text-slate-950 font-bold' : 'text-slate-400'
                }`}
              >
                Username
              </button>
              <button
                onClick={() => { setAddMethodTab('code'); setAddSuccessMessage(''); }}
                className={`flex-1 py-2 rounded-xl transition-all ${
                  addMethodTab === 'code' ? 'bg-pink-500 text-slate-950 font-bold' : 'text-slate-400'
                }`}
              >
                Code
              </button>
            </div>

            {addSuccessMessage ? (
              <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-5 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/30">
                  <Check className="w-6 h-6" />
                </div>
                <p className="text-sm font-bold text-emerald-300">{addSuccessMessage}</p>
                <button
                  onClick={() => setAddSuccessMessage('')}
                  className="px-4 py-1.5 bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-xs font-semibold rounded-xl transition-colors"
                >
                  Add Another Connection
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Tab 1: My QR Code Generator with Deep Link */}
                {addMethodTab === 'qrcode' && (
                  <div className="text-center space-y-4 py-1">
                    <div className="p-4 bg-white rounded-3xl mx-auto shadow-2xl inline-block border-4 border-slate-800 relative group">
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
                      <p className="text-xs font-bold text-slate-200">
                        {userProfile.name} (@{userProfile.username})
                      </p>
                      <p className="text-[11px] text-slate-400">
                        Code: <span className="text-pink-400 font-mono font-bold">{userProfile.friendCode}</span>
                      </p>
                    </div>

                    {/* Copy Deep Link Button */}
                    <div className="space-y-2">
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
                            <span>Copy Unique Deep Link</span>
                          </>
                        )}
                      </button>

                      <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 text-[10px] font-mono text-slate-400 truncate max-w-full">
                        {uniqueDeepLink}
                      </div>
                    </div>
                  </div>
                )}

                {/* Tab 2: Camera Scanner Simulator */}
                {addMethodTab === 'scan' && (
                  <div className="text-center space-y-4 py-1">
                    <div className="relative w-48 h-48 mx-auto bg-slate-950 rounded-3xl border-2 border-dashed border-pink-500/50 flex flex-col items-center justify-center overflow-hidden shadow-2xl group">
                      {simulatingScan ? (
                        <div className="space-y-2 text-center p-4">
                          <Scan className="w-10 h-10 text-pink-400 animate-spin mx-auto" />
                          <p className="text-xs font-bold text-pink-300">Reading Profile Deep Link...</p>
                        </div>
                      ) : (
                        <>
                          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-500 via-rose-500 to-indigo-500 animate-pulse shadow-lg shadow-pink-500" />
                          <Camera className="w-10 h-10 text-slate-500 mb-2 group-hover:text-pink-400 transition-colors" />
                          <p className="text-[11px] font-medium text-slate-400 px-4">
                            Point camera at a Deeper QR Code
                          </p>
                        </>
                      )}
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs text-slate-400">Want to test scanning a friend's QR link?</p>
                      <button
                        onClick={() => handleSimulateScan('jordan_v')}
                        disabled={simulatingScan}
                        className="w-full py-2.5 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-xs rounded-2xl hover:opacity-90 transition-all shadow-md flex items-center justify-center gap-2"
                      >
                        <Scan className="w-4 h-4" /> Simulate Scan Friend QR Link
                      </button>
                    </div>
                  </div>
                )}

                {/* Tab 3: Username Search Form */}
                {addMethodTab === 'username' && (
                  <form onSubmit={handleAddSubmit} className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-400 mb-1.5 block">Search Username</label>
                      <input
                        type="text"
                        value={inputUsername}
                        onChange={(e) => setInputUsername(e.target.value)}
                        placeholder="@username (e.g. @jordan_v)"
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!inputUsername.trim()}
                      className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-sm rounded-2xl hover:opacity-90 transition-all shadow-lg disabled:opacity-40"
                    >
                      Send Mutual Request
                    </button>
                  </form>
                )}

                {/* Tab 4: Friend Code Form */}
                {addMethodTab === 'code' && (
                  <form onSubmit={handleAddSubmit} className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-400 mb-1.5 block">Enter 6-Char Friend Code</label>
                      <input
                        type="text"
                        maxLength={7}
                        value={inputCode}
                        onChange={(e) => setInputCode(e.target.value)}
                        placeholder="e.g. CG-8821"
                        className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2.5 text-sm font-mono text-center text-slate-100 placeholder-slate-500 uppercase tracking-widest focus:outline-none focus:border-pink-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!inputCode.trim()}
                      className="w-full py-3 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-sm rounded-2xl hover:opacity-90 transition-all shadow-lg disabled:opacity-40"
                    >
                      Connect via Friend Code
                    </button>
                  </form>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-slate-800 text-center">
              <p className="text-[11px] text-slate-500">Your Unique Deep Link: <span className="text-pink-400 font-mono">deeper.app/invite/@{userProfile.username}</span></p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
