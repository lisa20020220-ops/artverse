import { useTranslations } from "next-intl";
import { CheckCircle2, AlertTriangle, Info, Sparkles } from "lucide-react";
import type { Finding } from "@/lib/ai/sourceCheck";

const STYLE = {
  ok: { Icon: CheckCircle2, cls: "text-src-user" },
  warn: { Icon: AlertTriangle, cls: "text-dan-deep" },
  info: { Icon: Info, cls: "text-src-official" },
} as const;

/** 운영진 검수 화면의 'AI 출처 확인 보조' 결과 (모의). 최종 판단은 운영진이 한다 */
export default function AiSourceCheck({ findings }: { findings: Finding[] }) {
  const t = useTranslations("admin.ai");
  const warns = findings.filter((f) => f.level === "warn").length;
  return (
    <div className="mt-3 rounded-xl border border-src-official/25 bg-src-official/[0.04] p-3">
      <p className="flex items-center justify-between text-[12px] font-semibold">
        <span className="flex items-center gap-1 text-src-official">
          <Sparkles size={13} /> {t("title")}
        </span>
        <span className={warns ? "text-dan-deep" : "text-src-user"}>{warns ? t("warnCount", { count: warns }) : t("allOk")}</span>
      </p>
      <ul className="mt-2 space-y-1.5">
        {findings.map((f, i) => {
          const { Icon, cls } = STYLE[f.level];
          return (
            <li key={i} className="flex items-start gap-1.5 text-[12px] leading-5">
              <Icon size={13} className={`mt-[3px] shrink-0 ${cls}`} />
              <span>{t(`f.${f.key}` as "f.duplicate", f.values ?? {})}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-[10px] text-ink-mute">{t("note")}</p>
    </div>
  );
}
