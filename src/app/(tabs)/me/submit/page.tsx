import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import BackButton from "@/components/BackButton";
import SubmissionForm from "@/components/SubmissionForm";

export default async function SubmitPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const me = await requireUser();
  const t = await getTranslations("submit");
  const tc = await getTranslations("common");
  const { edit } = await searchParams;
  const institutions = await db.institution.findMany({ orderBy: { nameKo: "asc" } });
  const artists = [...new Set((await db.artwork.findMany({ select: { artist: true }, orderBy: { artist: "asc" } })).map((a) => a.artist))];

  // 보완 요청 받은 신청을 고치는 경우, 기존 내용을 채워 둔다
  const existing = edit ? await db.artworkSubmission.findFirst({ where: { id: edit, submitterId: me.id, status: "revision" } }) : null;
  const initial = existing
    ? Object.fromEntries(Object.entries(existing).map(([k, v]) => [k, v == null ? "" : String(v)]))
    : undefined;

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line/70 bg-paper/95 px-4 backdrop-blur">
        <BackButton label={tc("back")} />
        <h1 className="font-serif text-lg font-semibold">{existing ? t("editTitle") : t("title")}</h1>
      </header>
      <div className="px-5 pt-6">
        <p className="text-sm leading-6 text-ink-soft">{t("intro")}</p>
        {existing?.adminNote && (
          <p className="mt-3 rounded-xl bg-dan-soft px-3.5 py-2.5 text-[13px] leading-5 text-dan-deep">{existing.adminNote}</p>
        )}
      </div>
      <SubmissionForm institutions={institutions.map((i) => i.nameKo)} artists={artists} initial={initial} editId={existing?.id} />
    </>
  );
}
