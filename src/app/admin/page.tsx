import { requireAdmin } from "@/lib/auth";
import PageHeader from "@/components/PageHeader";
import ComingSoon from "@/components/ComingSoon";

export default async function AdminPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Admin" />
      <ComingSoon />
    </>
  );
}
