import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-8 text-center">
      <p className="font-serif text-6xl font-bold text-dan/80">404</p>
      <h1 className="mt-4 font-serif text-xl font-semibold">{t("title")}</h1>
      <p className="mt-2 text-sm text-ink-mute">{t("desc")}</p>
      <Link href="/" className="mt-6 rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper">
        {t("home")}
      </Link>
    </div>
  );
}
