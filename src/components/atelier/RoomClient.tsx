"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, BookOpen, Send, Users } from "lucide-react";
import Joystick from "./Joystick";
import Inspector, { type InspectArtwork } from "./Inspector";
import type { SceneArtwork } from "./Scene";
import { createWorld, frameSlots, NPC, ROOM_D, ROOM_W, type Other } from "@/lib/atelier/world";
import { EMOJIS } from "@/lib/atelier/items";

// 3D 화면은 브라우저에서만 그린다 (서버에서 미리 그리지 않음)
const Scene = dynamic(() => import("./Scene"), { ssr: false });

type Props = {
  room: { id: string; no: number; title: string };
  rooms: { id: string; no: number; title: string }[];
  me: { id: string; nickname: string; color: string; item: string };
  artworks: (InspectArtwork & { tag: string })[];
  found: string[];
  totalEggs: number;
  locale: string;
};

const POLL_MS = 1500;

/** ② 3D 전시실: 걸어 다니며 액자를 둘러보고, 같은 방에 있는 다른 사람과 말풍선·이모지로 인사한다 */
export default function RoomClient({ room, rooms, me, artworks, found: initialFound, totalEggs, locale }: Props) {
  const t = useTranslations("atelier");
  const world = useMemo(createWorld, []);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [near, setNear] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [others, setOthers] = useState<Other[]>([]);
  const [found, setFound] = useState(() => new Set(initialFound));
  const [bubble, setBubble] = useState<string | null>(null);
  const [emoji, setEmoji] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [showRooms, setShowRooms] = useState(false);
  const [mini, setMini] = useState({ x: world.me.x, z: world.me.z, others: [] as { x: number; z: number }[] });
  const outbox = useRef<{ bubble?: string; emoji?: string }>({});
  const [msg, setMsg] = useState("");

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      setWebgl(!!(c.getContext("webgl2") || c.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  // 키보드 입력 (글을 쓰는 중에는 무시)
  useEffect(() => {
    const typing = (e: KeyboardEvent) => (e.target as HTMLElement)?.tagName === "INPUT";
    const down = (e: KeyboardEvent) => {
      if (typing(e)) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d"].includes(k)) {
        e.preventDefault();
        world.keys.add(k);
      }
    };
    const up = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      world.keys.delete(k);
    };
    const clear = () => world.keys.clear();
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [world]);

  // 접속 상태 주고받기 (1.5초마다). 다른 사람 위치는 받은 값으로 '목표'만 바꾸고, 3D 화면이 부드럽게 따라간다
  useEffect(() => {
    let alive = true;
    const tick = async () => {
      const extra = outbox.current;
      outbox.current = {};
      try {
        const r = await fetch("/api/atelier/presence", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ room: room.id, x: world.me.x, z: world.me.z, ry: world.me.ry, ...extra }),
        });
        if (!r.ok || !alive) return;
        const j = (await r.json()) as { others: Other[] };
        const seen = new Set<string>();
        for (const o of j.others) {
          seen.add(o.id);
          const cur = world.others.get(o.id);
          if (cur) cur.to = { x: o.x, z: o.z, ry: o.ry };
          else world.others.set(o.id, { cur: { x: o.x, z: o.z, ry: o.ry }, to: { x: o.x, z: o.z, ry: o.ry } });
        }
        for (const id of world.others.keys()) if (!seen.has(id)) world.others.delete(id);
        setOthers(j.others);
      } catch {
        /* 잠깐 끊겨도 다음 차례에 다시 시도 */
      }
    };
    tick();
    const id = setInterval(tick, POLL_MS);
    const leave = () => navigator.sendBeacon?.("/api/atelier/presence", new Blob([JSON.stringify({ leave: true })], { type: "application/json" }));
    window.addEventListener("pagehide", leave);
    return () => {
      alive = false;
      clearInterval(id);
      window.removeEventListener("pagehide", leave);
    };
  }, [room.id, world]);

  // 미니맵은 0.2초마다 다시 그린다
  useEffect(() => {
    const id = setInterval(() => setMini({ x: world.me.x, z: world.me.z, others: [...world.others.values()].map((o) => ({ x: o.cur.x, z: o.cur.z })) }), 200);
    return () => clearInterval(id);
  }, [world]);

  // 말풍선 6초, 이모지 3초 뒤 사라짐
  useEffect(() => {
    if (!bubble) return;
    const id = setTimeout(() => setBubble(null), 6000);
    return () => clearTimeout(id);
  }, [bubble]);
  useEffect(() => {
    if (!emoji) return;
    const id = setTimeout(() => setEmoji(null), 3000);
    return () => clearTimeout(id);
  }, [emoji]);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(id);
  }, [toast]);

  const sendBubble = () => {
    const text = msg.trim().slice(0, 40);
    if (!text) return;
    setBubble(text);
    outbox.current.bubble = text;
    setMsg("");
  };
  const sendEmoji = (e: string) => {
    setEmoji(e);
    outbox.current.emoji = e;
  };

  const onFound = useCallback(
    (eggId: string, newItems: string[]) => {
      setFound((s) => new Set(s).add(eggId));
      if (newItems.length) setToast(t("inspector.newItem", { item: t(`avatar.items.${newItems[0]}` as "avatar.items.gat") }));
    },
    [t],
  );

  const sceneArtworks: SceneArtwork[] = useMemo(() => artworks.map((a) => ({ id: a.id, image: a.image, tag: a.tag, title: a.title })), [artworks]);
  const slots = frameSlots(artworks.length);
  const pickedOther = others.find((o) => o.id === picked);
  // 미니맵 좌표 변환 (방 16×14 → 104×91 px)
  const mx = (x: number) => ((x + ROOM_W / 2) / ROOM_W) * 104;
  const mz = (z: number) => ((z + ROOM_D / 2) / ROOM_D) * 91;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-atl-beige text-atl-navy">
      {webgl === false ? (
        <div className="flex h-full flex-col items-center justify-center gap-4 px-8 text-center">
          <p className="text-sm leading-relaxed">{t("room.noWebgl")}</p>
          <Link href="/atelier/book" className="rounded-full bg-atl-coral px-5 py-2.5 text-sm font-bold text-white">
            {t("book.open")}
          </Link>
        </div>
      ) : webgl ? (
        <Scene
          world={world}
          artworks={sceneArtworks}
          me={{ color: me.color, item: me.item, nickname: me.nickname, bubble, emoji }}
          others={others}
          npc={{ name: t("room.docentName"), tip: t("room.docentTip") }}
          protectedLabel={t("inspector.protectedTitle")}
          onNear={setNear}
          onOpen={setOpen}
          onPickOther={setPicked}
        />
      ) : null}
      {webgl === null && <p className="absolute inset-0 flex items-center justify-center text-sm text-atl-navy/60">{t("room.loading")}</p>}

      {/* 위쪽: 나가기 · 전시실 이름 · 미니맵 */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between gap-2 p-3">
        <div className="pointer-events-auto flex flex-col items-start gap-2">
          <div className="flex items-center gap-2">
            <Link href="/atelier" aria-label={t("room.exit")} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/75 shadow-sm backdrop-blur-md">
              <ArrowLeft size={18} />
            </Link>
            <button
              type="button"
              onClick={() => setShowRooms((v) => !v)}
              className="max-w-[calc(100vw-190px)] truncate rounded-full bg-white/75 px-4 py-2 text-left text-[13px] font-bold shadow-sm backdrop-blur-md"
            >
              {t("rooms.title")} {room.no} · {room.title}
            </button>
          </div>
          {showRooms && (
            <ul className="w-[260px] overflow-hidden rounded-[20px] bg-white/90 shadow-lg backdrop-blur-md">
              {rooms.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/atelier/room/${r.id}`}
                    className={`block px-4 py-3 text-[13px] font-semibold ${r.id === room.id ? "bg-atl-coral/10 text-atl-coral" : ""}`}
                  >
                    {r.no}. {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <span className="inline-flex items-center gap-1 rounded-full bg-white/75 px-3 py-1 text-[11px] font-bold shadow-sm backdrop-blur-md">
            <Users size={12} /> {t("live", { count: others.length + 1 })}
          </span>
        </div>
        <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-2">
          <div className="rounded-[16px] bg-white/75 p-1.5 shadow-sm backdrop-blur-md" aria-label={t("room.minimap")}>
            <svg width="104" height="91" viewBox="0 0 104 91" className="block">
              <rect x="0.5" y="0.5" width="103" height="90" rx="8" fill="#F7F4EE" stroke="#232536" strokeOpacity="0.15" />
              {slots.map((s, i) => (
                <rect
                  key={i}
                  x={mx(s.x) - (s.nz ? 8 : 2)}
                  y={mz(s.z) - (s.nz ? 2 : 8)}
                  width={s.nz ? 16 : 4}
                  height={s.nz ? 4 : 16}
                  rx="1.5"
                  fill={artworks[i] && artworks[i].eggs.every((e) => found.has(e.id)) && artworks[i].eggs.length ? "#4ECDC4" : "#8B6B4A"}
                />
              ))}
              <circle cx={mx(NPC.x)} cy={mz(NPC.z)} r="3" fill="#232536" />
              {mini.others.map((o, i) => (
                <circle key={i} cx={mx(o.x)} cy={mz(o.z)} r="3.2" fill="#4ECDC4" stroke="#fff" strokeWidth="1" />
              ))}
              <circle cx={mx(mini.x)} cy={mz(mini.z)} r="4" fill="#FF6B4A" stroke="#fff" strokeWidth="1.5" />
            </svg>
          </div>
          <Link
            href="/atelier/book"
            className="inline-flex items-center gap-1 rounded-full bg-atl-navy px-3 py-2 text-[12px] font-bold text-white shadow-md"
          >
            <BookOpen size={14} /> {found.size}/{totalEggs}
          </Link>
        </div>
      </div>

      {/* 다른 이용자를 눌렀을 때: 프로필로 이어지는 약한 연결 */}
      {pickedOther && (
        <div className="absolute left-1/2 top-24 z-10 flex -translate-x-1/2 items-center gap-3 rounded-full bg-white px-4 py-2 shadow-lg">
          <span className="text-sm font-bold">{pickedOther.nickname}</span>
          <Link href={`/users/${pickedOther.id}`} className="rounded-full bg-atl-mint px-3 py-1 text-xs font-bold">
            {t("room.profile")}
          </Link>
          <button type="button" onClick={() => setPicked(null)} className="text-xs text-atl-navy/60">
            ✕
          </button>
        </div>
      )}

      {/* 가까운 액자가 있으면 돋보기 버튼 */}
      {near !== null && open === null && (
        <button
          type="button"
          onClick={() => setOpen(near)}
          className="absolute bottom-[268px] left-1/2 z-10 max-w-[calc(100vw-48px)] -translate-x-1/2 animate-[bounce_1.6s_infinite] truncate rounded-full bg-atl-coral px-6 py-3 text-sm font-bold text-white shadow-[0_10px_24px_rgba(255,107,74,0.4)]"
        >
          {t("room.near")} · {artworks[near].title}
        </button>
      )}

      {toast && (
        <div className="absolute left-1/2 top-1/3 z-[80] -translate-x-1/2 rounded-2xl bg-atl-navy px-5 py-3 text-center text-sm font-bold text-white shadow-xl">{toast}</div>
      )}

      {/* 아래쪽: 조이스틱 · 이모지 · 말풍선 입력 */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className="flex items-end justify-between gap-3">
          <div className="pointer-events-auto">
            <Joystick world={world} />
          </div>
          <div className="pointer-events-auto flex flex-col gap-1.5 rounded-full bg-white/70 p-1.5 shadow-sm backdrop-blur-md">
            {EMOJIS.map((e) => (
              <button key={e} type="button" onClick={() => sendEmoji(e)} className="flex h-10 w-10 items-center justify-center rounded-full text-xl active:scale-90">
                {e}
              </button>
            ))}
          </div>
        </div>
        <form
          className="pointer-events-auto mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            sendBubble();
          }}
        >
          <input
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            maxLength={40}
            placeholder={t("room.chatPlaceholder")}
            className="h-11 min-w-0 flex-1 rounded-full bg-white/80 px-4 text-sm shadow-sm outline-none backdrop-blur-md focus:ring-2 focus:ring-atl-coral"
          />
          <button type="submit" aria-label={t("room.send")} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-atl-navy text-white shadow-sm">
            <Send size={17} />
          </button>
        </form>
        <p className="mt-1.5 hidden text-center text-[11px] text-atl-navy/55 sm:block">{t("room.moveHelp")}</p>
      </div>

      {open !== null && artworks[open] && <Inspector art={artworks[open]} found={found} locale={locale} onFound={onFound} onClose={() => setOpen(null)} />}
    </div>
  );
}
