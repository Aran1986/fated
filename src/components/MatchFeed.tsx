import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, Lock, Filter, Flame, X, Ban, PlusCircle, Send } from 'lucide-react';
import ProfileModal from './ProfileModal';
import { useLanguage } from '../contexts/LanguageContext';
import MatchCard, { MatchDetails } from './feed/MatchCard';
import DiscoverSearchSection, { SearchPersonResult } from './feed/DiscoverSearchSection';
import SocialPostCard, { SocialPostData } from './feed/SocialPostCard';
import {
  AccountabilityModal,
  AccountabilityStep,
  BoycottedAuthorRecord,
  BoycottedListModal,
  ForwardPostModal,
} from './feed/SocialModals';

interface Like {
  id: string;
  blurred_url: string;
  locked: boolean;
}

export default function MatchFeedView({ showOnlyLiked = false }: { showOnlyLiked?: boolean }) {
  const navigate = useNavigate();
  const { t, locale } = useLanguage();
  const isFa = locale.startsWith('fa');

  const getLocation = (loc: string) => {
    if (!loc) return '';
    if (loc.includes('Los Angeles')) return t('loc.la', loc);
    if (loc.includes('London')) return t('loc.london', loc);
    if (loc.includes('Paris')) return t('loc.paris', loc);
    return loc;
  };

  const getUserId = () => localStorage.getItem('astralUserId') || 'guest_user';
  const getUserName = () => localStorage.getItem('astralUserName') || (isFa ? 'کاربر کیهانی' : 'Cosmic Seeker');

  const [matches, setMatches] = useState<MatchDetails[]>([]);
  const [likes, setLikes] = useState<Like[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<MatchDetails | null>(null);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [isPremiumModalOpen, setIsPremiumModalOpen] = useState(false);
  const [hasPremium, setHasPremium] = useState(false);
  const [feedType, setFeedType] = useState<'social' | 'matches'>('social');

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searchScope, setSearchScope] = useState<'all' | 'posts' | 'people'>('all');
  const [peopleResults, setPeopleResults] = useState<SearchPersonResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Social feed & accountability state
  const [posts, setPosts] = useState<SocialPostData[]>([]);
  const [boycottedAuthors, setBoycottedAuthors] = useState<BoycottedAuthorRecord[]>([]);
  const [isBoycottListOpen, setIsBoycottListOpen] = useState(false);
  const [forwardTargetPost, setForwardTargetPost] = useState<SocialPostData | null>(null);

  // Create Post composer state
  const [showComposer, setShowComposer] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTopic, setNewPostTopic] = useState('');
  const [creatingPost, setCreatingPost] = useState(false);

  // Accountability (Red Flag -> Boycott -> Report) modal state
  const [accModal, setAccModal] = useState<{
    isOpen: boolean;
    step: AccountabilityStep;
    target: { postId: string; authorName: string; postPreview: string } | null;
  }>({ isOpen: false, step: 'red-flag', target: null });

  // Non-blocking toast notification
  const [toast, setToast] = useState<{ message: string; variant: 'info' | 'error' | 'success' } | null>(null);

  const showToast = useCallback((message: string, variant: 'info' | 'error' | 'success' = 'info') => {
    setToast({ message, variant });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchFeed = useCallback(async () => {
    if (showOnlyLiked) return;
    setIsSearching(true);
    try {
      const params = new URLSearchParams({
        userId: getUserId(),
        lang: locale,
        q: searchQuery.trim(),
        scope: searchScope,
      });
      const res = await fetch(`/api/feed/posts?${params.toString()}`);
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.posts)) setPosts(data.posts);
      if (Array.isArray(data.people)) setPeopleResults(data.people);
      if (Array.isArray(data.boycottedAuthors)) setBoycottedAuthors(data.boycottedAuthors);
    } catch (e) {
      console.error('Failed to load social feed:', e);
    } finally {
      setIsSearching(false);
    }
  }, [locale, searchQuery, searchScope, showOnlyLiked]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFeed();
    }, searchQuery.trim() ? 220 : 0);
    return () => clearTimeout(timer);
  }, [fetchFeed, searchQuery]);

  useEffect(() => {
    fetch('/api/matches')
      .then((res) => res.json())
      .then((data) => {
        if (showOnlyLiked) {
          try {
            const history = JSON.parse(localStorage.getItem('chatHistory') || '[]');
            setMatches((data.matches || []).filter((m: MatchDetails) => history.includes(m.id)));
          } catch {
            setMatches([]);
          }
        } else {
          setMatches(data.matches || []);
        }
      })
      .catch(() => {
        setMatches([]);
      });
    fetch('/api/likes')
      .then((res) => res.json())
      .then((data) => setLikes(data.likes || []))
      .catch(() => {
        setLikes([]);
      });
  }, [showOnlyLiked]);

  const handleSecretAdmirerClick = async (likeId: string) => {
    const userId = getUserId();
    try {
      const res = await fetch('/api/likes/unblur', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, likeId }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || (isFa ? 'نیاز به اشتراک ویژه است.' : 'Premium required.'), 'error');
        setIsPremiumModalOpen(true);
      } else {
        showToast(isFa ? 'پروفایل مخفی باز شد!' : 'Secret admirer revealed!', 'success');
        setLikes(
          likes.map((l) =>
            l.id === likeId
              ? { ...l, locked: false, blurred_url: l.blurred_url.replace('&blur=20', '&blur=0') }
              : l
          )
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const replacePost = (updated: SocialPostData) => {
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleLike = async (postId: string) => {
    try {
      const res = await fetch(`/api/feed/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: getUserId(), lang: locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Action failed', 'error');
        return;
      }
      if (data.post) replacePost(data.post);
    } catch {
      showToast(isFa ? 'خطا در ارتباط با سرور' : 'Connection error', 'error');
    }
  };

  const handleDislike = async (postId: string) => {
    try {
      const res = await fetch(`/api/feed/posts/${postId}/dislike`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: getUserId(), lang: locale }),
      });
      const data = await res.json();
      if (res.ok && data.post) replacePost(data.post);
    } catch {
      showToast(isFa ? 'خطا در ارتباط با سرور' : 'Connection error', 'error');
    }
  };

  const handleAddComment = async (postId: string, text: string) => {
    try {
      const res = await fetch(`/api/feed/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: getUserId(), userName: getUserName(), text, lang: locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Failed to add comment', 'error');
        return;
      }
      if (data.post) replacePost(data.post);
    } catch {
      showToast(isFa ? 'خطا در ثبت کامنت' : 'Failed to post comment', 'error');
    }
  };

  const handleConfirmForward = async (postId: string, targetName: string) => {
    try {
      const res = await fetch(`/api/feed/posts/${postId}/forward`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: getUserId(), targetName, lang: locale }),
      });
      const data = await res.json();
      if (res.ok && data.post) replacePost(data.post);
      showToast(
        isFa ? `پست برای ${targetName} فوروارد شد.` : `Post forwarded to ${targetName}.`,
        'success'
      );
    } catch {
      showToast(isFa ? 'خطا در فوروارد پست' : 'Failed to forward post', 'error');
    }
  };

  const handleShare = async (post: SocialPostData) => {
    const shareUrl = `${window.location.origin}/matches?post=${post.id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.authorName,
          text: post.content,
          url: shareUrl,
        });
      } catch {
        // user cancelled native share or fallback to clipboard
      }
    } else {
      try {
        await navigator.clipboard?.writeText(`${post.authorName}: ${post.content}\n${shareUrl}`);
      } catch {}
    }

    try {
      const res = await fetch(`/api/feed/posts/${post.id}/share`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: getUserId(), lang: locale }),
      });
      const data = await res.json();
      if (res.ok && data.post) replacePost(data.post);
    } catch {}
    showToast(
      isFa ? 'لینک پست کپی و به اشتراک گذاشته شد.' : 'Post link copied & shared!',
      'success'
    );
  };

  const handleRemoveRedFlag = async (postId: string) => {
    try {
      const res = await fetch(`/api/feed/posts/${postId}/red-flag`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: getUserId(), lang: locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Action failed', 'error');
        return;
      }
      if (data.post) replacePost(data.post);
      showToast(isFa ? 'رد فلگ شما برداشته شد.' : 'Red Flag removed.', 'info');
    } catch {
      showToast(isFa ? 'خطا در ارتباط با سرور' : 'Connection error', 'error');
    }
  };

  const handleAccountabilitySubmit = async (
    postId: string,
    step: AccountabilityStep,
    reason: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const res = await fetch(`/api/feed/posts/${postId}/${step}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: getUserId(),
          userName: getUserName(),
          reason,
          lang: locale,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data.error || 'Action failed' };
      }

      if (step === 'boycott') {
        // Refresh feed so all posts from this boycotted author are immediately hidden
        await fetchFeed();
        showToast(
          isFa
            ? 'نویسنده بایکوت شد، از فید شما پنهان گردید و هشدار به او ارسال شد.'
            : 'Author boycotted, hidden from your feed, and alerted.',
          'success'
        );
      } else if (step === 'red-flag') {
        if (data.post) replacePost(data.post);
        showToast(
          isFa
            ? 'رد فلگ و دلیل شما ثبت شد و به نویسنده هشدار داده شد.'
            : 'Red Flag & reason logged. Author alerted.',
          'info'
        );
      } else if (step === 'report') {
        if (Array.isArray(data.boycottedAuthors)) setBoycottedAuthors(data.boycottedAuthors);
        showToast(
          isFa
            ? 'گزارش شما با موفقیت به تیم مدیریت اپلیکیشن ارسال شد.'
            : 'Report submitted to ecosystem moderators.',
          'success'
        );
      }

      return { ok: true };
    } catch {
      return { ok: false, error: isFa ? 'خطا در ارتباط با سرور' : 'Network error' };
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostContent.trim() || creatingPost) return;
    setCreatingPost(true);
    try {
      const res = await fetch('/api/feed/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: getUserId(),
          userName: getUserName(),
          content: newPostContent.trim(),
          topic: newPostTopic.trim() || (isFa ? 'کیهان و روابط' : 'Cosmos'),
          userSign: localStorage.getItem('astralSunSign') || 'Leo',
          lang: locale,
        }),
      });
      const data = await res.json();
      if (res.ok && data.post) {
        setPosts((prev) => [data.post, ...prev]);
        setNewPostContent('');
        setNewPostTopic('');
        setShowComposer(false);
        showToast(isFa ? 'پست شما منتشر شد.' : 'Post published!', 'success');
      } else {
        showToast(data.error || 'Failed to publish post', 'error');
      }
    } catch {
      showToast(isFa ? 'خطا در انتشار پست' : 'Failed to publish post', 'error');
    } finally {
      setCreatingPost(false);
    }
  };

  const boycottedIds = new Set(boycottedAuthors.map((b) => b.authorId));
  const visibleMatches = matches.filter((m) => !boycottedIds.has(m.id));
  const hasSearchQuery = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen flex flex-col space-y-6 overflow-y-auto pb-28 relative">
      {/* Header */}
      <div className="sticky top-0 bg-astral-dark/85 backdrop-blur-md z-30 px-4 py-4 border-b border-white/5 flex justify-between items-center">
        <h1 className="font-display font-bold text-xl">
          {showOnlyLiked ? t('feed.chats', 'Chats') : t('feed.discover', 'Discover')}
        </h1>
        {!showOnlyLiked && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsBoycottListOpen(true)}
              className="px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 rounded-full text-[11px] font-bold text-red-300 flex items-center gap-1.5 transition-colors"
              title={isFa ? 'افراد بایکوت‌شده' : 'Boycotted Authors'}
            >
              <Ban className="w-3.5 h-3.5" />
              <span>{boycottedAuthors.length}</span>
            </button>
            <button
              onClick={() => setIsFilterModalOpen(true)}
              className="p-2 bg-white/5 rounded-full hover:bg-white/10 transition-colors pointer-events-auto"
            >
              <Filter className="w-4 h-4 text-gray-300" />
            </button>
          </div>
        )}
      </div>

      {/* Floating Feedback Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className={`fixed top-16 left-1/2 -translate-x-1/2 z-[150] max-w-sm w-[92%] px-4 py-3 rounded-2xl border shadow-2xl text-xs font-semibold text-center backdrop-blur-md ${
              toast.variant === 'error'
                ? 'bg-red-950/95 border-red-500/50 text-red-100'
                : toast.variant === 'success'
                ? 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100'
                : 'bg-[#1a1a2e]/95 border-mystic-purple/50 text-white'
            }`}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dedicated Search Section */}
      {!showOnlyLiked && (
        <DiscoverSearchSection
          query={searchQuery}
          onQueryChange={setSearchQuery}
          scope={searchScope}
          onScopeChange={setSearchScope}
          peopleResults={peopleResults}
          isSearching={isSearching}
          onSelectPersonChat={(personId) => navigate(`/chat/${personId}`)}
        />
      )}

      {/* Stories & Secret Admirers (hidden while actively searching so results stay focused) */}
      {!showOnlyLiked && !hasSearchQuery && (
        <>
          <section className="px-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-display font-bold text-sm uppercase tracking-widest text-gray-400">
                {t('feed.stories', 'Cosmic Stories')}
              </h2>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2 snap-x hide-scrollbar">
              <motion.div
                className="relative w-16 h-16 flex-shrink-0 snap-center rounded-full overflow-hidden border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors"
                onClick={() =>
                  showToast(
                    isFa ? 'بخش استوری شخصی به زودی فعال می‌شود.' : 'Personal story upload coming soon!',
                    'info'
                  )
                }
              >
                <span className="text-2xl font-light text-gray-400">+</span>
              </motion.div>

              {[1, 2, 3, 4, 5].map((i) => (
                <motion.div
                  key={i}
                  className="relative w-16 h-16 flex-shrink-0 snap-center rounded-full overflow-hidden border-[3px] border-mystic-purple/80 cursor-pointer p-[2px]"
                  onClick={() =>
                    showToast(isFa ? `در حال مشاهده استوری #${i}` : `Viewing Cosmic Story #${i}`, 'info')
                  }
                >
                  <div className="w-full h-full rounded-full overflow-hidden">
                    <img
                      src={`https://images.unsplash.com/photo-${1500000000000 + i}?w=150&h=150&fit=crop&q=60`}
                      alt="Story"
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          <section className="px-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display font-bold text-sm uppercase tracking-widest text-gray-400">
                {t('feed.admirers', 'Secret Admirers')}
              </h2>
              <span className="text-xs bg-mystic-purple/20 text-mystic-purple px-2 py-1 rounded-full font-bold">
                {likes.length} {t('feed.new', 'New')}
              </span>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-2 snap-x hide-scrollbar">
              {likes.map((like, i) => (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  key={like.id}
                  className="relative w-16 h-16 flex-shrink-0 snap-center rounded-full overflow-hidden border-2 border-mystic-purple/30 group cursor-pointer"
                  onClick={() => handleSecretAdmirerClick(like.id)}
                >
                  <img
                    src={like.blurred_url}
                    alt="Blurred admirer"
                    className={`w-full h-full object-cover transition-transform duration-700 ${
                      like.locked ? 'opacity-80 blur-[4px]' : 'opacity-100 group-hover:scale-110'
                    }`}
                    loading="lazy"
                  />
                  {like.locked && (
                    <div className="absolute inset-0 bg-astral-dark/40 flex items-center justify-center">
                      <Lock className="w-3 h-3 text-white drop-shadow-md" />
                    </div>
                  )}
                </motion.div>
              ))}
              {!hasPremium && (
                <div
                  onClick={() => setIsPremiumModalOpen(true)}
                  className="w-16 h-16 flex-shrink-0 flex items-center justify-center rounded-full border border-dashed border-white/20 text-[9px] uppercase text-center text-gray-500 font-medium cursor-pointer hover:bg-white/5 transition-colors"
                >
                  {t('feed.unlock', 'Unlock')}
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* Main Feed Section */}
      <section className="px-4">
        {!showOnlyLiked && !hasSearchQuery && (
          <div className="flex gap-2 p-1 bg-white/5 rounded-full mb-5 w-full">
            <button
              onClick={() => setFeedType('social')}
              className={`flex-1 text-sm font-medium py-2 rounded-full transition-all ${
                feedType === 'social'
                  ? 'bg-mystic-purple text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t('feed.social', 'Social')}
            </button>
            <button
              onClick={() => setFeedType('matches')}
              className={`flex-1 text-sm font-medium py-2 rounded-full transition-all ${
                feedType === 'matches'
                  ? 'bg-mystic-purple text-white shadow-md'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t('feed.matches_tab', 'Matches')}
            </button>
          </div>
        )}

        {showOnlyLiked && visibleMatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <MessageCircle className="w-16 h-16 text-white/10 mb-4" />
            <h3 className="text-xl font-display font-bold mb-2">
              {t('feed.noChats', 'No Active Conversations')}
            </h3>
            <p className="text-gray-400 text-sm max-w-[250px]">
              {t(
                'feed.empty',
                "The cosmos haven't whispered any messages yet. Start a chat from the Discover page."
              )}
            </p>
            <button
              onClick={() => navigate('/matches')}
              className="mt-8 bg-white/10 hover:bg-white/20 text-white font-medium py-2 px-6 rounded-full transition-colors"
            >
              {t('feed.btn', 'Discover Matches')}
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Quick New Post Composer in Social Tab */}
            {!showOnlyLiked && feedType === 'social' && !hasSearchQuery && (
              <div className="bg-[#161621] border border-white/10 rounded-2xl p-3.5">
                {!showComposer ? (
                  <button
                    type="button"
                    onClick={() => setShowComposer(true)}
                    className="w-full flex items-center justify-between text-xs text-gray-300 hover:text-white transition-colors"
                  >
                    <span>
                      {isFa
                        ? 'افکار یا تجربه کیهانی خودتان را با دیگران به اشتراک بگذارید...'
                        : 'Share a cosmic thought with the community...'}
                    </span>
                    <span className="flex items-center gap-1.5 text-cosmic-gold font-bold shrink-0">
                      <PlusCircle className="w-4 h-4" />
                      {isFa ? 'پست جدید' : 'New Post'}
                    </span>
                  </button>
                ) : (
                  <form onSubmit={handleCreatePost} className="space-y-2.5">
                    <input
                      type="text"
                      dir="auto"
                      value={newPostTopic}
                      onChange={(e) => setNewPostTopic(e.target.value)}
                      placeholder={isFa ? 'موضوع پست (مثلاً: خسوف، رابطه، تاروت)' : 'Topic (e.g. Eclipse, Tarot)'}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cosmic-gold"
                    />
                    <textarea
                      dir="auto"
                      rows={3}
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      placeholder={isFa ? 'متن پست خود را بنویسید...' : 'Write your post...'}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-mystic-purple resize-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowComposer(false)}
                        className="px-3 py-1.5 rounded-xl bg-white/5 text-xs text-gray-400"
                      >
                        {isFa ? 'بستن' : 'Cancel'}
                      </button>
                      <button
                        type="submit"
                        disabled={!newPostContent.trim() || creatingPost}
                        className="px-4 py-1.5 rounded-xl bg-mystic-purple hover:bg-mystic-purple/80 disabled:opacity-40 text-xs font-bold text-white flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        {isFa ? 'انتشار پست' : 'Publish'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Search Posts Heading */}
            {!showOnlyLiked && hasSearchQuery && (
              <div className="flex items-center justify-between text-xs text-gray-400 px-1">
                <span>
                  {isFa
                    ? `پست‌های یافت‌شده (${posts.length})`
                    : `Matching Posts (${posts.length})`}
                </span>
              </div>
            )}

            {/* Social Feed / Search Posts */}
            {!showOnlyLiked && (feedType === 'social' || hasSearchQuery) && (
              <>
                {posts.length === 0 ? (
                  <div className="bg-[#1a1a24] border border-white/5 rounded-2xl p-8 text-center text-sm text-gray-400">
                    {hasSearchQuery
                      ? isFa
                        ? 'پستی مطابق با جستجوی شما پیدا نشد.'
                        : 'No posts match your search.'
                      : isFa
                      ? 'همه پست‌های فعلی بایکوت و پنهان شده‌اند.'
                      : 'All current posts are hidden due to your boycotts.'}
                  </div>
                ) : (
                  posts.map((post) => (
                    <SocialPostCard
                      key={post.id}
                      post={post}
                      onLike={handleLike}
                      onDislike={handleDislike}
                      onAddComment={handleAddComment}
                      onForward={(p) => setForwardTargetPost(p)}
                      onShare={handleShare}
                      onOpenRedFlag={(p) =>
                        setAccModal({
                          isOpen: true,
                          step: 'red-flag',
                          target: {
                            postId: p.id,
                            authorName: p.authorName,
                            postPreview: p.content.slice(0, 90),
                          },
                        })
                      }
                      onRemoveRedFlag={handleRemoveRedFlag}
                      onOpenBoycott={(p) =>
                        setAccModal({
                          isOpen: true,
                          step: 'boycott',
                          target: {
                            postId: p.id,
                            authorName: p.authorName,
                            postPreview: p.content.slice(0, 90),
                          },
                        })
                      }
                      onOpenReport={(p) =>
                        setAccModal({
                          isOpen: true,
                          step: 'report',
                          target: {
                            postId: p.id,
                            authorName: p.authorName,
                            postPreview: p.content.slice(0, 90),
                          },
                        })
                      }
                      onNotify={showToast}
                    />
                  ))
                )}
              </>
            )}

            {/* Matches Tab */}
            {(showOnlyLiked || (!hasSearchQuery && feedType === 'matches')) &&
              visibleMatches.map((match, i) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  delay={i * 0.1}
                  getLocationString={getLocation}
                  onSelectProfile={(m) => setSelectedProfile(m)}
                  onChatClick={(id) => navigate(`/chat/${id}`)}
                />
              ))}
          </div>
        )}
      </section>

      {/* Hierarchical Accountability Modal (Red Flag -> Boycott -> Report) */}
      <AccountabilityModal
        isOpen={accModal.isOpen}
        step={accModal.step}
        target={accModal.target}
        onClose={() => setAccModal((prev) => ({ ...prev, isOpen: false }))}
        onSubmitReason={handleAccountabilitySubmit}
        onProceedToReportAfterBoycott={(target) =>
          setAccModal({ isOpen: true, step: 'report', target })
        }
      />

      {/* Forward Post Modal */}
      <ForwardPostModal
        post={forwardTargetPost}
        matches={visibleMatches}
        onClose={() => setForwardTargetPost(null)}
        onConfirmForward={handleConfirmForward}
      />

      {/* Boycotted Authors Manager Modal */}
      <BoycottedListModal
        isOpen={isBoycottListOpen}
        boycottedAuthors={boycottedAuthors}
        onClose={() => setIsBoycottListOpen(false)}
        onReportBoycotted={(item) => {
          setIsBoycottListOpen(false);
          setAccModal({
            isOpen: true,
            step: 'report',
            target: {
              postId: item.postId,
              authorName: item.authorName,
              postPreview: item.postPreview,
            },
          });
        }}
      />

      {/* Filter Modal */}
      {isFilterModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0, y: '100%' }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#13131a] border-t border-white/10 p-6 rounded-t-3xl w-full max-w-sm relative pb-safe"
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-display text-xl font-bold">
                {t('feed.filters', 'Astral Filters')}
              </h3>
              <button
                onClick={() => setIsFilterModalOpen(false)}
                className="p-2 bg-white/5 rounded-full"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-6">
              <div>
                <label className="text-xs text-gray-400 uppercase font-semibold">
                  {t('feed.minCompatibility', 'Minimum Compatibility')}
                </label>
                <input type="range" className="w-full accent-mystic-purple mt-2" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  {t('feed.ageRange', 'Age Range')}
                </label>
                <div className="flex gap-4">
                  <select className="w-1/2 p-3 bg-[#1a1a24] text-white border border-white/10 rounded-xl focus:border-mystic-purple appearance-none outline-none">
                    <option value="18">18</option>
                    <option value="20">20</option>
                    <option value="25">25</option>
                    <option value="30">30</option>
                  </select>
                  <select className="w-1/2 p-3 bg-[#1a1a24] text-white border border-white/10 rounded-xl focus:border-mystic-purple appearance-none outline-none">
                    <option value="35">35</option>
                    <option value="40">40</option>
                    <option value="50">50</option>
                    <option value="99">99</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-400 uppercase font-semibold">
                  {t('feed.sunSign', 'Sun Sign Preference')}
                </label>
                <select className="w-full mt-2 bg-[#1a1a24] border border-white/10 rounded-xl p-3 text-white appearance-none">
                  <option>{t('feed.anySign', 'Any Sign')}</option>
                  <option>{t('feed.fireSigns', 'Fire Signs (Aries, Leo, Sag)')}</option>
                  <option>{t('feed.waterSigns', 'Water Signs (Cancer, Scorpio, Pisces)')}</option>
                  <option>{t('feed.earthSigns', 'Earth Signs (Taurus, Virgo, Capricorn)')}</option>
                  <option>{t('feed.airSigns', 'Air Signs (Gemini, Libra, Aquarius)')}</option>
                </select>
              </div>
            </div>
            <button
              onClick={() => setIsFilterModalOpen(false)}
              className="w-full mt-8 bg-mystic-purple text-white font-medium py-3.5 rounded-xl shadow-[0_0_20px_rgba(157,78,221,0.3)]"
            >
              {t('feed.apply', 'Apply Cosmic Filter')}
            </button>
          </motion.div>
        </div>
      )}

      {/* Premium Unlock Modal */}
      <AnimatePresence>
        {isPremiumModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setIsPremiumModalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#1a1a24] border border-cosmic-gold/30 shadow-[0_0_50px_rgba(255,215,0,0.1)] w-full max-w-sm rounded-3xl relative overflow-hidden my-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-mystic-purple via-cosmic-gold to-mystic-purple"></div>
              <button
                onClick={() => setIsPremiumModalOpen(false)}
                className="absolute top-4 right-4 p-2 bg-black/40 rounded-full hover:bg-white/10 z-10 transition-colors"
              >
                <X className="w-4 h-4 text-gray-400" />
              </button>

              <div className="p-8 pb-4 text-center">
                <div className="w-16 h-16 bg-gradient-to-br from-cosmic-gold to-mystic-purple rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cosmic-gold/20">
                  <Flame className="w-8 h-8 text-white fill-current" />
                </div>
                <h2 className="font-display font-bold text-2xl mb-2 text-transparent bg-clip-text bg-gradient-to-br from-cosmic-gold to-white relative">
                  {t('premium.title', 'Astral Premium')}
                </h2>
                <p className="text-gray-300 text-sm mb-6 max-w-[280px] mx-auto">
                  {t(
                    'premium.desc',
                    'Unlock your secret admirers, get infinite daily tarots, and see advanced planetary transits.'
                  )}
                </p>
              </div>

              <div className="flex flex-col gap-3 px-6 pb-8">
                <div className="bg-white/5 border border-white/10 p-4 rounded-2xl relative">
                  <h3 className="font-display font-bold text-lg">
                    {t('premium.mortal', 'Mortal Tier')}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {t('premium.basic', 'Basic cosmic alignments')}
                  </p>
                  <div className="mt-4 space-y-2">
                    <p className="text-xs text-gray-300 flex items-center gap-2">
                      <span className="text-emerald-400">✓</span>{' '}
                      {t('premium.feat.matches', '3 Matches per day')}
                    </p>
                    <p className="text-xs text-gray-300 flex items-center gap-2">
                      <span className="text-emerald-400">✓</span>{' '}
                      {t('premium.feat.horoscopes', 'Daily Horoscopes')}
                    </p>
                    <p className="text-xs text-gray-500 flex items-center gap-2">
                      <span>✕</span> {t('premium.feat.hidden', 'Hidden Admirers')}
                    </p>
                  </div>
                  <div className="mt-4 text-right">
                    <span className="font-bold text-lg">{t('premium.free', 'Free')}</span>
                  </div>
                </div>

                <div className="bg-mystic-purple/10 border border-mystic-purple/50 p-4 rounded-2xl relative shadow-[0_0_20px_rgba(157,78,221,0.15)]">
                  <div className="absolute top-0 right-0 bg-mystic-purple text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl rounded-tr-xl uppercase tracking-widest">
                    {t('premium.popular', 'Most Popular')}
                  </div>
                  <h3 className="font-display font-bold text-lg text-mystic-purple">
                    {t('premium.cosmic', 'Cosmic Tier')}
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    {t('premium.cosmicDesc', "Unlock the universe's full potential")}
                  </p>
                  <div className="mt-4 space-y-2">
                    <p className="text-xs text-gray-200 flex items-center gap-2">
                      <span className="text-cosmic-gold font-bold">✓</span>{' '}
                      {t('premium.feat.infinite', 'Infinite Matches')}
                    </p>
                    <p className="text-xs text-gray-200 flex items-center gap-2">
                      <span className="text-cosmic-gold font-bold">✓</span>{' '}
                      {t('premium.feat.seeLikes', 'See Who Likes You')}
                    </p>
                    <p className="text-xs text-gray-200 flex items-center gap-2">
                      <span className="text-cosmic-gold font-bold">✓</span>{' '}
                      {t('premium.feat.advanced', 'Advanced Transit Charts')}
                    </p>
                  </div>
                  <div className="mt-4 flex justify-between items-end">
                    <div className="text-left">
                      <p className="text-[10px] text-gray-400 line-through">
                        {t('premium.price.old', '$19.99/mo')}
                      </p>
                      <p className="font-bold text-2xl text-cosmic-gold">
                        {t('premium.price.new', '$9.99')}
                        <span className="text-xs text-gray-400 font-normal">
                          {t('premium.price.mo', '/mo')}
                        </span>
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setHasPremium(true);
                        setIsPremiumModalOpen(false);
                      }}
                      className="bg-gradient-to-r from-cosmic-gold to-mystic-purple text-white font-bold text-xs uppercase tracking-widest py-2 px-4 rounded-xl hover:scale-105 transition-transform"
                    >
                      {t('premium.upgrade', 'Upgrade Now')}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <ProfileModal
        profile={selectedProfile as any}
        isOpen={!!selectedProfile}
        onClose={() => setSelectedProfile(null)}
      />

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
}
