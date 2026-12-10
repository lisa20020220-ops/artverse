import { requireUser } from "@/lib/auth";

/** 비하인드 아틀리에(메타버스 전시관) 공통 틀: 로그인한 사람만 들어올 수 있다 */
export default async function AtelierLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <div className="min-h-dvh bg-atl-beige text-atl-navy">{children}</div>;
}
