"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { RotateCcw } from "lucide-react";
import { resetDemoData } from "@/actions/admin";

/** 운영진 전용: 여러 사람이 써서 어지러워진 데이터를 발표 전에 처음 샘플 상태로 되돌린다 */
export default function AdminResetButton() {
  const t = useTranslations("admin");
  const [pending, start] = useTransition();
  const [done, setDone] = useState(false);

  return (
    <section className="mx-4 mb-10 rounded-2xl border border-dan/30 bg-dan-soft/40 p-4">
      <h2 className="flex items-center gap-1.5 text-sm font-semibold text-dan-deep">
        <RotateCcw size={15} /> {t("resetTitle")}
      </h2>
      <p className="mt-1 text-xs leading-5 text-ink-soft">{t("resetDesc")}</p>
      <button
        type="button"
        disabled={pending}
        onClick={() => {
          if (!confirm(t("resetConfirm"))) return;
          setDone(false);
          start(async () => {
            await resetDemoData();
            setDone(true);
          });
        }}
        className="mt-3 rounded-xl bg-dan px-4 py-2 text-sm font-semibold text-paper disabled:opacity-50"
      >
        {pending ? t("resetting") : t("resetButton")}
      </button>
      {done && !pending && <p className="mt-2 text-xs font-medium text-src-user" role="status">{t("resetDone")}</p>}
    </section>
  );
}
