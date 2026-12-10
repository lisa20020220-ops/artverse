"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

type Counts = { total: number; rooms: Record<string, number> };

/** 로비에 있는 동안 5초마다 접속을 알리고, 실제 접속자 수를 받아 온다 (지어낸 숫자 없음) */
export function useLiveCounts(initial: Counts) {
  const [counts, setCounts] = useState(initial);
  useEffect(() => {
    let alive = true;
    const ping = () =>
      fetch("/api/atelier/presence", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ room: "lobby" }) })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => alive && j?.counts && setCounts(j.counts))
        .catch(() => {});
    ping();
    const id = setInterval(ping, 5000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);
  return counts;
}

export function LivePill({ total }: { total: number }) {
  const t = useTranslations("atelier");
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-atl-navy shadow backdrop-blur-md">
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-atl-mint opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-atl-mint" />
      </span>
      {t("live", { count: total })}
    </span>
  );
}
