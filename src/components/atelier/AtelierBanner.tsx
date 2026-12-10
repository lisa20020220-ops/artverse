import Link from "next/link";
import { getTranslations } from "next-intl/server";
import AvatarFace from "./AvatarFace";

/** 홈·작품 페이지에서 비하인드 아틀리에로 들어가는 입구 */
export async function AtelierBanner() {
  const t = await getTranslations("atelier");
  return (
    <Link href="/atelier" className="mx-5 mt-5 flex items-center gap-3 overflow-hidden rounded-[24px] bg-atl-navy p-4 text-white">
      <span className="flex -space-x-3">
        <AvatarFace color="#FF6B4A" item="beret" size={42} />
        <AvatarFace color="#4ECDC4" item="gat" size={42} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-[15px] font-bold">{t("name")}</span>
        <span className="mt-0.5 block text-[11px] leading-4 text-white/70">{t("homeBanner")}</span>
      </span>
      <span className="shrink-0 rounded-full bg-atl-coral px-3 py-1.5 text-xs font-bold">{t("homeBannerCta")}</span>
    </Link>
  );
}

export async function AtelierArtworkLink({ roomId }: { roomId: string }) {
  const t = await getTranslations("atelier");
  return (
    <Link
      href={`/atelier/room/${roomId}`}
      className="mx-5 flex items-center justify-center gap-2 rounded-full bg-atl-navy py-3 text-sm font-bold text-white"
    >
      🔍 {t("fromArtwork")}
    </Link>
  );
}
