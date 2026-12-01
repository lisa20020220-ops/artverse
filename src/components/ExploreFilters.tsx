"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { Search, X, RotateCcw } from "lucide-react";

type Option = { value: string; label: string };

/** 탐색 화면의 검색창 + 필터. 조건은 모두 URL(?q=&era=…)에 담겨 공유·뒤로 가기가 된다 */
export default function ExploreFilters({
  eras,
  artists,
  institutions,
  tags,
}: {
  eras: Option[];
  artists: Option[];
  institutions: Option[];
  tags: Option[];
}) {
  const t = useTranslations("explore");
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");

  const update = (key: string, value: string | null) => {
    // 연달아 바꿀 때도 최신 조건을 쓰도록 훅 값 대신 현재 주소에서 읽는다
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    const url = `/explore${next.size ? `?${next}` : ""}`;
    window.history.replaceState(null, "", url);
    router.replace(url, { scroll: false });
  };

  const activeTag = params.get("tag");
  const onView = params.get("onView") === "1";
  const hasAny = params.size > 0;

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update("q", q.trim() || null);
        }}
        className="flex items-center gap-2 rounded-2xl border border-line bg-white px-3.5 py-2.5 focus-within:border-ink/40"
      >
        <Search size={18} className="text-ink-mute" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("placeholder")}
          enterKeyHint="search"
          className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-mute"
        />
        {q && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              update("q", null);
            }}
            className="text-ink-mute"
            aria-label="clear"
          >
            <X size={16} />
          </button>
        )}
      </form>

      <div>
        <p className="mb-2 text-xs font-semibold text-ink-mute">{t("tags")}</p>
        <ul className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {tags.map((tag) => {
            const active = activeTag === tag.value;
            return (
              <li key={tag.value} className="shrink-0">
                <button
                  onClick={() => update("tag", active ? null : tag.value)}
                  className={`rounded-full px-3 py-1.5 text-[13px] font-medium transition ${
                    active ? "bg-dan text-paper" : "bg-hanji text-ink-soft hover:bg-dan-soft"
                  }`}
                >
                  #{tag.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Select label={t("era")} all={t("all")} value={params.get("era")} options={eras} onChange={(v) => update("era", v)} />
        <Select label={t("artist")} all={t("all")} value={params.get("artist")} options={artists} onChange={(v) => update("artist", v)} />
        <Select label={t("institution")} all={t("all")} value={params.get("inst")} options={institutions} onChange={(v) => update("inst", v)} />
      </div>

      <div className="flex items-center justify-between">
        <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] font-medium">
          <span
            className={`relative h-5 w-9 rounded-full transition ${onView ? "bg-dan" : "bg-ink/15"}`}
            onClick={() => update("onView", onView ? null : "1")}
          >
            <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${onView ? "left-[18px]" : "left-0.5"}`} />
          </span>
          <span onClick={() => update("onView", onView ? null : "1")}>{t("onView")}</span>
        </label>
        {hasAny && (
          <button
            onClick={() => {
              setQ("");
              router.replace("/explore", { scroll: false });
            }}
            className="inline-flex items-center gap-1 text-xs text-ink-mute"
          >
            <RotateCcw size={12} /> {t("reset")}
          </button>
        )}
      </div>
    </div>
  );
}

function Select({
  label,
  all,
  value,
  options,
  onChange,
}: {
  label: string;
  all: string;
  value: string | null;
  options: Option[];
  onChange: (v: string | null) => void;
}) {
  return (
    <label className={`flex flex-col rounded-xl border px-2.5 py-1.5 ${value ? "border-dan bg-dan-soft/40" : "border-line bg-white"}`}>
      <span className="text-[10px] font-semibold text-ink-mute">{label}</span>
      <select
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value || null)}
        className="-ml-0.5 w-full truncate bg-transparent text-[13px] font-medium outline-none"
      >
        <option value="">{all}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
