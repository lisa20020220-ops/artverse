import { useTranslations } from "next-intl";

const STYLE: Record<string, string> = {
  pending: "bg-ink/10 text-ink-soft",
  approved: "bg-src-user text-paper",
  revision: "bg-dan-soft text-dan-deep",
  rejected: "bg-ink text-paper",
};

export default function SubmissionStatus({ status }: { status: string }) {
  const t = useTranslations("submissions.status");
  return <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${STYLE[status] ?? STYLE.pending}`}>{t(status as "pending")}</span>;
}
