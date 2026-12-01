"use client";

import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export default function BackButton({ label }: { label: string }) {
  const router = useRouter();
  return (
    <button
      onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
      className="-ml-2 rounded-full p-2 text-ink hover:bg-ink/5"
      aria-label={label}
    >
      <ChevronLeft size={22} />
    </button>
  );
}
