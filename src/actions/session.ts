"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { USER_COOKIE, getCurrentUser } from "@/lib/auth";
import { LOCALE_COOKIE } from "@/i18n/request";
import { LOCALES, type Locale } from "@/lib/constants";

const YEAR = 60 * 60 * 24 * 365;

/** 시연용 로그인: 고른 시드 계정으로 바로 로그인하고, 그 이용자의 사용 언어를 적용한다 */
export async function loginAs(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user) return;
  const store = await cookies();
  store.set(USER_COOKIE, user.id, { path: "/", maxAge: YEAR, sameSite: "lax" });
  store.set(LOCALE_COOKIE, user.locale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  redirect(user.role === "admin" ? "/admin" : "/");
}

export async function logout() {
  (await cookies()).delete(USER_COOKIE);
  redirect("/login");
}

export async function setLocale(locale: Locale) {
  if (!LOCALES.includes(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  const user = await getCurrentUser();
  if (user) await db.user.update({ where: { id: user.id }, data: { locale } });
  revalidatePath("/", "layout");
}
