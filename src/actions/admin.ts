"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { seedDatabase } from "../../prisma/seed-core";

/**
 * 운영진 검수: 승인하면 신청 내용이 Artwork + Story 로 게시되고, 작품에 신청자 이름이 표시된다.
 * 이용자가 쓴 이야기는 '이용자 정보' 출처로 표시해, 운영진이 쓴 스토리와 구분한다.
 */
export async function approveSubmission(submissionId: string, form: FormData) {
  await requireAdmin();
  const s = await db.artworkSubmission.findUnique({ where: { id: submissionId }, include: { submitter: true } });
  if (!s || s.status === "approved") return;
  const note = String(form.get("adminNote") ?? "").trim() || null;

  // 소장 기관: 기존 기관과 이름이 같으면 연결, 없으면 '정보 확인 필요' 상태로 새로 만든다
  let institution = await db.institution.findFirst({ where: { nameKo: s.institutionName } });
  if (!institution) {
    institution = await db.institution.create({
      data: {
        nameKo: s.institutionName,
        address: "주소 확인 필요",
        lat: 0,
        lng: 0,
        hours: "운영 시간 확인 필요",
        homepage: "https://www.google.com/search?q=" + encodeURIComponent(s.institutionName),
        region: "-",
        isRegional: false,
        isSample: true,
      },
    });
  }

  const tagNames = s.tags.split(",").map((t) => t.trim()).filter(Boolean);
  const tags = await Promise.all(
    tagNames.map((name) => db.tag.upsert({ where: { nameKo: name }, update: {}, create: { nameKo: name, nameEn: name } })),
  );

  const artwork = await db.artwork.create({
    data: {
      titleKo: s.titleKo,
      titleEn: s.titleEn,
      artist: s.artist,
      year: s.year,
      medium: s.medium,
      era: s.era,
      // 이미지 파일은 운영진이 출처·저작권을 확인한 뒤 public/artworks/ 에 직접 넣는다 (그 전까지는 이미지 없음)
      imageUrl: null,
      imageSource: s.imageSource,
      copyrightStatus: s.copyrightStatus,
      infoSource: "user",
      origin: "submission",
      isSample: false,
      institutionId: institution.id,
      submittedById: s.submitterId,
      tags: { create: tags.map((t) => ({ tagId: t.id })) },
      stories: {
        create: {
          locale: "ko",
          authorId: s.submitterId,
          reviewStatus: "approved",
          cards: {
            create: [
              { order: 0, kind: "behind", title: `${s.submitter.nickname}님이 들려주는 이야기`, body: s.story, source: "user" },
              { order: 1, kind: "era", title: "정보 출처", body: s.infoSource, source: "user" },
            ],
          },
        },
      },
    },
  });

  await db.artworkSubmission.update({ where: { id: s.id }, data: { status: "approved", adminNote: note, artworkId: artwork.id } });
  revalidatePath("/", "layout");
}

export async function reviewSubmission(submissionId: string, status: "revision" | "rejected", form: FormData) {
  await requireAdmin();
  const note = String(form.get("adminNote") ?? "").trim();
  if (!note) return; // 보완 요청·반려에는 이유를 꼭 남긴다
  await db.artworkSubmission.update({ where: { id: submissionId }, data: { status, adminNote: note } });
  revalidatePath("/admin");
  revalidatePath("/me/submissions");
}

export async function resolveReport(reportId: string) {
  await requireAdmin();
  const r = await db.report.findUnique({ where: { id: reportId } });
  if (!r) return;
  await db.report.update({ where: { id: reportId }, data: { status: r.status === "open" ? "resolved" : "open" } });
  revalidatePath("/admin");
}

/** 시연 데이터 초기화: 모든 데이터를 지우고 prisma/seed-data.ts 의 샘플 상태로 되돌린다 (npm run seed 와 같음) */
export async function resetDemoData() {
  await requireAdmin();
  await seedDatabase(db);
  revalidatePath("/", "layout");
}
