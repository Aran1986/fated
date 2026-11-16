import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Flag,
  Ban,
  ShieldAlert,
  Send,
  AlertTriangle,
  CheckCircle2,
  Copy,
} from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";
import { SocialPostData } from "./SocialPostCard";
import { MatchDetails } from "./MatchCard";

export type AccountabilityStep = "red-flag" | "boycott" | "report";

export interface BoycottedAuthorRecord {
  postId: string;
  authorId: string;
  authorName: string;
  postPreview: string;
  reason: string;
  createdAt: number;
  alreadyReported: boolean;
  reportReason?: string;
}

interface AccountabilityModalProps {
  isOpen: boolean;
  step: AccountabilityStep;
  target: {
    postId: string;
    authorName: string;
    postPreview: string;
  } | null;
  onClose: () => void;
  onSubmitReason: (
    postId: string,
    step: AccountabilityStep,
    reason: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onProceedToReportAfterBoycott: (target: {
    postId: string;
    authorName: string;
    postPreview: string;
  }) => void;
}

export function AccountabilityModal({
  isOpen,
  step,
  target,
  onClose,
  onSubmitReason,
  onProceedToReportAfterBoycott,
}: AccountabilityModalProps) {
  const { locale } = useLanguage();
  const isFa = locale.startsWith("fa");

  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [boycottDone, setBoycottDone] = useState(false);

  useEffect(() => {
    setReason("");
    setError(null);
    setSubmitting(false);
    setBoycottDone(false);
  }, [isOpen, step, target?.postId]);

  if (!isOpen || !target) return null;

  const trimmed = reason.trim();
  const isValid = trimmed.length >= 5;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) {
      setError(
        isFa
          ? "نوشتن توضیح و علت الزامی است (حداقل ۵ کاراکتر). بدون توضیح ثبت نمی‌شود."
          : "Writing an explanation is required (at least 5 characters)."
      );
      return;
    }

