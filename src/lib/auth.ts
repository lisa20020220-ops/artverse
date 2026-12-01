import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

// 시연용 간단 로그인: 시드 계정 중 하나를 골라 쿠키에 id를 저장한다.
// 실제 서비스라면 이 부분을 소셜 로그인 등 정식 인증으로 교체한다.
export const USER_COOKIE = "artverse_user";

export async function getCurrentUser() {
  const id = (await cookies()).get(USER_COOKIE)?.value;
  if (!id) return null;
  return db.user.findUnique({ where: { id } });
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
