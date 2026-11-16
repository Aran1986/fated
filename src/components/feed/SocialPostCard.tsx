import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Flame,
  ThumbsDown,
  MessageCircle,
  Send,
  Share2,
  Flag,
  Ban,
  ShieldAlert,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Lock,
  Check,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

export interface PostCommentItem {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: number;
}

export interface AccountabilityReasonItem {
  id: string;
  userName: string;
  reason: string;
  createdAt: number;
  isSelf?: boolean;
}

export interface SocialPostData {
  id: string;
  authorId: string;
  authorName: string;
  authorInitial: string;
  authorAvatar?: string;
  authorSign: string;
  location: string;
  topic: string;
  tags: string[];
  content: string;
  imageUrl?: string;
  createdAt: number;
  likeCount: number;
  dislikeCount: number;
  commentCount: number;
  forwardCount: number;
  shareCount: number;
  redFlagCount: number;
  boycottCount: number;
  reportCount: number;
  authorTotalBoycotts: number;
  authorTotalRedFlags: number;
  warningLevel: "none" | "caution" | "warning" | "critical";
  comments: PostCommentItem[];
  redFlags: AccountabilityReasonItem[];
  boycotts: AccountabilityReasonItem[];
  viewerState: {
    liked: boolean;
    disliked: boolean;
    redFlagged: boolean;
    boycotted: boolean;
    reported: boolean;
  };
}

interface SocialPostCardProps {
  key?: React.Key;
  post: SocialPostData;
  onLike: (postId: string) => void;
  onDislike: (postId: string) => void;
  onAddComment: (postId: string, text: string) => Promise<void>;
  onForward: (post: SocialPostData) => void;
  onShare: (post: SocialPostData) => void;
  onOpenRedFlag: (post: SocialPostData) => void;
  onRemoveRedFlag: (postId: string) => void;
  onOpenBoycott: (post: SocialPostData) => void;
  onOpenReport: (post: SocialPostData) => void;
  onNotify: (message: string, variant?: "info" | "error" | "success") => void;
}

function formatRelativeTime(ts: number, isFa: boolean) {
  const diffMin = Math.max(1, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 60) return isFa ? `${diffMin} دقیقه پیش` : `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return isFa ? `${diffHr} ساعت پیش` : `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return isFa ? `${diffDays} روز پیش` : `${diffDays}d ago`;
}

