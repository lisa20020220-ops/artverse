"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getRelation } from "@/lib/relation";

// 이용자 여정 ④ 연결: 친구 요청 · 수락 · 메시지 · 차단

function refresh(otherId?: string) {
  revalidatePath("/messages");
  if (otherId) {
    revalidatePath(`/users/${otherId}`);
    revalidatePath(`/chat/${otherId}`);
  }
}

export async function sendFriendRequest(toId: string) {
  const me = await requireUser();
  if (toId === me.id) return;
  const rel = await getRelation(me.id, toId);
  if (rel.blockedByMe || rel.blockedMe || rel.friendship) return;
  await db.friendship.create({ data: { requesterId: me.id, addresseeId: toId } });
  refresh(toId);
}

export async function acceptFriendRequest(friendshipId: string) {
  const me = await requireUser();
  const f = await db.friendship.findUnique({ where: { id: friendshipId } });
  if (!f || f.addresseeId !== me.id) return;
  await db.friendship.update({ where: { id: friendshipId }, data: { status: "accepted" } });
  refresh(f.requesterId);
}

/** 요청 거절 / 보낸 요청 취소 / 친구 끊기 */
export async function removeFriendship(friendshipId: string) {
  const me = await requireUser();
  const f = await db.friendship.findUnique({ where: { id: friendshipId } });
  if (!f || (f.requesterId !== me.id && f.addresseeId !== me.id)) return;
  await db.friendship.delete({ where: { id: friendshipId } });
  refresh(f.requesterId === me.id ? f.addresseeId : f.requesterId);
}

/** 차단: 친구 관계를 끊고, 서로 메시지·친구 요청을 보낼 수 없게 한다 */
export async function toggleBlock(otherId: string) {
  const me = await requireUser();
  if (otherId === me.id) return;
  const key = { blockerId_blockedId: { blockerId: me.id, blockedId: otherId } };
  const existing = await db.block.findUnique({ where: key });
  if (existing) {
    await db.block.delete({ where: key });
  } else {
    await db.block.create({ data: { blockerId: me.id, blockedId: otherId } });
    await db.friendship.deleteMany({
      where: { OR: [{ requesterId: me.id, addresseeId: otherId }, { requesterId: otherId, addresseeId: me.id }] },
    });
  }
  refresh(otherId);
}

export type SendState = { ok: boolean; error?: "notFriends" | "empty" };

/** 1:1 메시지: 친구 사이에서만, 차단 관계가 없을 때만 보낼 수 있다 */
export async function sendMessage(toId: string, _prev: SendState, form: FormData): Promise<SendState> {
  const me = await requireUser();
  const body = String(form.get("body") ?? "").trim();
  if (!body) return { ok: false, error: "empty" };
  const rel = await getRelation(me.id, toId);
  if (rel.status !== "friends" || rel.blockedByMe || rel.blockedMe) return { ok: false, error: "notFriends" };
  await db.message.create({ data: { senderId: me.id, receiverId: toId, body: body.slice(0, 1000) } });
  refresh(toId);
  return { ok: true };
}
