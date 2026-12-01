import { useTranslations } from "next-intl";
import { ShieldCheck, Landmark, Wallet, Flag } from "lucide-react";

/** 함께 보러 가기 안전 안내: 공공장소에서 만나기, 신고·차단 기능 안내 */
export default function SafetyNotice({ compact = false }: { compact?: boolean }) {
  const t = useTranslations("meetup");
  const items = [
    { Icon: Landmark, text: t("safety1") },
    { Icon: Wallet, text: t("safety2") },
    { Icon: Flag, text: t("safety3") },
  ];
  return (
    <aside className={`rounded-2xl border border-src-official/20 bg-src-official/[0.06] ${compact ? "p-3.5" : "p-4"}`}>
      <p className="flex items-center gap-1.5 text-[13px] font-semibold text-src-official">
        <ShieldCheck size={16} /> {t("safetyTitle")}
      </p>
      <ul className="mt-2 space-y-1.5">
        {items.map(({ Icon, text }) => (
          <li key={text} className="flex items-start gap-2 text-xs leading-5 text-ink-soft">
            <Icon size={13} className="mt-1 shrink-0 text-src-official/70" />
            {text}
          </li>
        ))}
      </ul>
    </aside>
  );
}
