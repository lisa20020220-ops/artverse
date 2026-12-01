import { useTranslations } from "next-intl";
import { ShieldCheck, BadgeCheck, UserRoundPen } from "lucide-react";

// 정보 출처 배지: 기관 공식 정보 / 운영진 검수 스토리 / 이용자 정보 를 색으로 구분
const SOURCE_STYLE = {
  official: { cls: "bg-src-official/10 text-src-official ring-src-official/25", Icon: ShieldCheck },
  curated: { cls: "bg-src-curated/10 text-src-curated ring-src-curated/25", Icon: BadgeCheck },
  user: { cls: "bg-src-user/10 text-src-user ring-src-user/25", Icon: UserRoundPen },
} as const;

export function SourceBadge({ source, className = "" }: { source: string; className?: string }) {
  const t = useTranslations("source");
  const key = (source in SOURCE_STYLE ? source : "user") as keyof typeof SOURCE_STYLE;
  const { cls, Icon } = SOURCE_STYLE[key];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${cls} ${className}`}>
      <Icon size={12} strokeWidth={2.2} />
      {t(key)}
    </span>
  );
}

export function SampleTag({ className = "" }: { className?: string }) {
  const t = useTranslations("common");
  return (
    <span className={`inline-flex shrink-0 items-center rounded border border-dashed border-dan/60 px-1 text-[10px] font-semibold leading-4 text-dan ${className}`}>
      {t("sample")}
    </span>
  );
}

export function CopyrightBadge({ status }: { status: string }) {
  const t = useTranslations("artwork.copyrightStatus");
  const open = status === "expired" || status === "kogl";
  return (
    <span className={`inline-flex items-center rounded-full px-1.5 text-[10px] font-semibold leading-[18px] ${open ? "bg-ink/5 text-ink-soft" : "bg-dan-soft text-dan-deep"}`}>
      {t(status as "expired")}
    </span>
  );
}
