import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

// 시연용 간단 로그인: 시드 계정 중 하나를 골라 쿠키에 id를 저장한다.
// 실제 서비스라면 이 부분을 소셜 로그인 등 정식 인증으로 교체한다.
export const USER_COOKIE = "artverse_user";
// 운영진은 비밀번호(환경 변수 ADMIN_PASSWORD)를 맞혀야 받는 확인 쿠키가 더 있어야 한다
export const ADMIN_COOKIE = "artverse_admin";

/** 운영진 비밀번호가 필요한지. 개발 모드(npm run dev)에서 비밀번호를 정하지 않았으면 필요 없음 */
export function adminPasswordRequired() {
  return !!process.env.ADMIN_PASSWORD || process.env.NODE_ENV === "production";
}

/** 비밀번호로 만든 확인 값. 비밀번호를 모르면 만들 수 없다 */
export function adminToken(userId: string) {
  return createHmac("sha256", process.env.ADMIN_PASSWORD ?? "").update(`admin:${userId}`).digest("hex");
}

function sameText(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export function checkAdminPassword(input: string) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!adminPasswordRequired()) return true;
  return !!pw && sameText(input, pw);
}

export async function getCurrentUser() {
  const store = await cookies();
  const id = store.get(USER_COOKIE)?.value;
  if (!id) return null;
  const user = await db.user.findUnique({ where: { id } });
  // 운영진 계정인데 확인 쿠키가 없거나 틀리면 로그인하지 않은 것으로 본다
  if (user?.role === "admin" && adminPasswordRequired() && !sameText(store.get(ADMIN_COOKIE)?.value ?? "", adminToken(user.id))) return null;
  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}
