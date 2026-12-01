import { getTranslations } from "next-intl/server";
import PageHeader from "@/components/PageHeader";
import ComingSoon from "@/components/ComingSoon";

export default async function Page() {
  const t = await getTranslations("nav");
  return (
    <>
      <PageHeader title={t("messages")} />
      <ComingSoon />
    </>
  );
}
