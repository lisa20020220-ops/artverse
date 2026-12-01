"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { parseKstLocal } from "@/lib/time";

// 이용자 여정 ④ 연결 → ⑤ 방문: 같은 작품을 보고 싶은 사람끼리 모여 실제로 미술관에 간다

export type MeetupFormState = {
  error?: "artwork" | "date" | "past" | "capacity" | "description" | "safety";
  values?: Record<string, string>;
};

export async function createMeetup(_prev: MeetupFormState, form: FormData): Promise<MeetupFormState> {
  const me = await requireUser();
  const values = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v)]));
  const artworkId = values.artworkId ?? "";
  const date = parseKstLocal(values.date ?? "");
  const capacity = Number(values.capacity);
  const description = (values.description ?? "").trim();

  const artwork = artworkId ? await db.artwork.findUnique({ where: { id: artworkId } }) : null;
  if (!artwork) return { error: "artwork", values };
  if (!date) return { error: "date", values };
  if (date < new Date()) return { error: "past", values };
  if (!Number.isInteger(capacity) || capacity < 2 || capacity > 10) return { error: "capacity", values };
  if (description.length < 5) return { error: "description", values };
  if (values.safety !== "on") return { error: "safety", values };

  const meetup = await db.meetup.create({
    data: {
      artworkId: artwork.id,
      institutionId: artwork.institutionId, // 모임 장소 = 작품 소장 기관 (공공장소)
      hostId: me.id,
      date,
      capacity,
      description: description.slice(0, 300),
      participants: { create: { userId: me.id } }, // 개설자는 자동 참여
    },
  });
  revalidatePath("/meetups");
  redirect(`/meetups/${meetup.id}`);
}

export async function joinMeetup(meetupId: string) {
  const me = await requireUser();
  const m = await db.meetup.findUnique({ where: { id: meetupId }, include: { participants: true } });
  if (!m || m.date < new Date()) return;
  if (m.participants.some((p) => p.userId === me.id)) return;
  if (m.participants.length >= m.capacity) return; // 정원 초과 방지
  // 개설자와 서로 차단한 관계면 참여할 수 없다
  const blocked = await db.block.findFirst({
    where: { OR: [{ blockerId: me.id, blockedId: m.hostId }, { blockerId: m.hostId, blockedId: me.id }] },
  });
  if (blocked) return;
  await db.meetupParticipant.create({ data: { meetupId, userId: me.id } });
  revalidatePath("/meetups");
  revalidatePath(`/meetups/${meetupId}`);
}

export async function leaveMeetup(meetupId: string) {
  const me = await requireUser();
  const m = await db.meetup.findUnique({ where: { id: meetupId } });
  if (!m || m.hostId === me.id) return; // 개설자는 나가는 대신 모임을 취소한다
  await db.meetupParticipant.deleteMany({ where: { meetupId, userId: me.id } });
  revalidatePath("/meetups");
  revalidatePath(`/meetups/${meetupId}`);
}

export async function cancelMeetup(meetupId: string) {
  const me = await requireUser();
  const m = await db.meetup.findUnique({ where: { id: meetupId } });
  if (!m || (m.hostId !== me.id && me.role !== "admin")) return;
  await db.meetup.delete({ where: { id: meetupId } });
  revalidatePath("/meetups");
  redirect("/meetups");
}
