import { useTranslations } from "next-intl";

// 화면을 넘어가는 동안 바로 보여 주는 로딩 화면 (느린 컴퓨터에서도 반응이 있다는 걸 알 수 있게)
export default function Loading() {
  const t = useTranslations("common");
  return (
    <div className="flex min-h-[70dvh] flex-col items-center justify-center gap-3" role="status">
      <span className="h-8 w-8 animate-spin rounded-full border-[3px] border-dan/20 border-t-dan" />
      <p className="text-xs text-ink-mute">{t("loading")}</p>
    </div>
  );
}
