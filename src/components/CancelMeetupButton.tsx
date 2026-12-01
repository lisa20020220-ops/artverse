"use client";

import { useTransition } from "react";
import { useTranslations } from "next-intl";
import { cancelMeetup } from "@/actions/meetup";

export default function CancelMeetupButton({ meetupId }: { meetupId: string }) {
  const t = useTranslations("meetup");
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => window.confirm(t("cancelConfirm")) && start(() => cancelMeetup(meetupId))}
      className="w-full rounded-2xl border border-dan/40 bg-white py-4 text-[15px] font-semibold text-dan"
    >
      {t("cancel")}
    </button>
  );
}
