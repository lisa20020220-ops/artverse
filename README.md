# ARTVERSE

> 그림 속 이야기를 알면, 직접 보고 싶어진다

한국 미술작품에 숨겨진 이야기를 큐레이터 해설처럼 쉽게 전하고, 이용자들이 그 이야기를 함께 나누며 실제 미술관 방문으로 이어지게 하는 미술작품 정보 공유 커뮤니티입니다.
정보서비스 기획 수업 과제의 **시연용 프로토타입**입니다.

## 실행 방법

[Node.js](https://nodejs.org) 20 이상이 필요합니다. 터미널에서 이 폴더로 이동한 뒤 차례대로 실행하세요.

```bash
npm install
```

```bash
npx prisma migrate dev
```

```bash
npm run seed
```

```bash
npm run dev
```

브라우저에서 http://localhost:3000 을 엽니다. 로그인 화면에서 시연용 계정 하나를 고르면 됩니다.

- 시연 전에 데이터를 처음 상태로 되돌리려면 `npm run seed`를 다시 실행하세요.
- `npx prisma migrate dev`를 처음 실행하면 시드도 자동으로 한 번 들어갑니다.

## 시연용 계정

| 계정 | 설명 |
|---|---|
| 아트버스 운영진 | 운영진. 로그인하면 검수 화면(`/admin`)으로 이동 |
| 달빛산책, 붓끝여행자 | '시민 큐레이터' 배지를 가진 이용자 |
| 단원팬, 초보관람객 | 일반 이용자 |
| Emma | 외국인 유학생 이용자 (영어 화면) |

## 샘플 데이터와 이미지에 대해

- 작품 세부 정보, 스토리, 전시 일정, 운영 시간, 주소는 **모두 샘플**입니다. 화면에 `[샘플]` 또는 '샘플' 표시가 붙어 있습니다. 내용은 `prisma/seed-data.ts`에서 고칠 수 있습니다.
- 작품 이미지는 `public/artworks/` 아래의 **자리 표시 이미지**입니다. 저작권 만료 작품이나 공공누리 이미지를 직접 받아 같은 파일 이름으로 바꿔 넣으면 됩니다. 확장자가 바뀌면 `prisma/seed.ts`의 `imageUrl`도 고친 뒤 `npm run seed`를 다시 실행하세요.
- 저작권이 있거나 확인 중인 작품은 이미지를 보여 주지 않고 소장 기관 안내를 보여 줍니다.

## 기술 스택

Next.js (App Router) · TypeScript · Tailwind CSS · Prisma + SQLite · next-intl (한국어/영어)

## 폴더 구조

```
prisma/          데이터 모델(schema.prisma), 시드 데이터
public/artworks/ 작품 자리 표시 이미지 (교체 예정)
messages/        화면 문구 (ko.json, en.json)
src/app/         화면
src/components/  공통 컴포넌트
src/lib/         DB, 로그인, 번역(모의), 추천 로직
src/actions/     서버 동작(좋아요, 댓글 등)
scripts/         자리 표시 이미지 생성 스크립트
```
