"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { Ban } from "lucide-react";
import { toggleBlock } from "@/actions/social";

export default function BlockButton({ userId, name, blocked }: { userId: string; name: string; blocked: boolean }) {
  const t = useTranslations("social");
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (!blocked && !window.confirm(t("blockConfirm", { name }))) return;
        start(() => toggleBlock(userId));
      }}
      className="inline-flex items-center gap-1 text-xs text-ink-mute hover:text-dan"
    >
      <Ban size={14} />
      {blocked ? t("unblock") : t("block")}
    </button>
  );
}
