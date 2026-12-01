import { getTranslations } from "next-intl/server";
import PageHeader from "@/components/PageHeader";
import ComingSoon from "@/components/ComingSoon";

export default async function HomePage() {
  const t = await getTranslations("common");
  return (
    <>
      <PageHeader title={t("appName")} />
      <ComingSoon />
    </>
  );
}
