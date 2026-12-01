"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { REPORT_TARGETS, type ReportTarget } from "@/lib/constants";

/** 신고: 잘못된 정보(작품·댓글)나 불편한 이용자·모임을 운영진에게 알린다 → /admin 에서 확인 */
export async function createReport(targetType: ReportTarget, targetId: string, reason: string) {
  const me = await requireUser();
  const text = reason.trim();
  if (!REPORT_TARGETS.includes(targetType) || !text) return { ok: false };
  await db.report.create({ data: { reporterId: me.id, targetType, targetId, reason: text.slice(0, 500) } });
  revalidatePath("/admin");
  return { ok: true };
}
