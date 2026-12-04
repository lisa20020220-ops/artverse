/**
 * 배포할 때 실행 (npm run vercel-build): DB가 비어 있을 때만 샘플 데이터를 넣는다.
 * 이미 데이터가 있으면 그대로 둔다 → 이용자들이 남긴 좋아요·댓글이 배포 때마다 지워지지 않는다.
 */
import { PrismaClient } from "@prisma/client";
import { seedDatabase } from "./seed-core";

const db = new PrismaClient();

(async () => {
  if ((await db.user.count()) > 0) {
    console.log("데이터가 이미 있어 시드를 건너뜁니다.");
    return;
  }
  console.log(await seedDatabase(db));
})()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
