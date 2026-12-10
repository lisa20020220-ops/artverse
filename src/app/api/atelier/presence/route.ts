import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { liveCounts, LIVE_MS } from "@/lib/atelier/data";
import { roomById } from "@/lib/atelier/rooms";
import { EMOJIS } from "@/lib/atelier/items";

/**
 * 메타버스 접속 상태 주고받기 (1~2초마다 호출)
 * 내 위치·말풍선·이모지를 저장하고, 같은 전시실에 있는 다른 사람들의 상태를 돌려준다.
 * 유료 실시간 서비스 없이 '짧은 주기로 묻기(polling)'로 만든 시연용 방식이다.
 * [교체 지점] 실제 서비스라면 WebSocket 서버나 실시간 서비스(예: Supabase Realtime, Liveblocks)로 바꾼다.
 *
 * [과제 설명용] 같은 액자 앞에 모인 사람들은 서로 모르는 사이여도 '같은 작품'을 통해 잠깐 연결된다.
 * 작품이 사람을 이어 주는 매개(사회적 대상, social object)가 되는 것으로, 이분 네트워크에서
 * 작품을 사이에 두고 이용자끼리 이어지는 '투영(projection)'을 실시간으로 보여 주는 장면이다.
 */
const BUBBLE_MS = 6_000;
const EMOJI_MS = 3_000;

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  // 창을 닫을 때(sendBeacon은 POST만 보낼 수 있다) 접속 기록을 지운다
  if (body.leave) {
    await db.presence.deleteMany({ where: { userId: user.id } });
    return NextResponse.json({ ok: true });
  }
  const room = String(body.room ?? "");
  if (room !== "lobby" && !roomById(room)) return NextResponse.json({ error: "room" }, { status: 400 });

  const num = (v: unknown, lim: number) => Math.max(-lim, Math.min(lim, Number(v) || 0));
  const now = new Date();
  const data: Record<string, unknown> = { room, x: num(body.x, 20), z: num(body.z, 20), ry: num(body.ry, 10) };
  if (typeof body.bubble === "string" && body.bubble.trim()) {
    data.bubble = body.bubble.trim().slice(0, 40);
    data.bubbleAt = now;
  }
  if (typeof body.emoji === "string" && (EMOJIS as readonly string[]).includes(body.emoji)) {
    data.emoji = body.emoji;
    data.emojiAt = now;
  }
  await db.presence.upsert({ where: { userId: user.id }, update: data, create: { userId: user.id, ...(data as { room: string; x: number; z: number; ry: number }) } });

  const counts = await liveCounts();
  if (room === "lobby") return NextResponse.json({ counts, others: [] });

  // 내가 차단했거나 나를 차단한 사람은 보이지 않게 한다
  const blocks = await db.block.findMany({ where: { OR: [{ blockerId: user.id }, { blockedId: user.id }] } });
  const hidden = new Set(blocks.flatMap((b) => [b.blockerId, b.blockedId]));
  hidden.add(user.id);

  const rows = await db.presence.findMany({
    where: { room, updatedAt: { gt: new Date(Date.now() - LIVE_MS) }, userId: { notIn: [...hidden] } },
    include: { user: { select: { nickname: true, atelierAvatar: { select: { color: true, item: true } } } } },
    take: 30,
  });
  const t = Date.now();
  const others = rows.map((r) => ({
    id: r.userId,
    nickname: r.user.nickname,
    color: r.user.atelierAvatar?.color ?? "#4ECDC4",
    item: r.user.atelierAvatar?.item ?? "beret",
    x: r.x,
    z: r.z,
    ry: r.ry,
    bubble: r.bubble && r.bubbleAt && t - r.bubbleAt.getTime() < BUBBLE_MS ? r.bubble : null,
    emoji: r.emoji && r.emojiAt && t - r.emojiAt.getTime() < EMOJI_MS ? r.emoji : null,
  }));
  return NextResponse.json({ counts, others });
}
