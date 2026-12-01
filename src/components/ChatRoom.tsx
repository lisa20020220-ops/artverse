"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import { Send, RefreshCw } from "lucide-react";
import { sendMessage, type SendState } from "@/actions/social";

type Msg = { id: string; body: string; mine: boolean; createdAt: string };

// 실시간 서버 없이, 몇 초마다 화면을 새로 불러와 새 메시지를 확인한다 (시연용으로 충분)
// 실제 서비스라면 이 부분을 WebSocket 등 실시간 연결로 교체한다.
const POLL_MS = 4000;

export default function ChatRoom({ otherId, canSend, messages }: { meId: string; otherId: string; canSend: boolean; messages: Msg[] }) {
  const t = useTranslations("social");
  const f = useFormatter();
  const router = useRouter();
  const bottom = useRef<HTMLDivElement>(null);
  const [text, setText] = useState("");
  const [state, action, pending] = useActionState<SendState, FormData>(sendMessage.bind(null, otherId), { ok: false });

  useEffect(() => {
    const id = setInterval(() => router.refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [router]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  useEffect(() => {
    if (state.ok) setText("");
  }, [state]);

  return (
    <>
      <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
        <p className="mb-3 flex items-center justify-center gap-1 text-[11px] text-ink-mute">
          <RefreshCw size={11} /> {t("autoRefresh")}
        </p>
        {messages.map((m, i) => {
          const prev = messages[i - 1];
          const showTime = !prev || new Date(m.createdAt).getTime() - new Date(prev.createdAt).getTime() > 10 * 60 * 1000;
          return (
            <div key={m.id}>
              {showTime && (
                <p className="py-2 text-center text-[11px] text-ink-mute">
                  {f.dateTime(new Date(m.createdAt), { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </p>
              )}
              <div className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
                <p
                  className={`max-w-[75%] whitespace-pre-wrap rounded-2xl px-3.5 py-2 text-[14px] leading-6 ${
                    m.mine ? "rounded-br-md bg-dan text-paper" : "rounded-bl-md border border-line bg-white"
                  }`}
                >
                  {m.body}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      {canSend ? (
        <form action={action} className="flex shrink-0 items-center gap-2 border-t border-line bg-paper px-3 py-2.5 pb-safe">
          <input
            name="body"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t("chatPlaceholder")}
            autoComplete="off"
            className="min-w-0 flex-1 rounded-full border border-line bg-white px-4 py-2.5 text-sm outline-none focus:border-ink/40"
          />
          <button disabled={pending || !text.trim()} className="rounded-full bg-ink p-2.5 text-paper disabled:opacity-40" aria-label={t("send")}>
            <Send size={17} />
          </button>
        </form>
      ) : (
        <p className="shrink-0 border-t border-line bg-hanji/60 px-4 py-4 text-center text-sm text-ink-mute">{t("notFriends")}</p>
      )}
    </>
  );
}
