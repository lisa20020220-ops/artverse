"use client";

import { useLinkStatus } from "next/link";
import { Loader2 } from "lucide-react";

/** <Link> 안에 넣으면, 누른 뒤 다음 화면을 불러오는 동안 작은 로딩 표시를 보여 준다 */
export default function LinkPending({ size = 14, className = "" }: { size?: number; className?: string }) {
  const { pending } = useLinkStatus();
  return pending ? <Loader2 size={size} className={`animate-spin ${className}`} aria-hidden /> : null;
}
