/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import Onboarding from './components/Onboarding';
import AuthScreen from './components/auth/AuthScreen';
import ChartGenerator from './components/ChartGenerator';
import MatchFeed from './components/MatchFeed';
import ChatRoomScreen from './components/chat/ChatRoomScreen';
import ChatListScreen from './components/chat/ChatListScreen';
import MyProfileScreen from './components/profile/MyProfileScreen';
import NearbyScan from './components/NearbyScan';
import MainLayout from './components/layout/MainLayout';
import WalletDashboard from './components/wallet/WalletDashboard';
import SettingsScreen from './components/settings/SettingsScreen';
import ReferralDashboard from './components/referral/ReferralDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import AIChatInvite from './components/onboarding/AIChatInvite';
import CelebrityInvite from './components/onboarding/CelebrityInvite';
import { LanguageProvider } from './contexts/LanguageContext';
import NotificationManager from './components/NotificationManager';

import NotificationsScreen from './components/notifications/NotificationsScreen';

function InviteRedirect() {
  const { code } = useParams();
  return <Navigate to={`/onboarding?ref=${encodeURIComponent(code || '')}`} replace />;
}

function AppContent() {
  const location = useLocation();
  const hiddenRoutes = ['/auth', '/onboarding', '/chat', '/wallet', '/settings', '/referrals', '/invite', '/admin', '/notifications'];
  const hideNavs = hiddenRoutes.some(route => location.pathname.startsWith(route));

  return (
    <MainLayout showTopHeader={!hideNavs} showBottomTabs={!hideNavs}>
      <NotificationManager />
      <Routes>
        <Route path="/" element={<Navigate to="/auth" replace />} />
        <Route path="/auth" element={<AuthScreen />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/invite/:code" element={<InviteRedirect />} />
        <Route path="/invite/chat/:code" element={<AIChatInvite />} />
        <Route path="/invite/celebrity/:code" element={<CelebrityInvite />} />
        <Route path="/referrals" element={<ReferralDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/chart" element={<ChartGenerator />} />
        <Route path="/matches" element={<MatchFeed />} />
        <Route path="/chat/:id" element={<ChatRoomScreen />} />
        <Route path="/profile" element={<MyProfileScreen />} />
        <Route path="/nearby" element={<NearbyScan />} />
        <Route path="/messages" element={<ChatListScreen />} />
        <Route path="/wallet" element={<WalletDashboard />} />
        <Route path="/settings" element={<SettingsScreen />} />
        <Route path="/notifications" element={<NotificationsScreen />} />
      </Routes>
    </MainLayout>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <Router>
        <AppContent />
      </Router>
    </LanguageProvider>
  );
}
