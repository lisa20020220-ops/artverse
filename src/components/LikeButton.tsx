"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Heart } from "lucide-react";
import { setLike } from "@/actions/artwork";
import { useServerSync } from "@/lib/useServerSync";

export default function LikeButton({ artworkId, liked: initLiked, count: initCount, size = 20 }: { artworkId: string; liked: boolean; count: number; size?: number }) {
  const t = useTranslations("artwork");
  const [liked, setLiked] = useState(initLiked);
  const [count, setCount] = useState(initCount);
  const sync = useServerSync();

  return (
    <button
      aria-label={t("like")}
      aria-pressed={liked}
      onClick={() => {
        const next = !liked;
        setLiked(next);
        setCount((c) => c + (next ? 1 : -1));
        sync(
          () => setLike(artworkId, next),
          (r) => {
            setLiked(r.liked);
            setCount(r.count);
          },
        );
      }}
      className="inline-flex items-center gap-1.5 text-sm text-ink-soft"
    >
      <Heart size={size} strokeWidth={1.8} className={`transition ${liked ? "scale-110 fill-dan text-dan" : ""}`} />
      <span className={liked ? "font-semibold text-dan" : ""}>{count}</span>
    </button>
  );
}
