"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Bookmark } from "lucide-react";
import { setSaved as saveOnServer } from "@/actions/artwork";
import { useServerSync } from "@/lib/useServerSync";

export default function SaveButton({ artworkId, saved: init }: { artworkId: string; saved: boolean }) {
  const t = useTranslations("artwork");
  const [saved, setSaved] = useState(init);
  const sync = useServerSync();
  return (
    <button
      aria-pressed={saved}
      onClick={() => {
        const next = !saved;
        setSaved(next);
        sync(
          () => saveOnServer(artworkId, next),
          (r) => setSaved(r.saved),
        );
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
