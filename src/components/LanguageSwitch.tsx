"use client";

import { useTransition } from "react";
import { useLocale } from "next-intl";
import { useRouter } from "next/navigation";
import { setLocale } from "@/actions/session";
import type { Locale } from "@/lib/constants";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "ko", label: "한국어" },
  { value: "en", label: "English" },
];

export default function LanguageSwitch() {
  const locale = useLocale();
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className={`inline-flex rounded-full bg-hanji p-0.5 text-[13px] font-semibold ${pending ? "opacity-60" : ""}`}>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          disabled={pending}
          onClick={() =>
            start(async () => {
              await setLocale(o.value);
              router.refresh();
            })
          }
          className={`rounded-full px-3.5 py-1.5 transition ${locale === o.value ? "bg-ink text-paper" : "text-ink-mute"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
