"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { COPYRIGHT_STATUSES, ERAS } from "@/lib/constants";

// 이용자 여정 ③ 공유: 이용자가 알리고 싶은 작품과 이야기를 직접 신청한다 → 운영진 검수 후 게시

export type SubmissionFormState = { error?: string; values?: Record<string, string> };

const REQUIRED = ["titleKo", "artist", "year", "medium", "era", "institutionName", "story", "infoSource", "imageSource", "copyrightStatus"] as const;

export async function submitArtwork(_prev: SubmissionFormState, form: FormData): Promise<SubmissionFormState> {
  const me = await requireUser();
  const values = Object.fromEntries([...form.entries()].map(([k, v]) => [k, String(v).trim()]));

  for (const key of REQUIRED) if (!values[key]) return { error: key, values };
  if (!ERAS.includes(values.era as (typeof ERAS)[number])) return { error: "era", values };
  if (!COPYRIGHT_STATUSES.includes(values.copyrightStatus as (typeof COPYRIGHT_STATUSES)[number])) return { error: "copyrightStatus", values };
  if (values.story.length < 20) return { error: "storyShort", values };
  if (values.agree !== "on") return { error: "agree", values };

  const data = {
    titleKo: values.titleKo,
    titleEn: values.titleEn || null,
    artist: values.artist,
    year: values.year,
    medium: values.medium,
    era: values.era,
    institutionName: values.institutionName,
    tags: (values.tags ?? "")
      .split(/[,#\s]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8)
      .join(","),
    story: values.story.slice(0, 2000),
    infoSource: values.infoSource,
    imageSource: values.imageSource,
    copyrightStatus: values.copyrightStatus,
  };

  // 보완 요청을 받은 신청을 고쳐서 다시 내는 경우
  if (values.editId) {
    const existing = await db.artworkSubmission.findUnique({ where: { id: values.editId } });
    if (!existing || existing.submitterId !== me.id || existing.status !== "revision") return { error: "notEditable", values };
    await db.artworkSubmission.update({ where: { id: existing.id }, data: { ...data, status: "pending" } });
  } else {
    await db.artworkSubmission.create({ data: { ...data, submitterId: me.id } });
  }
  revalidatePath("/me/submissions");
  revalidatePath("/admin");
  redirect("/me/submissions?done=1");
}