export default function SocialPostCard({
  post,
  onLike,
  onDislike,
  onAddComment,
  onForward,
  onShare,
  onOpenRedFlag,
  onRemoveRedFlag,
  onOpenBoycott,
  onOpenReport,
  onNotify,
}: SocialPostCardProps) {
  const { locale } = useLanguage();
  const isFa = locale.startsWith("fa");

  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showAccountabilityLog, setShowAccountabilityLog] = useState(false);

  const handleLikeClick = () => {
    if (post.viewerState.redFlagged) {
      onNotify(
        isFa
          ? "شما این پست را رد فلگ کرده‌اید و نمی‌توانید هم‌زمان لایک کنید. ابتدا رد فلگ را بردارید."
          : "You cannot Like a post you Red-Flagged. Remove your Red Flag first.",
        "error"
      );
      return;
    }
    onLike(post.id);
  };

  const handleRedFlagClick = () => {
    if (post.viewerState.liked) {
      onNotify(
        isFa
          ? "نمی‌توانید پستی را که لایک کرده‌اید رد فلگ کنید! ابتدا لایک خود را بردارید."
          : "You cannot Red Flag a post you have Liked. Remove your Like first.",
        "error"
      );
      return;
    }
    if (post.viewerState.redFlagged) {
      if (post.viewerState.boycotted) {
        onNotify(
          isFa ? "این پست پس از رد فلگ بایکوت شده است." : "Already Red-Flagged and Boycotted.",
          "info"
        );
      } else {
        onRemoveRedFlag(post.id);
      }
      return;
    }
    onOpenRedFlag(post);
  };

  const handleBoycottClick = () => {
    if (!post.viewerState.redFlagged) {
      onNotify(
        isFa
          ? "طبق سلسله‌مراتب، پیش از بایکوت کردن باید ابتدا این پست را رد فلگ کنید و علت آن را بنویسید."
          : "Hierarchy rule: You must Red Flag this post with a written reason before Boycotting.",
        "error"
      );
      return;
    }
    onOpenBoycott(post);
  };

  const handleReportClick = () => {
    if (!post.viewerState.boycotted) {
      onNotify(
        isFa
          ? "طبق سلسله‌مراتب، پیش از ریپورت به مدیریت باید ابتدا پست را رد فلگ و سپس نویسنده را بایکوت کنید."
          : "Hierarchy rule: You must Red Flag and Boycott this author before submitting a Report.",
        "error"
      );
      return;
    }
    onOpenReport(post);
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;
    setSubmittingComment(true);
    try {
      await onAddComment(post.id, commentText.trim());
      setCommentText("");
    } finally {
      setSubmittingComment(false);
    }
  };

  const hasAccountabilitySignals = post.redFlagCount > 0 || post.boycottCount > 0;
  const warningStyles =
    post.warningLevel === "critical"
      ? "bg-red-500/15 border-red-500/40 text-red-200"
      : post.warningLevel === "warning"
      ? "bg-amber-500/15 border-amber-500/35 text-amber-200"
      : "bg-orange-500/10 border-orange-500/25 text-orange-200";

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className="bg-[#1a1a24] rounded-2xl p-4 border border-white/10 shadow-md"
    >
      {/* Author Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3 min-w-0">
          {post.authorAvatar ? (
            <img
              src={post.authorAvatar}
              alt={post.authorName}
              className="w-10 h-10 rounded-full object-cover border border-mystic-purple/40 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-mystic-purple/20 flex items-center justify-center font-bold text-mystic-purple border border-mystic-purple/30 shrink-0">
              {post.authorInitial}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-sm text-white truncate">{post.authorName}</h4>
              <span className="text-[10px] text-cosmic-gold/90 bg-cosmic-gold/10 px-2 py-0.5 rounded-md font-semibold">
                {post.authorSign}
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              {formatRelativeTime(post.createdAt, isFa)} • {post.location}
            </p>
          </div>
        </div>

        <span className="text-[10px] text-gray-300 bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg shrink-0">
          #{post.topic}
        </span>
      </div>

      {/* Graduated Social Warning & Public Accountability Banner */}
      {hasAccountabilitySignals && (
        <div className={`mb-3 rounded-xl border p-3 text-xs ${warningStyles}`}>
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                {post.warningLevel === "critical"
                  ? isFa
                    ? "هشدار جدی جامعه: این پست واکنش منفی و بایکوت گسترده داشته است"
                    : "Critical Community Warning: Heavy Red Flags & Boycotts"
                  : isFa
                  ? "هشدار اجتماعی: برخی کاربران نسبت به این پست اعتراض ثبت کرده‌اند"
                  : "Social Accountability Warning on This Post"}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAccountabilityLog((s) => !s)}
              className="text-[11px] underline underline-offset-4 flex items-center gap-1 font-bold hover:opacity-80"
            >
              {isFa
                ? `مشاهده علت‌ها (${post.redFlagCount + post.boycottCount})`
                : `View Reasons (${post.redFlagCount + post.boycottCount})`}
              {showAccountabilityLog ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-4 mt-1.5 text-[11px] opacity-90">
            <span>
              🚩 {post.redFlagCount} {isFa ? "رد فلگ" : "Red Flags"}
            </span>
            <span>
              🚫 {post.boycottCount}{" "}
              {isFa
                ? "نفر به خاطر این پست بایکوت کرده‌اند"
                : "Boycott(s) over this post"}
            </span>
          </div>

          <AnimatePresence>
            {showAccountabilityLog && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 pt-3 border-t border-white/15 space-y-2 overflow-hidden"
              >
                {post.redFlags.map((rf) => (
                  <div key={rf.id} className="bg-black/30 rounded-lg p-2.5 border border-amber-500/20">
                    <div className="flex items-center justify-between text-[10px] text-amber-300 mb-1 font-bold">
                      <span>🚩 {rf.userName} ({isFa ? "رد فلگ" : "Red Flag"})</span>
                      <span className="text-gray-400 font-normal">
                        {formatRelativeTime(rf.createdAt, isFa)}
                      </span>
                    </div>
                    <p dir="auto" className="text-xs text-gray-200 leading-relaxed">
                      {rf.reason}
                    </p>
                  </div>
                ))}
                {post.boycotts.map((by) => (
                  <div key={by.id} className="bg-black/35 rounded-lg p-2.5 border border-red-500/30">
                    <div className="flex items-center justify-between text-[10px] text-red-300 mb-1 font-bold">
                      <span>🚫 {by.userName} ({isFa ? "بایکوت و بلاک" : "Boycott"})</span>
                      <span className="text-gray-400 font-normal">
                        {formatRelativeTime(by.createdAt, isFa)}
                      </span>
                    </div>
                    <p dir="auto" className="text-xs text-gray-200 leading-relaxed">
                      {by.reason}
                    </p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Post Content */}
      <p dir="auto" className="text-sm text-gray-200 mb-3 leading-relaxed">
        {post.content}
      </p>

      {post.imageUrl && (
        <div className="rounded-xl overflow-hidden h-44 bg-black mb-3">
          <img
            src={post.imageUrl}
            alt={post.topic}
            className="w-full h-full object-cover opacity-90"
            loading="lazy"
          />
        </div>
      )}

      {/* Row 1: Like, Dislike, Comment, Forward, Share */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/5 text-xs font-semibold">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={handleLikeClick}
            className={`flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-colors ${
              post.viewerState.liked
                ? "text-cosmic-gold bg-cosmic-gold/10"
                : post.viewerState.redFlagged
                ? "text-gray-600 cursor-not-allowed"
                : "text-gray-400 hover:text-cosmic-gold hover:bg-white/5"
            }`}
            title={isFa ? "لایک" : "Like"}
          >
            <Flame className={`w-4 h-4 ${post.viewerState.liked ? "fill-cosmic-gold" : ""}`} />
            <span>{post.likeCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onDislike(post.id)}
            className={`flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-colors ${
              post.viewerState.disliked
                ? "text-sky-400 bg-sky-500/10"
                : "text-gray-400 hover:text-sky-300 hover:bg-white/5"
            }`}
            title={isFa ? "دیسلایک" : "Dislike"}
          >
            <ThumbsDown className="w-4 h-4" />
            <span>{post.dislikeCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowComments((s) => !s)}
            className={`flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-colors ${
              showComments
                ? "text-mystic-purple bg-mystic-purple/10"
                : "text-gray-400 hover:text-mystic-purple hover:bg-white/5"
            }`}
            title={isFa ? "کامنت" : "Comments"}
          >
            <MessageCircle className="w-4 h-4" />
            <span>{post.commentCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onForward(post)}
            className="flex items-center gap-1.5 py-1.5 px-2 rounded-lg text-gray-400 hover:text-emerald-400 hover:bg-white/5 transition-colors"
            title={isFa ? "فوروارد" : "Forward"}
          >
            <Send className="w-3.5 h-3.5" />
            <span>{post.forwardCount}</span>
          </button>

          <button
            type="button"
            onClick={() => onShare(post)}
            className="flex items-center gap-1.5 py-1.5 px-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition-colors"
            title={isFa ? "اشتراک‌گذاری" : "Share"}
          >
            <Share2 className="w-4 h-4" />
            <span>{post.shareCount}</span>
          </button>
        </div>
      </div>

      {/* Row 2: 3-Step Graduated Social Accountability Hierarchy (Red Flag -> Boycott -> Report) */}
      <div className="mt-2 pt-2.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] text-gray-500">
          {isFa ? "واکنش اجتماعی سلسله‌مراتبی:" : "Graduated Accountability:"}
        </span>
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Step 1: Red Flag */}
          <button
            type="button"
            onClick={handleRedFlagClick}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
              post.viewerState.redFlagged
                ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                : post.viewerState.liked
                ? "bg-white/5 border-white/5 text-gray-600 cursor-not-allowed"
                : "bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20"
            }`}
          >
            <Flag className="w-3.5 h-3.5" />
            <span>
              {post.viewerState.redFlagged
                ? isFa
                  ? `رد فلگ شد (${post.redFlagCount})`
                  : `Red-Flagged (${post.redFlagCount})`
                : isFa
                ? `۱. رد فلگ (${post.redFlagCount})`
                : `1. Red Flag (${post.redFlagCount})`}
            </span>
            {post.viewerState.redFlagged && <Check className="w-3 h-3" />}
          </button>

          {/* Step 2: Boycott */}
          <button
            type="button"
            onClick={handleBoycottClick}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
              post.viewerState.redFlagged
                ? "bg-red-500/15 border-red-500/35 text-red-400 hover:bg-red-500/25"
                : "bg-white/5 border-white/5 text-gray-500 hover:text-gray-300"
            }`}
          >
            {!post.viewerState.redFlagged ? (
              <Lock className="w-3 h-3 opacity-70" />
            ) : (
              <Ban className="w-3.5 h-3.5" />
            )}
            <span>
              {isFa
                ? `۲. بایکوت (${post.boycottCount})`
                : `2. Boycott (${post.boycottCount})`}
            </span>
          </button>

          {/* Step 3: Report */}
          <button
            type="button"
            onClick={handleReportClick}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
              post.viewerState.boycotted
                ? "bg-rose-600/20 border-rose-500/50 text-rose-300 hover:bg-rose-600/30"
                : "bg-white/5 border-white/5 text-gray-500 hover:text-gray-300"
            }`}
          >
            {!post.viewerState.boycotted ? (
              <Lock className="w-3 h-3 opacity-70" />
            ) : (
              <ShieldAlert className="w-3.5 h-3.5" />
            )}
            <span>{isFa ? "۳. ریپورت" : "3. Report"}</span>
          </button>
        </div>
      </div>

      {/* Expandable Comments Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 pt-3 border-t border-white/10 space-y-3 overflow-hidden"
          >
            {post.comments.length === 0 ? (
              <p className="text-xs text-gray-500">
                {isFa ? "هنوز کامنتی ثبت نشده. اولین نظر را بنویسید!" : "No comments yet."}
              </p>
            ) : (
              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {post.comments.map((c) => (
                  <div key={c.id} className="bg-black/30 rounded-xl p-2.5 border border-white/5">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="font-bold text-gray-200">{c.userName}</span>
                      <span className="text-gray-500 text-[10px]">
                        {formatRelativeTime(c.createdAt, isFa)}
                      </span>
                    </div>
                    <p dir="auto" className="text-xs text-gray-300 leading-relaxed">
                      {c.text}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                type="text"
                dir="auto"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={isFa ? "نظر خود را بنویسید..." : "Write a comment..."}
                className="flex-1 bg-black/40 border border-white/10 focus:border-mystic-purple rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!commentText.trim() || submittingComment}
                className="px-3.5 py-2 rounded-xl bg-mystic-purple hover:bg-mystic-purple/80 disabled:opacity-40 text-white text-xs font-bold transition-colors"
              >
                {isFa ? "ارسال" : "Post"}
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}
