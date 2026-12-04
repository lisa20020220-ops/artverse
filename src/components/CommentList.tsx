import Link from "next/link";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { Trash2 } from "lucide-react";
import { deleteComment } from "@/actions/artwork";
import TranslateToggle from "./TranslateToggle";
import ReportButton from "./ReportButton";
import { SourceBadge } from "./badges";

type C = {
  id: string;
  body: string;
  kind: string;
  source: string | null;
  locale: string;
  createdAt: Date;
  author: { id: string; nickname: string; avatar: string; badge: string | null };
};

export default async function CommentList({ comments, viewerId, isAdmin }: { comments: C[]; viewerId: string; isAdmin: boolean }) {
  const t = await getTranslations("comment");
  const locale = await getLocale();
  const format = await getFormatter();
  const now = new Date();

  return (
    <ul className="mt-6 space-y-6">
      {comments.map((c) => {
        const body = <p className="mt-0.5 text-[14px] leading-6">{c.body}</p>;
        return (
          <li key={c.id} className="flex gap-3">
            <Link href={`/users/${c.author.id}`} className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={c.author.avatar} alt="" className="h-[34px] w-[34px] rounded-full" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[13px]">
                <Link href={`/users/${c.author.id}`} className="font-semibold">
                  {c.author.nickname}
                </Link>
                {c.author.badge && <span className="text-[10px] font-semibold text-dan">{c.author.badge}</span>}
                <span
                  className={`rounded px-1.5 text-[10px] font-semibold leading-[18px] ${
                    c.kind === "info" ? "bg-src-user/10 text-src-user" : c.kind === "visit" ? "bg-dan-soft text-dan-deep" : "bg-ink/5 text-ink-soft"
                  }`}
                >
                  {t(c.kind === "info" || c.kind === "visit" ? c.kind : "impression")}
                </span>
                <span className="text-[11px] text-ink-mute">{format.relativeTime(c.createdAt, now)}</span>
              </div>

              {c.locale !== locale ? <TranslateToggle text={c.body}>{body}</TranslateToggle> : body}

              {c.kind === "info" && c.source && (
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <SourceBadge source="user" />
                  <span className="text-[11px] text-ink-mute">{t("source", { source: c.source })}</span>
                </div>
              )}
            </div>
            {c.author.id !== viewerId && (
              <div className="pt-0.5">
                <ReportButton targetType="comment" targetId={c.id} reasons={["wrongInfo", "noSource", "offensive", "spam"]} label={false} />
              </div>
            )}
            {(c.author.id === viewerId || isAdmin) && (
              <form action={deleteComment.bind(null, c.id)}>
                <button className="p-1 text-ink-mute hover:text-dan" aria-label={t("delete")}>
                  <Trash2 size={14} />
                </button>
              </form>
            )}
          </li>
        );
      })}
    </ul>
  );
}
