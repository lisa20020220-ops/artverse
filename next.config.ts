import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // 작품 이미지는 public/artworks/ 의 로컬 파일만 쓴다. 외부 이미지 도메인은 허용하지 않는다.
  images: { unoptimized: true },
};

export default withNextIntl(nextConfig);
