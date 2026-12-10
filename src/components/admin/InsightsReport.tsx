import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";
import { BarChart3, Network, Award, MessageCircleQuestion, Heart } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { db } from "@/lib/db";
import { betweenness, buildGraph, degree, longTailShare, type Edge } from "@/lib/insights";
import { artworkTitle } from "@/lib/localize";

/**
 * 운영진·기관용 '성과 리포트' (기획서 Ⅴ-4 이용자 반응 리포트, Ⅶ 성과 지표)
 * 시연 데이터 기준 실제 값을 계산한다. 목표 수치는 기획서대로 시범 운영 뒤 기준값을 보고 정한다.
 */
export default async function InsightsReport() {
  const t = await getTranslations("insightsReport");
  const locale = await getLocale();

  const [artworks, users, likes, comments, views, submissions, approved, friends, meetups, saved, unanswered] = await Promise.all([
    db.artwork.findMany({ include: { institution: true, _count: { select: { likes: true } } } }),
    db.user.findMany({ where: { role: "user" } }),
    db.like.findMany({ select: { userId: true, artworkId: true } }),
    db.comment.findMany({ select: { authorId: true, artworkId: true, kind: true, locale: true } }),
    db.artworkView.findMany({ select: { userId: true, artworkId: true } }),
    db.artworkSubmission.count(),
    db.artworkSubmission.count({ where: { status: "approved" } }),
    db.friendship.count({ where: { status: "accepted" } }),
    db.meetup.count(),
    db.savedArtwork.count(),
    db.docentQuestion.findMany({ where: { answered: false }, include: { artwork: true }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const art = new Map(artworks.map((a) => [a.id, a]));
  const userById = new Map(users.map((u) => [u.id, u]));
  const pct = (x: number) => `${Math.round(x * 100)}%`;

  // ── 성과 지표 ──
  const viewsBy = new Map<string, number>();
  for (const v of views) viewsBy.set(v.artworkId, (viewsBy.get(v.artworkId) ?? 0) + 1);
  const distinctViews = new Set(views.map((v) => v.userId + v.artworkId)).size;
  const viewers = new Set(views.map((v) => v.userId)).size;
  const regionalViews = views.filter((v) => art.get(v.artworkId)?.institution.isRegional).length;
  const infoComments = comments.filter((c) => c.kind === "info").length;
  const visitReviews = comments.filter((c) => c.kind === "visit").length;
  const foreignUsers = users.filter((u) => u.locale !== "ko").length;
  const otherLangComments = comments.filter((c) => c.locale !== "ko").length;

  const rows: { effect: string; metrics: [string, string][]; theory: string }[] = [
    { effect: t("e.access"), metrics: [[t("m.views"), String(views.length)], [t("m.avgArtworks"), viewers ? (distinctViews / viewers).toFixed(1) : "0"]], theory: t("th.access") },
    { effect: t("e.participation"), metrics: [[t("m.infoComments"), String(infoComments)], [t("m.submissions"), `${submissions} / ${approved}`]], theory: t("th.participation") },
    { effect: t("e.exchange"), metrics: [[t("m.friends"), String(friends)], [t("m.meetups"), String(meetups)]], theory: t("th.exchange") },
    { effect: t("e.global"), metrics: [[t("m.foreignUsers"), pct(users.length ? foreignUsers / users.length : 0)], [t("m.otherLangComments"), String(otherLangComments)]], theory: t("th.global") },
    { effect: t("e.visit"), metrics: [[t("m.saved"), String(saved)], [t("m.visitReviews"), String(visitReviews)]], theory: t("th.visit") },
    { effect: t("e.longtail"), metrics: [[t("m.longTail"), pct(longTailShare(artworks.map((a) => viewsBy.get(a.id) ?? 0)))], [t("m.regionalViews"), String(regionalViews)]], theory: t("th.longtail") },
  ];

  // ── 이용자–작품 이분 네트워크 (좋아요 + 댓글) ──
  const edges: Edge[] = [...likes.map((l) => [l.userId, l.artworkId] as Edge), ...comments.map((c) => [c.authorId, c.artworkId] as Edge)];
  const graph = buildGraph(edges);
  const deg = degree(graph);
  const btw = betweenness(graph);

  const hubs = [...deg]
    .filter(([n]) => n.startsWith("u:") && userById.has(n.slice(2)))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([n, d]) => ({ user: userById.get(n.slice(2))!, degree: d }));
  const bridges = [...btw]
    .filter(([n]) => n.startsWith("a:") && art.has(n.slice(2)))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([n, v]) => ({ artwork: art.get(n.slice(2))!, score: v }));
  const popular = [...artworks].sort((a, b) => b._count.likes - a._count.likes).slice(0, 5);

  return (
    <div className="space-y-5 px-4 pb-6 pt-4">
      <p className="rounded-xl bg-hanji/70 px-3.5 py-2.5 text-xs leading-5 text-ink-soft">{t("intro")}</p>

      {/* 성과 지표 */}
      <Card Icon={BarChart3} title={t("kpiTitle")}>
        <ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.effect} className="py-2.5">
              <p className="text-[13px] font-semibold">{r.effect}</p>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                {r.metrics.map(([label, value]) => (
                  <div key={label} className="rounded-lg bg-paper px-2.5 py-1.5">
                    <p className="text-[10px] leading-4 text-ink-mute">{label}</p>
                    <p className="font-serif text-lg font-bold leading-6">{value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-1 text-[10px] text-src-official">{r.theory}</p>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[10px] leading-4 text-ink-mute">{t("kpiNote")}</p>
      </Card>

      {/* 인기 작품 */}
      <Card Icon={Heart} title={t("popularTitle")}>
        <ol className="space-y-1.5 text-[13px]">
          {popular.map((a, i) => (
            <li key={a.id} className="flex items-center gap-2">
              <span className="w-4 text-ink-mute">{i + 1}</span>
              <Link href={`/artworks/${a.id}`} className="flex-1 truncate font-serif font-semibold">{artworkTitle(a, locale).text}</Link>
              <span className="text-xs text-ink-mute">♥ {a._count.likes}</span>
            </li>
          ))}
        </ol>
      </Card>

      {/* 매개 중심성: 다리 역할 작품 */}
      <Card Icon={Network} title={t("bridgeTitle")} desc={t("bridgeDesc")}>
        <ul className="space-y-2">
          {bridges.map(({ artwork: a, score }) => (
            <li key={a.id} className="text-[13px]">
              <div className="flex items-center justify-between">
                <Link href={`/artworks/${a.id}`} className="truncate font-serif font-semibold">{artworkTitle(a, locale).text}</Link>
                <span className="text-xs tabular-nums text-ink-mute">{score.toFixed(2)}</span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-hanji">
                <div className="h-full rounded-full bg-src-official" style={{ width: `${score * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      {/* 연결 중심성: 시민 큐레이터 후보 */}
      <Card Icon={Award} title={t("hubTitle")} desc={t("hubDesc")}>
        <ul className="space-y-2">
          {hubs.map(({ user: u, degree: d }) => (
            <li key={u.id} className="flex items-center gap-2.5 text-[13px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={u.avatar} alt="" className="h-7 w-7 rounded-full" />
              <Link href={`/users/${u.id}`} className="flex-1 truncate font-semibold">{u.nickname}</Link>
              {u.badge && <span className="rounded-full bg-dan-soft px-2 py-0.5 text-[10px] font-semibold text-dan-deep">{u.badge}</span>}
              <span className="text-xs text-ink-mute">{t("degree", { count: d })}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* 답하지 못한 AI 도슨트 질문 → 스토리 보강 소재 */}
      <Card Icon={MessageCircleQuestion} title={t("questionsTitle")} desc={t("questionsDesc")}>
        {unanswered.length === 0 ? (
          <p className="text-xs text-ink-mute">{t("noQuestions")}</p>
        ) : (
          <ul className="space-y-2 text-[13px]">
            {unanswered.map((q) => (
              <li key={q.id}>
                <span className="font-medium">“{q.question}”</span>{" "}
                <Link href={`/artworks/${q.artworkId}`} className="text-xs text-ink-mute">〈{artworkTitle(q.artwork, locale).text}〉</Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function Card({ Icon, title, desc, children }: { Icon: LucideIcon; title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4">
      <h2 className="flex items-center gap-1.5 text-sm font-semibold">
        <Icon size={16} className="text-dan" /> {title}
      </h2>
      {desc && <p className="mt-1 text-[11px] leading-4 text-ink-mute">{desc}</p>}
      <div className="mt-3">{children}</div>
    </section>
  );
}
