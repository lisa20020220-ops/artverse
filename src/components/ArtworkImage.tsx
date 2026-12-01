import Link from "next/link";
import { useTranslations } from "next-intl";
import { ExternalLink, ImageOff } from "lucide-react";
import { canShowImage, HIDDEN_IMAGE_SOURCE, PLACEHOLDER_IMAGE_SOURCE } from "@/lib/constants";
import { CopyrightBadge } from "./badges";

type Props = {
  artwork: { titleKo: string; imageUrl: string | null; imageSource: string; copyrightStatus: string };
  institution: { name: string; homepage: string };
  /** 이미지 아래 출처·저작권 표시 (모든 작품 이미지에 표시하는 것이 원칙) */
  caption?: boolean;
  className?: string;
  /** 이미지를 눌렀을 때 갈 곳. 이미지가 숨겨진 경우엔 안쪽의 기관 링크와 겹치지 않도록 링크를 걸지 않는다 */
  href?: string;
};

/**
 * 작품 이미지 + 출처·저작권 표시.
 * 저작권이 있거나 확인 중이면 이미지를 띄우지 않고 소장 기관 안내 카드를 보여 준다.
 */
export default function ArtworkImage({ artwork, institution, caption = true, className = "", href }: Props) {
  const t = useTranslations("artwork");
  const show = canShowImage(artwork.copyrightStatus) && artwork.imageUrl;
  const sourceText =
    artwork.imageSource === PLACEHOLDER_IMAGE_SOURCE
      ? t("placeholderSource")
      : artwork.imageSource === HIDDEN_IMAGE_SOURCE
        ? t("hiddenSource")
        : artwork.imageSource;

  return (
    <figure className={className}>
      {show ? (
        (() => {
          // 로컬 파일(public/artworks/)만 사용. 원본 비율을 그대로 살리기 위해 <img> 사용
          // eslint-disable-next-line @next/next/no-img-element
          const img = <img src={artwork.imageUrl!} alt={artwork.titleKo} className="block h-auto w-full bg-hanji" />;
          return href ? (
            <Link href={href} className="block">
              {img}
            </Link>
          ) : (
            img
          );
        })()
      ) : (
        <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 bg-hanji px-8 text-center">
          <ImageOff size={28} className="text-ink-mute" strokeWidth={1.5} />
          <p className="font-serif text-base font-semibold">{t("imageHiddenTitle")}</p>
          <p className="text-xs leading-relaxed text-ink-mute">{t("imageHiddenDesc")}</p>
          <a
            href={institution.homepage}
            target="_blank"
            rel="noreferrer"
            className="mt-1 inline-flex items-center gap-1 rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-paper"
          >
            {t("goInstitution", { name: institution.name })}
            <ExternalLink size={12} />
          </a>
        </div>
      )}
      {caption && (
        <figcaption className="flex flex-wrap items-center gap-x-1.5 gap-y-1 px-5 pt-2 text-[11px] leading-4 text-ink-mute">
          <span>
            {t("imageSource")}: {sourceText}
          </span>
          <span aria-hidden>·</span>
          <CopyrightBadge status={artwork.copyrightStatus} />
        </figcaption>
      )}
    </figure>
  );
}
