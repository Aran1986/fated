/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Onboarding from './components/Onboarding';
import ChartGenerator from './components/ChartGenerator';
import MatchFeed from './components/MatchFeed';
import ChatRoom from './components/ChatRoom';
import MyProfile from './components/MyProfile';
import BottomNav from './components/BottomNav';
import NearbyScan from './components/NearbyScan';
import TopHeader from './components/TopHeader';
import { LanguageProvider } from './contexts/LanguageContext';

export default function App() {
  return (
    <LanguageProvider>
      <Router>
      <div className="max-w-md mx-auto min-h-screen bg-astral-dark relative overflow-hidden shadow-2xl shadow-mystic-purple/10 pt-16">
        <TopHeader />
        <Routes>
          <Route path="/" element={<Navigate to="/onboarding" replace />} />
          <Route path="/onboarding" element={<Onboarding />} />
          <Route path="/chart" element={<ChartGenerator />} />
          <Route path="/matches" element={<MatchFeed />} />
          <Route path="/chat/:id" element={<ChatRoom />} />
          <Route path="/profile" element={<MyProfile />} />
          <Route path="/nearby" element={<NearbyScan />} />
          {/* We reuse the match feed as a mock for the message list for simplicity */}
          <Route path="/messages" element={<MatchFeed showOnlyLiked={true} />} />
        </Routes>
        <BottomNav />
      </div>
    </Router>
    </LanguageProvider>
  );
}
