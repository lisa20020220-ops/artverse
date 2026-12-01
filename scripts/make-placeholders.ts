/**
 * 자리 표시(placeholder) 이미지 생성 스크립트
 *   실행: npx tsx scripts/make-placeholders.ts
 *
 * 인터넷 이미지를 쓰지 않기 위해, 작품명이 적힌 단색 카드를 SVG로 만든다.
 * 팀이 저작권 만료 / 공공누리 이미지를 직접 받으면 public/artworks/ 의 같은 이름 파일을 교체하면 된다.
 * (확장자가 바뀌면 prisma/seed.ts 의 imageUrl 도 함께 고친다)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { artworks, users } from "../prisma/seed-data";
import { canShowImage } from "../src/lib/constants";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const artDir = join(process.cwd(), "public", "artworks");
const avatarDir = join(process.cwd(), "public", "avatars");
mkdirSync(artDir, { recursive: true });
mkdirSync(avatarDir, { recursive: true });

for (const a of artworks) {
  // 저작권이 있거나 확인 중인 작품은 이미지 파일 자체를 만들지 않는다
  if (!canShowImage(a.copyrightStatus)) continue;
  const { bg, fg, w, h } = a.placeholder;
  const cx = w / 2;
  const titleSize = Math.round(Math.min(w, h) * 0.12);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="100%" height="100%" fill="${bg}"/>
  <rect x="${w * 0.05}" y="${h * 0.05}" width="${w * 0.9}" height="${h * 0.9}" fill="none" stroke="${fg}" stroke-opacity="0.35" stroke-width="2"/>
  <rect x="${w * 0.065}" y="${h * 0.065}" width="${w * 0.87}" height="${h * 0.87}" fill="none" stroke="${fg}" stroke-opacity="0.18" stroke-width="1"/>
  <g font-family="'Noto Serif KR','AppleMyungjo','Batang','Nanum Myeongjo',serif" fill="${fg}" text-anchor="middle">
    <text x="${cx}" y="${h * 0.47}" font-size="${titleSize}" font-weight="600" letter-spacing="${titleSize * 0.08}">${esc(a.titleKo)}</text>
    <text x="${cx}" y="${h * 0.47 + titleSize * 0.85}" font-size="${titleSize * 0.32}" opacity="0.8">${esc(a.artist)} · ${esc(a.year)}</text>
    <text x="${cx}" y="${h * 0.88}" font-size="${Math.max(14, titleSize * 0.2)}" opacity="0.6" font-family="sans-serif">자리 표시 이미지 · PLACEHOLDER</text>
  </g>
  <g transform="translate(${w * 0.82} ${h * 0.12})">
    <rect x="-${titleSize * 0.35}" y="0" width="${titleSize * 0.7}" height="${titleSize * 0.7}" fill="#C8553D" opacity="0.9"/>
    <text x="0" y="${titleSize * 0.46}" font-size="${titleSize * 0.22}" fill="#FAF7F0" text-anchor="middle" font-family="sans-serif">샘플</text>
  </g>
</svg>
`;
  writeFileSync(join(artDir, `${a.key}.svg`), svg);
}

for (const u of users) {
  const initial = u.nickname.slice(0, 1);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160">
  <circle cx="80" cy="80" r="80" fill="${u.color}"/>
  <text x="80" y="80" dy="0.36em" font-size="68" fill="#FAF7F0" text-anchor="middle" font-family="'Noto Serif KR',serif">${esc(initial)}</text>
</svg>
`;
  writeFileSync(join(avatarDir, `${u.key}.svg`), svg);
}
console.log("placeholder images written");
