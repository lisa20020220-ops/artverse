import { useTranslations } from "next-intl";

export default function ComingSoon() {
  const t = useTranslations("common");
  return <p className="px-5 py-16 text-center text-sm text-ink-mute">{t("comingSoon")}</p>;
}
