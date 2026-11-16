import React from "react";
import { Search, X, User, FileText, ShieldOff, MessageCircle } from "lucide-react";
import { useLanguage } from "../../contexts/LanguageContext";

export interface SearchPersonResult {
  id: string;
  name: string;
  sign: string;
  locationEn: string;
  locationFa: string;
  bioEn: string;
  bioFa: string;
  avatarUrl: string;
  topics: string[];
  compatibility?: number;
  boycotted?: boolean;
}

interface DiscoverSearchSectionProps {
  query: string;
  onQueryChange: (val: string) => void;
  scope: "all" | "posts" | "people";
  onScopeChange: (scope: "all" | "posts" | "people") => void;
  peopleResults: SearchPersonResult[];
  isSearching: boolean;
  onSelectPersonChat: (personId: string) => void;
}

const QUICK_TOPICS_FA = ["خسوف", "رتروگراد", "تاروت", "روانشناسی", "عشق"];
const QUICK_TOPICS_EN = ["eclipse", "retrograde", "tarot", "psychology", "love"];

export default function DiscoverSearchSection({
  query,
  onQueryChange,
  scope,
  onScopeChange,
  peopleResults,
  isSearching,
  onSelectPersonChat,
}: DiscoverSearchSectionProps) {
  const { locale } = useLanguage();
  const isFa = locale.startsWith("fa");
  const quickTopics = isFa ? QUICK_TOPICS_FA : QUICK_TOPICS_EN;
  const hasQuery = query.trim().length > 0;

  return (
    <section className="px-4">
      <div className="bg-[#161621] border border-white/10 rounded-2xl p-4 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-cosmic-gold" />
            <h2 className="font-display font-bold text-xs uppercase tracking-wider text-gray-200">
              {isFa ? "جستجوی موضوعات، پست‌ها و افراد" : "Search Topics, Posts & People"}
            </h2>
          </div>
          {hasQuery && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              className="text-[11px] text-gray-400 hover:text-white flex items-center gap-1 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              {isFa ? "پاک کردن" : "Clear"}
            </button>
          )}
        </div>

        {/* Search Input */}
        <div className="relative mb-3">
          <Search className="w-4 h-4 text-gray-500 absolute top-1/2 -translate-y-1/2 left-3.5 pointer-events-none" />
          <input
            type="text"
            dir="auto"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder={
              isFa
                ? "نام فرد، نشان تولد یا موضوع (مثلاً خسوف، تاروت، Darius)..."
                : "Search a person, zodiac sign, or topic (e.g. eclipse, tarot)..."
            }
            className="w-full bg-black/40 border border-white/10 focus:border-mystic-purple rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-gray-500 focus:outline-none transition-colors"
          />
        </div>

        {/* Scope Selector + Topic Chips */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
            {(
              [
                { id: "all", labelFa: "همه", labelEn: "All" },
                { id: "posts", labelFa: "موضوع و پست", labelEn: "Topics & Posts", icon: FileText },
                { id: "people", labelFa: "افراد", labelEn: "People", icon: User },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onScopeChange(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors flex items-center gap-1.5 ${
                  scope === tab.id
                    ? "bg-mystic-purple text-white shadow"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                {tab.labelFa && isFa ? tab.labelFa : tab.labelEn}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto hide-scrollbar">
            {quickTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => onQueryChange(query === topic ? "" : topic)}
                className={`px-2.5 py-1 rounded-lg text-[11px] border transition-colors shrink-0 ${
                  query.trim().toLowerCase() === topic.toLowerCase()
                    ? "bg-cosmic-gold/20 border-cosmic-gold/50 text-cosmic-gold"
                    : "bg-white/5 border-white/5 text-gray-400 hover:text-white hover:border-white/15"
                }`}
              >
                #{topic}
              </button>
            ))}
          </div>
        </div>

        {/* People Results Sub-panel when searching */}
        {hasQuery && scope !== "posts" && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold text-cosmic-gold flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                {isFa ? `افراد مرتبط (${peopleResults.length})` : `Matching People (${peopleResults.length})`}
              </span>
              {isSearching && (
                <span className="text-[11px] text-gray-400">
                  {isFa ? "در حال جستجو..." : "Searching..."}
                </span>
              )}
            </div>

            {peopleResults.length === 0 ? (
              <p className="text-xs text-gray-500 py-1">
                {isFa ? "فردی با این مشخصات پیدا نشد." : "No matching people found."}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {peopleResults.map((person) => (
                  <div
                    key={person.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-black/30 border border-white/5"
                  >
                    <img
                      src={person.avatarUrl}
                      alt={person.name}
                      className="w-10 h-10 rounded-full object-cover border border-white/15 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-white truncate">{person.name}</span>
                        <span className="text-[10px] text-mystic-purple font-semibold">
                          • {person.sign}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 truncate">
                        {isFa ? person.bioFa : person.bioEn}
                      </p>
                    </div>
                    {person.boycotted ? (
                      <span className="text-[10px] text-red-400 bg-red-500/10 border border-red-500/20 px-2 py-1 rounded-lg flex items-center gap-1 shrink-0">
                        <ShieldOff className="w-3 h-3" />
                        {isFa ? "بایکوت‌شده" : "Boycotted"}
                      </span>
                    ) : (
                      !person.id.startsWith("author_") && (
                        <button
                          type="button"
                          onClick={() => onSelectPersonChat(person.id)}
                          className="p-2 rounded-lg bg-mystic-purple/20 hover:bg-mystic-purple/40 text-mystic-purple transition-colors shrink-0"
                          title={isFa ? "شروع گفتگو" : "Chat"}
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </button>
                      )
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
