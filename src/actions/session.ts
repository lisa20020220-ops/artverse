"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { ADMIN_COOKIE, USER_COOKIE, adminToken, checkAdminPassword, getCurrentUser } from "@/lib/auth";
import { LOCALE_COOKIE } from "@/i18n/request";
import { LOCALES, type Locale } from "@/lib/constants";

const YEAR = 60 * 60 * 24 * 365;

/** 시연용 로그인: 고른 시드 계정으로 바로 로그인하고, 그 이용자의 사용 언어를 적용한다 (운영진 제외) */
export async function loginAs(userId: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user || user.role === "admin") return;
  const store = await cookies();
  store.set(USER_COOKIE, user.id, { path: "/", maxAge: YEAR, sameSite: "lax" });
  store.set(LOCALE_COOKIE, user.locale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  store.delete(ADMIN_COOKIE);
  redirect("/");
}

/** 운영진 로그인: 비밀번호(환경 변수 ADMIN_PASSWORD)가 맞아야 들어갈 수 있다 */
export async function loginAdmin(userId: string, _prev: { error?: boolean }, formData: FormData) {
  const user = await db.user.findUnique({ where: { id: userId } });
  if (!user || user.role !== "admin") return { error: true };
  if (!checkAdminPassword(String(formData.get("password") ?? ""))) return { error: true };
  const store = await cookies();
  store.set(USER_COOKIE, user.id, { path: "/", maxAge: YEAR, sameSite: "lax" });
  store.set(ADMIN_COOKIE, adminToken(user.id), { path: "/", maxAge: YEAR, sameSite: "lax", httpOnly: true, secure: process.env.NODE_ENV === "production" });
  store.set(LOCALE_COOKIE, user.locale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  redirect("/admin");
}

export async function logout() {
  const store = await cookies();
  store.delete(USER_COOKIE);
  store.delete(ADMIN_COOKIE);
  redirect("/login");
}

export async function setLocale(locale: Locale) {
  if (!LOCALES.includes(locale)) return;
  (await cookies()).set(LOCALE_COOKIE, locale, { path: "/", maxAge: YEAR, sameSite: "lax" });
  const user = await getCurrentUser();
  if (user) await db.user.update({ where: { id: user.id }, data: { locale } });
  revalidatePath("/", "layout");
}
