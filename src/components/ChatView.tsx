import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ChatMessage, Friend } from '../types';
import {
  Send,
  Gamepad2,
  Image,
  Mic,
  Flame,
  Sparkles,
  ChevronLeft,
  Smile,
  Zap,
  Play,
  CheckCircle2,
} from 'lucide-react';

export const ChatView: React.FC = () => {
  const {
    friends,
    chatMessages,
    sendChatMessage,
    selectedFriendForChat,
    setSelectedFriendForChat,
    decks,
    startGameSession,
    userProfile,
  } = useApp();

  const [activeFriend, setActiveFriend] = useState<Friend | null>(selectedFriendForChat || friends[0] || null);
  const [inputText, setInputText] = useState('');
  const [showGameMenu, setShowGameMenu] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedFriendForChat) {
      setActiveFriend(selectedFriendForChat);
    }
  }, [selectedFriendForChat]);

  const activeMessages: ChatMessage[] = activeFriend ? chatMessages[activeFriend.id] || [] : [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [activeMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeFriend) return;
    sendChatMessage(activeFriend.id, inputText);
    setInputText('');
  };

  const handleSendImage = () => {
    if (!activeFriend) return;
    sendChatMessage(
      activeFriend.id,
      'Shared a photo memory! 📸',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80'
    );
  };

  const handleSendVoiceNote = () => {
    if (!activeFriend) return;
    sendChatMessage(activeFriend.id, '🎙️ Voice note (0:14)');
  };

  const handleLaunchGame = (deck: any) => {
    if (!activeFriend) return;
    setShowGameMenu(false);
    // Send embedded game invite card into chat
    sendChatMessage(activeFriend.id, undefined, undefined, undefined, {
      sessionId: `s_chat_${Date.now()}`,
      deckTitle: deck.title,
      category: deck.category,
      status: 'pending',
      summaryText: `Game Invite: Let's play "${deck.title}" together!`,
    });

    // Start live game session right now
    startGameSession(deck, [userProfile.id, activeFriend.id], 'live');
  };

  if (!activeFriend) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center text-slate-400">
        <p>Select a friend to start chatting and playing games!</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto h-[calc(100vh-140px)] flex flex-col bg-slate-950 border-x border-slate-800/80">
      {/* Chat Top Header */}
      <div className="bg-slate-900/90 border-b border-slate-800/80 px-4 py-3 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSelectedFriendForChat(null)}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="relative">
            <img
              src={activeFriend.avatar}
              alt={activeFriend.name}
              className="w-10 h-10 rounded-full object-cover border border-slate-700"
            />
            <span
              className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-slate-950 ${
                activeFriend.status === 'online' ? 'bg-emerald-500' : 'bg-slate-500'
              }`}
            />
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-100 leading-tight">{activeFriend.name}</h3>
            <p className="text-[11px] text-slate-400">@{activeFriend.username} • {activeFriend.status}</p>
          </div>
        </div>

        {/* Right Header Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 text-xs font-bold">
            <Flame className="w-3.5 h-3.5 fill-amber-400" /> {activeFriend.streakCount}d
          </div>

          <button
            onClick={() => setShowGameMenu(!showGameMenu)}
            className="px-3 py-1.5 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md hover:opacity-90 transition-all"
          >
            <Gamepad2 className="w-4 h-4" /> Send Game
          </button>
        </div>
      </div>

      {/* Game Launcher Dropdown Drawer */}
      {showGameMenu && (
        <div className="bg-slate-900 border-b border-slate-800 p-4 space-y-3 z-20 shadow-2xl">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" /> Choose a Game Deck for {activeFriend.name}
            </h4>
            <button onClick={() => setShowGameMenu(false)} className="text-xs text-slate-400 hover:text-white">
              Close
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
            {decks.map((deck) => (
              <button
                key={deck.id}
                onClick={() => handleLaunchGame(deck)}
                className="bg-slate-950 hover:bg-slate-800 border border-slate-800 rounded-2xl p-3 text-left transition-all group flex items-center justify-between"
              >
                <div>
                  <h5 className="text-xs font-bold text-slate-100 group-hover:text-pink-400 transition-colors">
                    {deck.title}
                  </h5>
                  <p className="text-[10px] text-slate-400">{deck.category}</p>
                </div>
                <Play className="w-3.5 h-3.5 text-pink-400" />
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {activeMessages.map((msg) => {
          const isMe = msg.senderId === userProfile.id;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div className="flex items-end gap-2 max-w-[85%]">
                {!isMe && (
                  <img
                    src={msg.senderAvatar}
                    alt={msg.senderName}
                    className="w-7 h-7 rounded-full object-cover mb-1 border border-slate-800"
                  />
                )}

                <div
                  className={`rounded-3xl p-3.5 space-y-2 shadow-md ${
                    isMe
                      ? 'bg-gradient-to-tr from-pink-600 to-rose-600 text-white rounded-br-none'
                      : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-bl-none'
                  }`}
                >
                  {/* Standard Text */}
                  {msg.text && <p className="text-xs sm:text-sm leading-relaxed">{msg.text}</p>}

                  {/* Image Attachment */}
                  {msg.imageUrl && (
                    <img src={msg.imageUrl} alt="Shared attachment" className="rounded-2xl max-w-full h-auto object-cover border border-slate-700/60" />
                  )}

                  {/* Embedded Game Card Widget */}
                  {msg.gameCard && (
                    <div className="bg-slate-950/80 border border-pink-500/30 rounded-2xl p-3.5 space-y-2.5 text-slate-100">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30 flex items-center gap-1">
                          <Gamepad2 className="w-3 h-3 text-pink-400" /> {msg.gameCard.category}
                        </span>
                        {msg.gameCard.status === 'completed' && (
                          <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> Completed
                          </span>
                        )}
                      </div>

                      <h4 className="text-xs font-bold text-slate-100">{msg.gameCard.deckTitle}</h4>

                      {msg.gameCard.summaryText && (
                        <p className="text-[11px] text-slate-300 bg-slate-900/90 p-2 rounded-xl border border-slate-800">
                          {msg.gameCard.summaryText}
                        </p>
                      )}

                      {msg.gameCard.status === 'pending' && (
                        <button
                          onClick={() => {
                            const deckToPlay = decks.find((d) => d.title === msg.gameCard?.deckTitle) || decks[0];
                            startGameSession(deckToPlay, [userProfile.id, activeFriend.id], 'live');
                          }}
                          className="w-full py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-slate-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md hover:opacity-90"
                        >
                          <Zap className="w-3.5 h-3.5 fill-slate-950" /> Accept & Play Live Now
                        </button>
                      )}
                    </div>
                  )}

                  <span className={`text-[9px] block text-right opacity-70`}>{msg.timestamp}</span>
                </div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Controls */}
      <form onSubmit={handleSend} className="bg-slate-900/90 border-t border-slate-800/80 p-3 flex items-center gap-2">
        <button
          type="button"
          onClick={handleSendImage}
          className="p-2 text-slate-400 hover:text-pink-400 transition-colors"
          title="Share Photo"
        >
          <Image className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={handleSendVoiceNote}
          className="p-2 text-slate-400 hover:text-pink-400 transition-colors"
          title="Voice Note"
        >
          <Mic className="w-5 h-5" />
        </button>

        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={`Message ${activeFriend.name}...`}
          className="flex-1 bg-slate-950 border border-slate-800 rounded-2xl px-4 py-2 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-pink-500/80"
        />

        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2.5 bg-gradient-to-r from-pink-500 to-rose-500 disabled:opacity-40 text-slate-950 font-bold rounded-2xl transition-all shadow-md"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
