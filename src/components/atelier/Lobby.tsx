"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, BookOpen, Lock, Check, DoorOpen } from "lucide-react";
import AvatarFace from "./AvatarFace";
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
    <div className="px-5 pb-12 pt-4">
      <div className="flex items-center justify-between">
        <Link href="/" className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-atl-navy" aria-label="ARTVERSE">
          <ArrowLeft size={20} />
        </Link>
        <LivePill total={counts.total} />
      </div>

      <h1 className="mt-3 font-serif text-[26px] font-bold leading-tight">{t("name")}</h1>
      <p className="mt-1 text-sm text-atl-navy/70">{t("tagline")}</p>

      {/* 입장권 카드 */}
      <section className="relative mt-5 overflow-hidden rounded-[28px] bg-atl-cream shadow-[0_12px_30px_rgba(35,37,54,0.10)]">
        <div className="flex items-stretch">
          <div className="flex-1 p-5">
            <p className="text-[11px] font-bold tracking-[0.2em] text-atl-coral">{t("ticket.label")}</p>
            <p className="mt-1 font-serif text-lg font-bold">{t("name")}</p>
            <dl className="mt-4 grid grid-cols-2 gap-y-1 text-xs">
              <dt className="text-atl-navy/55">{t("ticket.visitor")}</dt>
              <dd className="font-semibold">{nickname}</dd>
              <dt className="text-atl-navy/55">{t("ticket.date")}</dt>
              <dd className="font-semibold">{issued}</dd>
            </dl>
            <p className="mt-3 font-mono text-sm font-bold tracking-wider">{t("ticket.no", { no: String(ticketNo).padStart(4, "0") })}</p>
          </div>
          {/* 절취선 */}
          <div className="relative w-0 border-l-2 border-dashed border-atl-navy/15">
            <span className="absolute -left-3 -top-3 h-6 w-6 rounded-full bg-atl-beige" />
            <span className="absolute -bottom-3 -left-3 h-6 w-6 rounded-full bg-atl-beige" />
          </div>
          <div className="relative flex w-[112px] flex-col items-center justify-center p-3">
            <AvatarFace color={color} item={item} size={72} />
            <span className="absolute right-2 top-3 rotate-[14deg] rounded-lg border-2 border-atl-coral px-1.5 py-0.5 text-[11px] font-black text-atl-coral opacity-90">
              {t("ticket.stamp")}
            </span>
          </div>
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

      <Link
        href={`/atelier/room/${rooms[0].id}`}
        className="mt-6 flex h-14 w-full items-center justify-center rounded-full bg-atl-coral text-base font-bold text-white shadow-[0_10px_24px_rgba(255,107,74,0.35)]"
      >
        {t("ticket.enter")}
      </Link>
    </div>
  );
}
