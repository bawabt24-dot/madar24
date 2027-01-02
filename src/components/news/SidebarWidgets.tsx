"use client";

import React, { useState } from "react";
import Link from "next/link";
import { TrendingUp, Feather, CheckCircle2 } from "lucide-react";
import AdUnit from "./AdUnit";

interface TrendingItem {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  views: number;
}

interface OpinionItem {
  id: string;
  title: string;
  slug: string;
  author: {
    name: string;
    avatar: string | null;
    title: string;
  };
}

interface PollData {
  id: string;
  question: string;
  options: { id: string; label: string; votes: number }[];
}

interface SidebarWidgetsProps {
  mostRead: TrendingItem[];
  opinions: OpinionItem[];
  poll: PollData | null;
}

export default function SidebarWidgets({
  mostRead,
  opinions,
  poll: initialPoll,
}: SidebarWidgetsProps) {
  const [poll, setPoll] = useState<PollData | null>(initialPoll);
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [voted, setVoted] = useState(false);
  const [voting, setVoting] = useState(false);

  const handleVote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOption || voting) return;
    setVoting(true);
    try {
      const res = await fetch("/api/polls/vote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ optionId: selectedOption }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.poll) setPoll(data.poll);
        setVoted(true);
      }
    } finally {
      setVoting(false);
    }
  };

  const totalVotes =
    poll?.options.reduce((acc, o) => acc + o.votes, 0) || 1;

  return (
    <aside className="flex flex-col gap-5">
      {/* Ad Slot */}
      <AdUnit
        slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR}
        format="rectangle"
        fallback={
          <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 rounded border border-red-200 bg-gradient-to-b from-[#2f2f2f] to-[#1f1f1f] p-5 text-center text-white shadow-sm">
            <span className="rounded bg-[#c90000] px-3 py-1 text-xs font-black">
              مساحة إعلانية 300×250
            </span>
            <div className="text-base font-black">
              للاشتراك والإعلان على وكالة مصر 27
            </div>
            <p className="text-xs text-gray-300">
              تواصل مع قسم الإعلانات والتسويق مباشرة:
            </p>
            <div className="flex flex-col gap-2 text-sm font-black" dir="ltr">
              <a
                href="tel:01068280897"
                className="rounded bg-white px-4 py-1.5 text-[#c90000] transition hover:bg-red-50"
              >
                01068280897
              </a>
              <a
                href="tel:01021915555"
                className="rounded bg-[#c90000] px-4 py-1.5 text-white transition hover:bg-[#a30000]"
              >
                01021915555
              </a>
            </div>
          </div>
        }
      />

      {/* Follow on Facebook Card */}
      <a
        href="https://www.facebook.com/profile.php?id=61598322603502"
        target="_blank"
        rel="noreferrer"
        className="flex items-center justify-between rounded bg-[#1877f2] px-4 py-3 text-white shadow-sm transition hover:bg-[#166fe5]"
      >
        <div>
          <div className="text-sm font-black">تابع وكالة مصر 27 على فيسبوك</div>
          <div className="text-[11px] text-blue-100">
            أحدث الأخبار العاجلة لحظة بلحظة
          </div>
        </div>
        <span className="rounded bg-white px-3 py-1 text-xs font-extrabold text-[#1877f2]">
          متابعة
        </span>
      </a>

      {/* كتاب وآراء (Opinion & Writers) */}
      {opinions.length > 0 && (
        <div className="overflow-hidden rounded bg-white shadow-sm">
          <div className="flex items-center justify-between bg-[#333333] px-3.5 py-2.5 text-white">
            <h3 className="flex items-center gap-1.5 text-sm font-extrabold">
              <Feather className="h-4 w-4 text-[#c90000]" />
              <span>كتاب وآراء</span>
            </h3>
            <Link
              href="/category/opinions"
              className="text-xs font-bold text-red-300 hover:underline"
            >
              المزيد
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 lg:grid-cols-1">
            {opinions.slice(0, 4).map((op) => (
              <Link
                key={op.id}
                href={`/news/${op.slug}`}
                className="group flex items-center gap-3 rounded bg-[#f5f5f5] p-2.5 transition hover:bg-[#ebebeb]"
              >
                <img
                  src={op.author.avatar || "/images/seed/admin.svg"}
                  alt={op.author.name}
                  className="h-16 w-14 shrink-0 rounded-sm object-cover shadow-sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-extrabold text-[#c90000]">
                    {op.author.name}
                  </div>
                  <h4 className="mt-1 line-clamp-2 text-xs font-bold leading-relaxed text-gray-900 group-hover:text-[#c90000]">
                    {op.title}
                  </h4>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* الأكثر قراءة / Trending */}
      {mostRead.length > 0 && (
        <div className="overflow-hidden rounded bg-white shadow-sm">
          <div className="flex items-center gap-2 bg-[#c90000] px-3.5 py-2.5 text-white">
            <TrendingUp className="h-4 w-4" />
            <h3 className="text-sm font-extrabold">الأكثر قراءة | Trending</h3>
          </div>
          <div className="p-3">
            {/* Top Featured Card */}
            <Link
              href={`/news/${mostRead[0].slug}`}
              className="group mb-3 block overflow-hidden rounded bg-[#f5f5f5]"
            >
              <div className="aspect-[16/9] overflow-hidden">
                <img
                  src={mostRead[0].coverImage}
                  alt={mostRead[0].title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <h4 className="p-2.5 text-sm font-extrabold leading-relaxed text-gray-900 group-hover:text-[#c90000]">
                {mostRead[0].title}
              </h4>
            </Link>

            {/* Headline List */}
            <ul className="divide-y divide-gray-100">
              {mostRead.slice(1, 8).map((item, idx) => (
                <li key={item.id}>
                  <Link
                    href={`/news/${item.slug}`}
                    className={`block py-2.5 text-xs font-bold leading-relaxed transition hover:text-[#c90000] ${
                      idx % 2 === 0 ? "text-gray-900" : "text-[#c90000]"
                    }`}
                  >
                    • {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* استطلاع رأي (Reader Poll) */}
      {poll && (
        <div className="overflow-hidden rounded bg-white shadow-sm">
          <div className="bg-[#333333] px-3.5 py-2.5 text-white">
            <h3 className="text-sm font-extrabold">استطلاع رأي</h3>
          </div>
          <form onSubmit={handleVote} className="p-3.5">
            <h4 className="mb-3 text-sm font-bold leading-relaxed text-gray-900">
              {poll.question}
            </h4>

            <div className="space-y-2.5">
              {poll.options.map((opt) => {
                const pct = Math.round((opt.votes / totalVotes) * 100);
                return (
                  <label
                    key={opt.id}
                    className="block cursor-pointer rounded border border-gray-200 p-2 text-xs transition hover:border-[#c90000]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 font-bold text-gray-800">
                        {!voted && (
                          <input
                            type="radio"
                            name="pollOption"
                            value={opt.id}
                            checked={selectedOption === opt.id}
                            onChange={() => setSelectedOption(opt.id)}
                            className="accent-[#c90000]"
                          />
                        )}
                        <span>{opt.label}</span>
                      </span>
                      {voted && (
                        <span className="font-extrabold text-[#c90000]">
                          {pct}%
                        </span>
                      )}
                    </div>
                    {voted && (
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded bg-gray-100">
                        <div
                          className="h-full bg-[#c90000]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    )}
                  </label>
                );
              })}
            </div>

            {!voted ? (
              <button
                type="submit"
                disabled={!selectedOption || voting}
                className="mt-3 w-full rounded bg-[#c90000] py-2 text-xs font-extrabold text-white transition hover:bg-[#a30000] disabled:opacity-50"
              >
                {voting ? "جاري التصويت..." : "تصويت"}
              </button>
            ) : (
              <div className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                <span>شكراً لمشاركتك ({totalVotes} صوت)</span>
              </div>
            )}
          </form>
        </div>
      )}
    </aside>
  );
}
