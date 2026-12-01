"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Check, ImageOff, MapPin, Minus, Plus } from "lucide-react";
import { createMeetup, type MeetupFormState } from "@/actions/meetup";

type ArtOption = { id: string; title: string; artist: string; imageUrl: string | null; showImage: boolean; place: string };

export default function MeetupForm({ artworks, initialArtworkId, defaultDate, minDate }: { artworks: ArtOption[]; initialArtworkId?: string; defaultDate: string; minDate: string }) {
  const t = useTranslations("meetup");
  const [state, action, pending] = useActionState<MeetupFormState, FormData>(createMeetup, {});
  const v = state.values ?? {};
  const [artworkId, setArtworkId] = useState(v.artworkId ?? initialArtworkId ?? "");
  const [capacity, setCapacity] = useState(Number(v.capacity ?? 4));
  const selected = artworks.find((a) => a.id === artworkId);

  // 선택한 작품이 목록 앞쪽에 오도록
  const ordered = selected ? [selected, ...artworks.filter((a) => a.id !== selected.id)] : artworks;

  return (
    <form action={action} className="space-y-7 px-5 pb-10 pt-6">
      <input type="hidden" name="artworkId" value={artworkId} />
      <input type="hidden" name="capacity" value={capacity} />

      <fieldset className="min-w-0">
        <legend className="text-[15px] font-semibold">{t("formArtwork")}</legend>
        <p className="mt-0.5 text-xs text-ink-mute">{t("formArtworkHelp")}</p>
        <ul className="no-scrollbar -mx-5 mt-3 flex gap-2.5 overflow-x-auto px-5 pb-1">
          {ordered.map((a) => {
            const on = a.id === artworkId;
            return (
              <li key={a.id} className="w-[104px] shrink-0">
                <button type="button" onClick={() => setArtworkId(a.id)} className="block w-full text-left">
                  <div
                    className={`relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-2xl bg-hanji ring-2 transition ${on ? "ring-dan" : "ring-transparent"}`}
                  >
                    {a.showImage && a.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={a.imageUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <ImageOff size={18} className="text-ink-mute" strokeWidth={1.5} />
                    )}
                    {on && (
                      <span className="absolute right-1.5 top-1.5 rounded-full bg-dan p-0.5 text-paper">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    )}
                  </div>
                  <p className={`mt-1.5 truncate font-serif text-[13px] ${on ? "font-bold text-dan" : "font-semibold"}`}>{a.title}</p>
                  <p className="truncate text-[11px] text-ink-mute">{a.artist}</p>
                </button>
              </li>
            );
          })}
        </ul>
        {selected && (
          <p className="mt-3 flex items-center gap-1.5 rounded-xl bg-hanji/70 px-3 py-2 text-[13px] font-medium">
            <MapPin size={14} className="text-dan" /> {t("placeAuto", { name: selected.place })}
          </p>
        )}
      </fieldset>

      <label className="block">
        <span className="text-[15px] font-semibold">{t("formDate")}</span>
        <input
          type="datetime-local"
          name="date"
          defaultValue={v.date ?? defaultDate}
          min={minDate}
          className="mt-2 block w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm outline-none focus:border-ink/40"
        />
      </label>

      <div>
        <span className="text-[15px] font-semibold">{t("formCapacity")}</span>
        <div className="mt-2 flex items-center gap-4">
          <button type="button" onClick={() => setCapacity(Math.max(2, capacity - 1))} className="rounded-full border border-line bg-white p-2.5 disabled:opacity-30" disabled={capacity <= 2} aria-label="-">
            <Minus size={16} />
          </button>
          <span className="min-w-[3ch] text-center font-serif text-2xl font-bold">{capacity}</span>
          <button type="button" onClick={() => setCapacity(Math.min(10, capacity + 1))} className="rounded-full border border-line bg-white p-2.5 disabled:opacity-30" disabled={capacity >= 10} aria-label="+">
            <Plus size={16} />
          </button>
          <span className="text-xs text-ink-mute">2–10</span>
        </div>
      </div>

      <label className="block">
        <span className="text-[15px] font-semibold">{t("formDescription")}</span>
        <textarea
          name="description"
          rows={3}
          maxLength={300}
          defaultValue={v.description}
          placeholder={t("formDescriptionPlaceholder")}
          className="mt-2 block w-full resize-none rounded-xl border border-line bg-white px-3.5 py-3 text-sm leading-6 outline-none focus:border-ink/40"
        />
      </label>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-src-official/25 bg-src-official/[0.06] p-4">
        <input type="checkbox" name="safety" defaultChecked={v.safety === "on"} className="mt-0.5 h-4 w-4 accent-[#2F5D8A]" />
        <span className="text-[13px] leading-5 text-ink-soft">{t("formSafety")}</span>
      </label>

      {state.error && <p className="rounded-xl bg-dan-soft px-3.5 py-2.5 text-sm font-medium text-dan-deep">{t(`error.${state.error}`)}</p>}

      <button disabled={pending} className="w-full rounded-2xl bg-dan py-4 text-[15px] font-semibold text-paper shadow-sm transition hover:bg-dan-deep disabled:opacity-50">
        {pending ? t("formSubmitting") : t("formSubmit")}
      </button>
    </form>
  );
}
