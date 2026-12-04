/** 시드 스크립트: npm run seed — 데이터를 모두 지우고 샘플 데이터로 처음 상태로 되돌린다 */
import { PrismaClient } from "@prisma/client";
import { seedDatabase } from "./seed-core";

const db = new PrismaClient();

seedDatabase(db)
  .then((msg) => console.log(msg))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
