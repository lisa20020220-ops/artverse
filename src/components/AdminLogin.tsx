"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Lock } from "lucide-react";
import { loginAdmin } from "@/actions/session";

/** 운영진 계정 카드: 누르면 비밀번호 입력 칸이 열린다 */
export default function AdminLogin({ userId, children }: { userId: string; children: React.ReactNode }) {
  const t = useTranslations("login");
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(loginAdmin.bind(null, userId), {} as { error?: boolean });
  const [pw, setPw] = useState("");

  return (
    <div className={`rounded-2xl border bg-white/60 transition ${open ? "border-ink/40 bg-white" : "border-line hover:border-dan/50 hover:bg-white"}`}>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left">
        {children}
        <Lock size={15} className="shrink-0 text-ink-mute" aria-label={t("adminHint")} />
      </button>
      {open && (
        <form action={action} className="px-4 pb-4">
          <p className="text-xs text-ink-mute">{t("adminHint")}</p>
          <div className="mt-2 flex gap-2">
            <input
              type="password"
              name="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              placeholder={t("passwordPlaceholder")}
              autoFocus
              required
              className="min-w-0 flex-1 rounded-xl border border-line bg-paper px-3 py-2 text-sm outline-none focus:border-ink"
            />
            <button disabled={pending} className="shrink-0 rounded-xl bg-ink px-4 text-sm font-semibold text-paper disabled:opacity-50">
              {t("enter")}
            </button>
          </div>
          {state.error && !pending && <p className="mt-2 text-xs font-medium text-dan" role="alert">{t("wrongPassword")}</p>}
        </form>
      )}
    </div>
  );
}
