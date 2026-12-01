import BottomNav from "@/components/BottomNav";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";

export default async function TabsLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = await db.message.count({ where: { receiverId: user.id, readAt: null } });
  return (
    <>
      <main className="pb-24">{children}</main>
      <BottomNav unread={unread} />
    </>
  );
}
