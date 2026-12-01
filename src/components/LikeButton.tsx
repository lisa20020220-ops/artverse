"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Heart } from "lucide-react";
import { toggleLike } from "@/actions/artwork";

export default function LikeButton({ artworkId, liked: initLiked, count: initCount, size = 20 }: { artworkId: string; liked: boolean; count: number; size?: number }) {
  const t = useTranslations("artwork");
  const [liked, setLiked] = useState(initLiked);
  const [count, setCount] = useState(initCount);
  const [pending, start] = useTransition();

  return (
    <button
      aria-label={t("like")}
      aria-pressed={liked}
      disabled={pending}
      onClick={() => {
        // 화면을 먼저 바꾸고(낙관적 업데이트) 서버 결과로 맞춘다
        setLiked(!liked);
        setCount(count + (liked ? -1 : 1));
        start(async () => {
          const r = await toggleLike(artworkId);
          setLiked(r.liked);
          setCount(r.count);
        });
      }}
      className="inline-flex items-center gap-1.5 text-sm text-ink-soft"
    >
      <Heart size={size} strokeWidth={1.8} className={`transition ${liked ? "scale-110 fill-dan text-dan" : ""}`} />
      <span className={liked ? "font-semibold text-dan" : ""}>{count}</span>
    </button>
  );
}
