import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { getRelation } from "@/lib/relation";
import BackButton from "@/components/BackButton";
import ChatRoom from "@/components/ChatRoom";

export default async function ChatPage({ params }: { params: Promise<{ userId: string }> }) {
  const { userId } = await params;
  const me = await requireUser();
  const t = await getTranslations();
  const other = await db.user.findUnique({ where: { id: userId } });
  if (!other || other.id === me.id) notFound();

  const rel = await getRelation(me.id, other.id);
  const canSend = rel.status === "friends" && !rel.blockedByMe && !rel.blockedMe;

  // 상대가 보낸 메시지를 읽음 처리
  await db.message.updateMany({ where: { senderId: other.id, receiverId: me.id, readAt: null }, data: { readAt: new Date() } });

  const messages = await db.message.findMany({
    where: { OR: [{ senderId: me.id, receiverId: other.id }, { senderId: other.id, receiverId: me.id }] },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-14 shrink-0 items-center gap-2 border-b border-line bg-paper px-4">
        <BackButton label={t("common.back")} />
        <Link href={`/users/${other.id}`} className="flex items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={other.avatar} alt="" className="h-8 w-8 rounded-full" />
          <span className="font-semibold">{other.nickname}</span>
        </Link>
      </header>
      <ChatRoom
        meId={me.id}
        otherId={other.id}
        canSend={canSend}
        messages={messages.map((m) => ({ id: m.id, body: m.body, mine: m.senderId === me.id, createdAt: m.createdAt.toISOString() }))}
      />
    </div>
  );
}
