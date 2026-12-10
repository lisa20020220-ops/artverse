"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, BookOpen, Lock, Check, DoorOpen } from "lucide-react";
import AvatarFace from "./AvatarFace";
import PlazaArt from "./PlazaArt";
import { LivePill, useLiveCounts } from "./LiveCount";
import { AVATAR_COLORS, ITEMS, type Item } from "@/lib/atelier/items";
import { saveAvatar } from "@/actions/atelier";

type Props = {
  nickname: string;
  ticketNo: number;
  issued: string;
  avatar: { color: string; item: string };
  unlocked: Item[];
  counts: { total: number; rooms: Record<string, number> };
  rooms: { id: string; no: number; title: string; artworks: number }[];
  progress: { n: number; total: number };
};

/** ① 티켓 & 광장 로비: 입장권 발급 → 아바타 꾸미기 → 전시실 고르기 (이용자 여정 ① 발견의 입구) */
export default function Lobby({ nickname, ticketNo, issued, avatar, unlocked, counts: initial, rooms, progress }: Props) {
  const t = useTranslations("atelier");
  const counts = useLiveCounts(initial);
  const [color, setColor] = useState(avatar.color);
  const [item, setItem] = useState(avatar.item);
  const [saved, setSaved] = useState(true);
  const [pending, start] = useTransition();

  const save = () =>
    start(async () => {
      const r = await saveAvatar(color, item);
      if (r.ok) setSaved(true);
    });

  return (
    <div className="pb-24">
      {/* 광장 배경 (하늘 → 잔디) */}
      <div className="bg-gradient-to-b from-[#DCEAF2] to-[#D7E4C8] px-5 pt-4">
        <div className="flex items-center justify-between">
          <Link href="/" className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-atl-navy" aria-label="ARTVERSE">
            <ArrowLeft size={20} />
          </Link>
          <LivePill total={counts.total} />
        </div>
        <h1 className="mt-1 font-serif text-[24px] font-bold leading-tight">{t("name")}</h1>
        <p className="mt-0.5 text-[13px] text-atl-navy/70">{t("tagline")}</p>
        <div className="-mx-5 mt-2">
          <PlazaArt />
        </div>
      </div>

      <div className="px-5">
      {/* 모바일 입장권 */}
      <section className="relative -mt-6 overflow-hidden rounded-[28px] border border-white bg-white shadow-2xl">
        <div className="bg-atl-coral px-6 py-4 text-white">
          <span className="text-[10px] font-black uppercase tracking-widest">{t("ticket.label")}</span>
          <h2 className="mt-0.5 text-lg font-black">{t("ticket.title")}</h2>
        </div>
        <div className="relative p-6">
          <div className="grid grid-cols-2 gap-3 rounded-2xl bg-atl-cream p-4">
            <div>
              <span className="text-[10px] font-bold text-stone-400">{t("ticket.number")}</span>
              <p className="text-sm font-black">{t("ticket.no", { no: String(ticketNo).padStart(4, "0") })}</p>
            </div>
            <div>
              <span className="text-[10px] font-bold text-stone-400">{t("ticket.visitor")}</span>
              <p className="truncate text-sm font-black text-atl-coral">{nickname}</p>
            </div>
            <div className="col-span-2">
              <span className="text-[10px] font-bold text-stone-400">{t("ticket.date")}</span>
              <p className="text-sm font-black">{issued}</p>
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between">
            {/* 바코드 (장식) */}
            <svg width="150" height="34" aria-hidden>
              {Array.from({ length: 34 }, (_, i) => (
                <rect key={i} x={i * 4.4} y="0" width={(ticketNo * (i + 3)) % 3 === 0 ? 2.6 : 1.2} height="34" fill="#232536" />
              ))}
            </svg>
            <AvatarFace color={color} item={item} size={52} />
          </div>
          {/* 입장 OK 원형 스탬프 */}
          <div className="absolute bottom-7 right-20 flex h-14 w-14 -rotate-12 flex-col items-center justify-center rounded-full border-2 border-emerald-600 bg-emerald-50/80 text-xs font-black leading-tight text-emerald-700">
            <span>{t("ticket.stampTop")}</span>
            <span>{t("ticket.stamp")}</span>
          </div>
        </div>
        <div className="px-6 pb-6">
          <Link
            href={`/atelier/room/${rooms[0].id}`}
            className="flex w-full items-center justify-center rounded-2xl bg-atl-coral py-3.5 text-sm font-extrabold text-white shadow-lg"
          >
            {t("ticket.enter")}
          </Link>
        </div>
      </section>

      {/* 아바타 꾸미기 */}
      <section className="mt-5 rounded-[24px] bg-white/60 p-4 backdrop-blur">
        <h2 className="text-sm font-bold">{t("avatar.title")}</h2>
        <p className="mt-3 text-[11px] font-semibold text-atl-navy/60">{t("avatar.color")}</p>
        <div className="mt-1.5 flex gap-2.5">
          {AVATAR_COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setColor(c);
                setSaved(false);
              }}
              aria-label={c}
              aria-pressed={color === c}
              className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-atl-cream ${color === c ? "ring-2 ring-atl-navy" : ""}`}
              style={{ background: c }}
            />
          ))}
        </div>
        <p className="mt-4 text-[11px] font-semibold text-atl-navy/60">{t("avatar.item")}</p>
        <div className="mt-1.5 grid grid-cols-4 gap-2">
          {ITEMS.map((it) => {
            const open = unlocked.includes(it);
            return (
              <button
                key={it}
                type="button"
                disabled={!open}
                onClick={() => {
                  setItem(it);
                  setSaved(false);
                }}
                aria-pressed={item === it}
                className={`flex flex-col items-center rounded-2xl px-1 pb-2 pt-1 text-[11px] font-semibold ${
                  item === it ? "bg-atl-navy text-white" : "bg-atl-cream text-atl-navy"
                } ${open ? "" : "opacity-50"}`}
              >
                <span className="relative">
                  <AvatarFace color={color} item={it} size={40} />
                  {!open && <Lock size={14} className="absolute bottom-1 right-0 text-atl-navy" />}
                </span>
                {t(`avatar.items.${it}`)}
                <span className={`mt-0.5 text-[9px] font-medium leading-3 ${item === it ? "text-white/70" : "text-atl-navy/50"}`}>
                  {open ? "" : t(`avatar.unlock.${it}`)}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={save}
          disabled={saved || pending}
          className="mt-3 flex h-10 w-full items-center justify-center gap-1 rounded-full bg-atl-navy text-sm font-semibold text-white disabled:bg-atl-navy/30"
        >
          {saved ? (
            <>
              <Check size={16} /> {t("avatar.saved")}
            </>
          ) : (
            t("avatar.save")
          )}
        </button>
      </section>

      {/* 전시실 목록 */}
      <section className="mt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">{t("rooms.title")}</h2>
          <Link href="/atelier/book" className="inline-flex items-center gap-1 rounded-full bg-atl-mint/20 px-3 py-1 text-xs font-bold text-atl-navy">
            <BookOpen size={14} /> {t("book.progress", { n: progress.n, total: progress.total })}
          </Link>
        </div>
        <ul className="mt-3 space-y-3">
          {rooms.map((r) => (
            <li key={r.id}>
              <Link
                href={`/atelier/room/${r.id}`}
                className="flex items-center gap-4 rounded-[24px] bg-atl-cream p-4 shadow-[0_6px_18px_rgba(35,37,54,0.06)] active:scale-[0.99]"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-atl-navy font-serif text-lg font-bold text-white">{r.no}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-serif text-[15px] font-bold">{r.title}</span>
                  <span className="mt-0.5 block text-xs text-atl-navy/60">
                    {t("rooms.artworks", { count: r.artworks })}
                    {counts.rooms[r.id] ? ` · ${t("roomLive", { count: counts.rooms[r.id] })}` : ""}
                  </span>
                </span>
                <DoorOpen size={20} className="text-atl-coral" />
              </Link>
            </li>
          ))}
        </ul>
        {counts.total <= 1 && <p className="mt-3 text-center text-xs text-atl-navy/55">{t("liveNone")}</p>}
      </section>

      </div>
    </div>
  );
}
