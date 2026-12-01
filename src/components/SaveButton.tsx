"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Bookmark } from "lucide-react";
import { toggleSave } from "@/actions/artwork";

export default function SaveButton({ artworkId, saved: init }: { artworkId: string; saved: boolean }) {
  const t = useTranslations("artwork");
  const [saved, setSaved] = useState(init);
  const [pending, start] = useTransition();
  return (
    <button
      aria-pressed={saved}
      disabled={pending}
      onClick={() => {
        setSaved(!saved);
        start(async () => setSaved((await toggleSave(artworkId)).saved));
      }}
      className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition ${
        saved ? "bg-ink text-paper" : "border border-ink/20 text-ink"
      }`}
    >
      <Bookmark size={15} className={saved ? "fill-paper" : ""} />
      {saved ? t("saved") : t("save")}
    </button>
  );
}
