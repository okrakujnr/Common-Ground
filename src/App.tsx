import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthScreen } from './components/AuthScreen';
import { Navigation } from './components/Navigation';
import { HomeFeed } from './components/HomeFeed';
import { FriendsHub } from './components/FriendsHub';
import { ChatView } from './components/ChatView';
import { PlayHub } from './components/PlayHub';
import { GamePlayer } from './components/GamePlayer';
import { AIInsightsView } from './components/AIInsightsView';
import { ProfileView } from './components/ProfileView';
import { ProModal } from './components/ProModal';

const MainContent: React.FC = () => {
  const { isAuthenticated, activeTab, selectedFriendForChat } = useApp();

  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-pink-500 selection:text-slate-950">
      <Navigation />

      {/* View Router */}
      {activeTab === 'feed' && <HomeFeed />}
      {activeTab === 'friends' && (
        selectedFriendForChat ? <ChatView /> : <FriendsHub />
      )}
      {activeTab === 'play' && <PlayHub />}
      {activeTab === 'ai' && <AIInsightsView />}
      {activeTab === 'profile' && <ProfileView />}

      {/* Active Modals */}
      <GamePlayer />
      <ProModal />
    </main>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