    setSubmitting(true);
    setError(null);
    const res = await onSubmitReason(target.postId, step, trimmed);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || (isFa ? "خطا در ثبت درخواست" : "Submission failed"));
      return;
    }

    if (step === "boycott") {
      setBoycottDone(true);
    } else {
      onClose();
    }
  };

  const stepMeta = {
    "red-flag": {
      icon: Flag,
      accent: "text-amber-400",
      border: "border-amber-500/30",
      btnBg: "bg-amber-500 hover:bg-amber-600 text-black",
      titleFa: "گام ۱: ثبت رد فلگ (هشدار عمومی)",
      titleEn: "Step 1: Submit Red Flag (Public Warning)",
      descFa:
        "با ثبت رد فلگ، هم به صاحب پست هشدار می‌دهید که این مسیر مخالفان جدی دارد و هم دلیل شما برای دیگران قابل خواندن خواهد بود.",
      descEn:
        "Red-flagging warns the creator about serious opposition and makes your explanation publicly readable.",
      placeholderFa: "بنویسید دقیقاً به چه علت این پست از نظر شما مشکل‌دار یا زیانبار است...",
      placeholderEn: "Explain clearly why you believe this post is harmful or problematic...",
      submitFa: "ثبت رد فلگ و انتشار دلیل",
      submitEn: "Submit Red Flag",
    },
    boycott: {
      icon: Ban,
      accent: "text-red-400",
      border: "border-red-500/35",
      btnBg: "bg-red-500 hover:bg-red-600 text-white",
      titleFa: "گام ۲: بایکوت عمومی نویسنده",
      titleEn: "Step 2: Boycott Author",
      descFa:
        "بایکوت مانند بلاک عمل می‌کند و تمام محتوای این کاربر از فید شما پنهان می‌شود؛ اما برخلاف بلاک معمولی، به نویسنده هشدار داده می‌شود و همه می‌بینند چند نفر و به چه علت او را بایکوت کرده‌اند.",
      descEn:
        "Boycotting hides all content from this author (like a block), notifies them why they were boycotted over this post, and logs your reason publicly.",
      placeholderFa: "علت بایکوت کردن این کاربر به خاطر این پست را بنویسید...",
      placeholderEn: "Write your reason for boycotting this author over this post...",
      submitFa: "تایید بایکوت و بلاک عمومی",
      submitEn: "Confirm Public Boycott",
    },
    report: {
      icon: ShieldAlert,
      accent: "text-rose-400",
      border: "border-rose-500/35",
      btnBg: "bg-rose-600 hover:bg-rose-700 text-white",
      titleFa: "گام ۳: ریپورت به مدیریت اپلیکیشن",
      titleEn: "Step 3: Report to App Moderators",
      descFa:
        "پس از رد فلگ و بایکوت، می‌توانید این پست و نویسنده را با توضیح کامل به تیم مدیریت اکوسیستم گزارش دهید تا پیگیری شود.",
      descEn:
        "Now that you have Red-Flagged and Boycotted this author, submit your detailed report to the platform moderation team.",
      placeholderFa: "توضیح نهایی خود را برای بررسی توسط تیم مدیریت بنویسید...",
      placeholderEn: "Write your report details for ecosystem moderators...",
      submitFa: "ارسال ریپورت نهایی به مدیریت",
      submitEn: "Submit Moderation Report",
    },
  }[step];

  const Icon = stepMeta.icon;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.94, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.94, y: 12 }}
          onClick={(e) => e.stopPropagation()}
          className={`bg-[#151520] border ${stepMeta.border} rounded-3xl w-full max-w-md p-6 shadow-2xl relative`}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400"
          >
            <X className="w-4 h-4" />
          </button>

          {/* 3-Step Indicator */}
          <div className="flex items-center gap-2 mb-4 text-[10px] font-bold">
            <span
              className={`px-2 py-1 rounded-md ${
                step === "red-flag"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "bg-emerald-500/15 text-emerald-300"
              }`}
            >
              {isFa ? "۱. رد فلگ" : "1. Red Flag"}
            </span>
            <span className="text-gray-600">←</span>
            <span
              className={`px-2 py-1 rounded-md ${
                step === "boycott"
                  ? "bg-red-500/20 text-red-300 border border-red-500/40"
                  : step === "report"
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-white/5 text-gray-500"
              }`}
            >
              {isFa ? "۲. بایکوت" : "2. Boycott"}
            </span>
            <span className="text-gray-600">←</span>
            <span
              className={`px-2 py-1 rounded-md ${
                step === "report"
                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                  : "bg-white/5 text-gray-500"
              }`}
            >
              {isFa ? "۳. ریپورت" : "3. Report"}
            </span>
          </div>

          {boycottDone ? (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-3 text-emerald-400">
                <CheckCircle2 className="w-7 h-7 shrink-0" />
                <h3 className="font-display font-bold text-base">
                  {isFa
                    ? `${target.authorName} بایکوت شد`
                    : `${target.authorName} has been Boycotted`}
                </h3>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                {isFa
                  ? "محتوای این کاربر از فید شما پنهان شد، علت بایکوت در سوابق عمومی پست ثبت گردید و هشدار بایکوت برای نویسنده ارسال شد."
                  : "Their content is now hidden from your feed, your reason was logged publicly on the post, and an alert was sent to the author."}
              </p>
              <div className="bg-rose-500/10 border border-rose-500/25 rounded-xl p-3 text-xs text-rose-200">
                {isFa
                  ? "اکنون که این کاربر را بایکوت کرده‌اید، در صورت نیاز می‌توانید گام ۳ (ریپورت به مدیریت اپلیکیشن) را نیز ثبت کنید."
                  : "Now that you have boycotted this author, you can optionally proceed to Step 3 (Report to app moderators)."}
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-200"
                >
                  {isFa ? "بستن" : "Close"}
                </button>
                <button
                  type="button"
                  onClick={() => onProceedToReportAfterBoycott(target)}
                  className="flex-[1.5] py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white flex items-center justify-center gap-1.5"
                >
                  <ShieldAlert className="w-4 h-4" />
                  {isFa ? "گام ۳: ریپورت به مدیریت" : "Step 3: Report"}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2.5">
                <Icon className={`w-5 h-5 ${stepMeta.accent} shrink-0`} />
                <h3 className="font-display font-bold text-base text-white">
                  {isFa ? stepMeta.titleFa : stepMeta.titleEn}
                </h3>
              </div>

              <div className="bg-black/35 border border-white/5 rounded-xl p-3 text-xs text-gray-400">
                <span className="font-bold text-gray-200">{target.authorName}: </span>
                <span className="italic">«{target.postPreview}»</span>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed">
                {isFa ? stepMeta.descFa : stepMeta.descEn}
              </p>

              <div>
                <label className="block text-[11px] font-bold text-gray-300 mb-1.5">
                  {isFa ? "توضیح و علت (اجباری):" : "Written Explanation (Required):"}
                </label>
                <textarea
                  dir="auto"
                  rows={4}
                  value={reason}
                  onChange={(e) => {
                    setReason(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={isFa ? stepMeta.placeholderFa : stepMeta.placeholderEn}
                  className="w-full bg-black/50 border border-white/15 focus:border-cosmic-gold rounded-xl p-3 text-sm text-white placeholder:text-gray-500 focus:outline-none resize-none"
                />
                <div className="flex justify-between items-center mt-1 text-[10px]">
                  <span className={isValid ? "text-emerald-400" : "text-amber-400"}>
                    {isValid
                      ? isFa
                        ? "توضیح معتبر و قابل پیگیری است"
                        : "Explanation ready"
                      : isFa
                      ? "حداقل ۵ کاراکتر توضیح بنویسید"
                      : "Minimum 5 characters required"}
                  </span>
                  <span className="text-gray-500">{trimmed.length}</span>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-2.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-gray-300"
                >
                  {isFa ? "انصراف" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={!isValid || submitting}
                  className={`flex-[1.6] py-2.5 rounded-xl text-xs font-bold transition-colors disabled:opacity-40 ${stepMeta.btnBg}`}
                >
                  {submitting
                    ? isFa
                      ? "در حال ثبت..."
                      : "Submitting..."
                    : isFa
                    ? stepMeta.submitFa
                    : stepMeta.submitEn}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

interface ForwardPostModalProps {
  post: SocialPostData | null;
  matches: MatchDetails[];
  onClose: () => void;
  onConfirmForward: (postId: string, targetName: string) => Promise<void>;
}

export function ForwardPostModal({
  post,
  matches,
  onClose,
  onConfirmForward,
}: ForwardPostModalProps) {
  const { locale } = useLanguage();
  const isFa = locale.startsWith("fa");
  const [sendingTo, setSendingTo] = useState<string | null>(null);

  if (!post) return null;

  const handlePick = async (name: string) => {
    setSendingTo(name);
    await onConfirmForward(post.id, name);
    setSendingTo(null);
    onClose();
  };

  const handleCopyText = async () => {
    try {
      await navigator.clipboard?.writeText(`${post.authorName}: ${post.content}`);
    } catch {}
    await onConfirmForward(post.id, isFa ? "کلیپ‌بورد" : "Clipboard");
    onClose();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[130] bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      >
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#151520] border border-white/10 rounded-3xl w-full max-w-md p-5 shadow-2xl"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-bold text-base text-white flex items-center gap-2">
              <Send className="w-4 h-4 text-emerald-400" />
              {isFa ? "فوروارد پست برای دیگران" : "Forward Post"}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="bg-black/35 border border-white/5 rounded-xl p-3 mb-4 text-xs text-gray-300 line-clamp-2">
            <span className="font-bold text-white">{post.authorName}: </span>
            {post.content}
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto mb-4">
            {matches.map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={sendingTo !== null}
                onClick={() => handlePick(m.full_name)}
                className="w-full flex items-center justify-between p-2.5 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={m.profile_picture_url}
                    alt={m.full_name}
                    className="w-9 h-9 rounded-full object-cover"
                  />
                  <div className="text-left">
                    <div className="text-xs font-bold text-white">{m.full_name}</div>
                    <div className="text-[10px] text-gray-400">{m.sun_sign}</div>
                  </div>
                </div>
                <span className="text-xs font-bold text-emerald-400">
                  {sendingTo === m.full_name
                    ? isFa
                      ? "در حال ارسال..."
                      : "Sending..."
                    : isFa
                    ? "فوروارد"
                    : "Send"}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleCopyText}
            className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center justify-center gap-2"
          >
            <Copy className="w-3.5 h-3.5" />
            {isFa ? "کپی متن برای فوروارد دستی" : "Copy Post Text to Forward"}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

interface BoycottedListModalProps {
  isOpen: boolean;
  boycottedAuthors: BoycottedAuthorRecord[];
  onClose: () => void;
  onReportBoycotted: (item: BoycottedAuthorRecord) => void;
}

export function BoycottedListModal({
  isOpen,
  boycottedAuthors,
  onClose,
  onReportBoycotted,
}: BoycottedListModalProps) {
  const { locale } = useLanguage();
  const isFa = locale.startsWith("fa");

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[125] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.94, y: 12 }}
          animate={{ scale: 1, y: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-[#151520] border border-red-500/25 rounded-3xl w-full max-w-md p-6 shadow-2xl relative max-h-[80vh] overflow-y-auto"
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400"
          >
            <X className="w-4 h-4" />
          </button>

          <h3 className="font-display font-bold text-base text-white flex items-center gap-2 mb-2">
            <Ban className="w-5 h-5 text-red-400" />
            {isFa ? "افراد بایکوت‌شده توسط شما" : "Authors You Boycotted"}
          </h3>
          <p className="text-xs text-gray-400 mb-4 leading-relaxed">
            {isFa
              ? "محتوای این افراد در فید شما پنهان شده و دلایل بایکوت شما در سوابق پست‌ها ثبت شده است. در صورت نیاز می‌توانید گام ۳ (ریپورت به مدیریت) را برای آن‌ها ارسال کنید."
              : "Content from these authors is hidden from your feed. You can submit Step 3 (Report to moderators) for any boycotted post below."}
          </p>

          {boycottedAuthors.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-8">
              {isFa ? "هنوز هیچ کاربری را بایکوت نکرده‌اید." : "You haven't boycotted anyone yet."}
            </p>
          ) : (
            <div className="space-y-3">
              {boycottedAuthors.map((item) => (
                <div
                  key={item.postId}
                  className="bg-black/40 border border-white/10 rounded-2xl p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-white">{item.authorName}</span>
                    {item.alreadyReported ? (
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/15 px-2 py-1 rounded-lg">
                        {isFa ? "ریپورت ارسال شد ✓" : "Reported ✓"}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onReportBoycotted(item)}
                        className="text-[11px] font-bold text-rose-300 bg-rose-600/20 hover:bg-rose-600/35 border border-rose-500/40 px-2.5 py-1 rounded-lg flex items-center gap-1"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        {isFa ? "گام ۳: ریپورت" : "Step 3: Report"}
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400 italic">«{item.postPreview}»</p>
                  <div className="text-xs text-red-200 bg-red-500/10 border border-red-500/20 rounded-xl p-2">
                    <span className="font-bold text-red-300">
                      {isFa ? "دلیل بایکوت شما: " : "Your reason: "}
                    </span>
                    {item.reason}
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
