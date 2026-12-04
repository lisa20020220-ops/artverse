import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { db } from "@/lib/db";
import { loginAs } from "@/actions/session";
import AdminLogin from "@/components/AdminLogin";

export default async function LoginPage() {
  const t = await getTranslations();
  const users = await db.user.findMany({ orderBy: { createdAt: "asc" } });
  const card = (u: (typeof users)[number]) => (
    <>
      <Image src={u.avatar} alt="" width={44} height={44} className="rounded-full" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5">
          <span className="font-semibold">{u.nickname}</span>
          {u.role === "admin" && <Tag tone="ink">{t("login.admin")}</Tag>}
          {u.locale === "en" && <Tag tone="blue">{t("login.foreign")}</Tag>}
          {u.badge && u.role !== "admin" && <Tag tone="dan">{u.badge}</Tag>}
        </span>
        <span className="mt-0.5 block truncate text-xs text-ink-mute">{u.bio}</span>
      </span>
    </>
  );
  return (
    <div className="flex min-h-dvh flex-col px-6 pb-10 pt-16">
      <p className="text-xs font-semibold tracking-[0.3em] text-dan">ART + UNIVERSE</p>
      <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight">{t("common.appName")}</h1>
      <p className="mt-3 font-serif text-[15px] leading-relaxed text-ink-soft">{t("common.slogan")}</p>

      <div className="mt-12">
        <h2 className="text-base font-semibold">{t("login.title")}</h2>
        <p className="mt-1 text-sm text-ink-mute">{t("login.desc")}</p>
      </div>

      <ul className="mt-5 space-y-2.5">
        {users.map((u) => (
          <li key={u.id}>
            {u.role === "admin" ? (
              // 운영진은 비밀번호가 필요하다 (환경 변수 ADMIN_PASSWORD)
              <AdminLogin userId={u.id}>{card(u)}</AdminLogin>
            ) : (
              <form action={loginAs.bind(null, u.id)}>
                <button className="flex w-full items-center gap-3 rounded-2xl border border-line bg-white/60 px-4 py-3 text-left transition hover:border-dan/50 hover:bg-white">
                  {card(u)}
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Tag({ tone, children }: { tone: "ink" | "blue" | "dan"; children: React.ReactNode }) {
  const cls = { ink: "bg-ink text-paper", blue: "bg-src-official/10 text-src-official", dan: "bg-dan-soft text-dan-deep" }[tone];
  return <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${cls}`}>{children}</span>;
}
