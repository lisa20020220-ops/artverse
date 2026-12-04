"use client";

import { startTransition, useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Hourglass, Landmark, Lock, ScrollText, Info, ImageOff, Check } from "lucide-react";
import { submitArtwork, type SubmissionFormState } from "@/actions/submission";
import { COPYRIGHT_STATUSES, ERAS, ERA_KEYS, canShowImage } from "@/lib/constants";
import { canonicalArtist } from "@/lib/artists";

const COPYRIGHT_ICON = { expired: Hourglass, kogl: Landmark, protected: Lock, checking: ScrollText } as const;

type Initial = Partial<Record<string, string>>;

/**
 * 작품 등록 신청 폼 (이용자 여정 ③ 공유)
 * 이미지 출처와 저작권 상태는 필수 입력이다.
 */
export default function SubmissionForm({ institutions, artists, initial, editId }: { institutions: string[]; artists: string[]; initial?: Initial; editId?: string }) {
  const t = useTranslations("submit");
  const te = useTranslations("era");
  const [state, action, pending] = useActionState<SubmissionFormState, FormData>(submitArtwork, {});
  const v: Initial = state.values ?? initial ?? {};
  const [copyright, setCopyright] = useState(v.copyrightStatus ?? "");
  const [storyLen, setStoryLen] = useState((v.story ?? "").length);
  // select 는 폼 초기화 때 값이 사라지므로 상태로 들고 있는다
  const [era, setEra] = useState(v.era ?? "");
  // 작가명 표기 통일 (전거통제): '단원' → '김홍도' 처럼 대표 표기를 추천한다
  const [artist, setArtist] = useState(v.artist ?? "");
  const canon = canonicalArtist(artist, artists);
  const err = state.error;

  const field = (name: string) =>
    `mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-ink-mute/70 focus:border-ink/40 ${
      err === name || (name === "story" && err === "storyShort") ? "border-dan ring-2 ring-dan/15" : "border-line"
    }`;

  return (
    <form
      // form action 대신 onSubmit 으로 보낸다: React의 자동 폼 초기화가 일어나지 않아, 검증에 실패해도 입력값(선택 상자 포함)이 그대로 남는다
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="px-5 pb-12 pt-2"
    >
      {editId && <input type="hidden" name="editId" value={editId} />}
      <input type="hidden" name="copyrightStatus" value={copyright} />

      {/* 1. 작품 정보 */}
      <Step n={1} title={t("stepArtwork")}>
        <Label text={t("titleKo")} required>
          <input name="titleKo" defaultValue={v.titleKo} placeholder={t("titleKoPh")} className={field("titleKo")} />
        </Label>
        <Label text={t("titleEn")}>
          <input name="titleEn" defaultValue={v.titleEn} placeholder={t("titleEnPh")} className={field("titleEn")} />
        </Label>
        <div className="grid grid-cols-2 gap-3">
          <Label text={t("artist")} required>
            <input name="artist" list="artists" value={artist} onChange={(e) => setArtist(e.target.value)} placeholder={t("artistPh")} className={field("artist")} />
            <datalist id="artists">
              {artists.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </Label>
          <Label text={t("year")} required>
            <input name="year" defaultValue={v.year} placeholder={t("yearPh")} className={field("year")} />
          </Label>
        </div>
        {canon && (
          <p className="-mt-1 flex flex-wrap items-center gap-1.5 rounded-xl bg-src-official/[0.06] px-3 py-2 text-[12px] text-src-official">
            {t("artistAlias", { from: artist, to: canon })}
            <button type="button" onClick={() => setArtist(canon)} className="rounded-full bg-src-official px-2 py-0.5 text-[11px] font-semibold text-paper">
              {t("artistAliasApply")}
            </button>
          </p>
        )}
        <Label text={t("medium")} required>
          <input name="medium" defaultValue={v.medium} placeholder={t("mediumPh")} className={field("medium")} />
        </Label>
        <div className="grid grid-cols-2 gap-3">
          <Label text={t("era")} required>
            <select name="era" value={era} onChange={(e) => setEra(e.target.value)} className={field("era")}>
              <option value="">{t("selectEra")}</option>
              {ERAS.map((e) => (
                <option key={e} value={e}>
                  {te(ERA_KEYS[e] as "lateJoseon")}
                </option>
              ))}
            </select>
          </Label>
          <Label text={t("institutionName")} required>
            <input name="institutionName" list="institutions" defaultValue={v.institutionName} placeholder={t("institutionPh")} className={field("institutionName")} />
            <datalist id="institutions">
              {institutions.map((n) => (
                <option key={n} value={n} />
              ))}
            </datalist>
          </Label>
        </div>
        <Label text={t("tags")}>
          <input name="tags" defaultValue={v.tags} placeholder={t("tagsPh")} className={field("tags")} />
        </Label>
      </Step>

      {/* 2. 이야기 */}
      <Step n={2} title={t("stepStory")}>
        <Label text={t("story")} required aside={<span className={storyLen < 20 ? "text-ink-mute" : "text-src-user"}>{t("storyCount", { count: storyLen })}</span>}>
          <textarea
            name="story"
            rows={6}
            maxLength={2000}
            defaultValue={v.story}
            onChange={(e) => setStoryLen(e.target.value.trim().length)}
            placeholder={t("storyPh")}
            className={`${field("story")} resize-none leading-6`}
          />
        </Label>
        <Label text={t("infoSource")} required>
          <input name="infoSource" defaultValue={v.infoSource} placeholder={t("infoSourcePh")} className={field("infoSource")} />
        </Label>
      </Step>

      {/* 3. 이미지 출처와 저작권 (필수) */}
      <Step n={3} title={t("stepImage")}>
        <Label text={t("imageSource")} required>
          <input name="imageSource" defaultValue={v.imageSource} placeholder={t("imageSourcePh")} className={field("imageSource")} />
          <span className="mt-1.5 flex items-start gap-1 text-[11px] leading-4 text-ink-mute">
            <Info size={12} className="mt-px shrink-0" /> {t("imageSourceHelp")}
          </span>
        </Label>

        <div>
          <p className="flex items-center gap-1 text-[13px] font-semibold">
            {t("copyrightStatus")} <span className="text-dan">*</span>
          </p>
          <div role="radiogroup" className={`mt-2 grid grid-cols-2 gap-2 rounded-2xl ${err === "copyrightStatus" ? "ring-2 ring-dan/30 ring-offset-2 ring-offset-paper" : ""}`}>
            {COPYRIGHT_STATUSES.map((s) => {
              const Icon = COPYRIGHT_ICON[s];
              const on = copyright === s;
              const open = canShowImage(s);
              return (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setCopyright(s)}
                  className={`relative flex flex-col items-start rounded-2xl border p-3 text-left transition ${
                    on ? (open ? "border-src-user bg-src-user/[0.07]" : "border-dan bg-dan-soft/50") : "border-line bg-white hover:border-ink/25"
                  }`}
                >
                  <Icon size={18} className={on ? (open ? "text-src-user" : "text-dan") : "text-ink-mute"} />
                  <span className="mt-2 text-[13px] font-semibold">{t(`copyright.${s}`)}</span>
                  <span className="mt-0.5 text-[11px] leading-4 text-ink-mute">{t(`copyrightDesc.${s}`)}</span>
                  {on && (
                    <span className={`absolute right-2.5 top-2.5 rounded-full p-0.5 text-paper ${open ? "bg-src-user" : "bg-dan"}`}>
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p
            className={`mt-2.5 flex items-start gap-1.5 rounded-xl px-3 py-2 text-[11px] leading-4 ${
              copyright && !canShowImage(copyright) ? "bg-dan-soft text-dan-deep" : "bg-hanji/70 text-ink-soft"
            }`}
          >
            <ImageOff size={13} className="mt-px shrink-0" /> {t("copyrightNote")}
          </p>
        </div>
      </Step>

      <label className={`mt-8 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 ${err === "agree" ? "border-dan" : "border-line"} bg-white`}>
        <input type="checkbox" name="agree" defaultChecked={v.agree === "on"} className="mt-0.5 h-4 w-4 accent-[#C8553D]" />
        <span className="text-[13px] leading-5 text-ink-soft">{t("agree")}</span>
      </label>

      {err && <p className="mt-4 rounded-xl bg-dan-soft px-3.5 py-2.5 text-sm font-medium text-dan-deep">{t(`error.${err}` as "error.titleKo")}</p>}

      <button disabled={pending} className="mt-4 w-full rounded-2xl bg-dan py-4 text-[15px] font-semibold text-paper shadow-sm transition hover:bg-dan-deep disabled:opacity-50">
        {pending ? t("submitting") : t("submit")}
      </button>
    </form>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="pt-8">
      <h2 className="flex items-center gap-2.5">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-xs font-bold text-paper">{n}</span>
        <span className="font-serif text-lg font-semibold">{title}</span>
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Label({ text, required, aside, children }: { text: string; required?: boolean; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-center justify-between text-[13px] font-semibold">
        <span>
          {text} {required && <span className="text-dan">*</span>}
        </span>
        {aside && <span className="text-[11px] font-normal">{aside}</span>}
      </span>
      {children}
    </label>
  );
}
