/**
 * 시드 데이터 넣기: 기존 데이터를 모두 지우고 처음 상태로 되돌린다 (시연 전 초기화용).
 * npm run seed (prisma/seed.ts), 배포 시 첫 데이터 (prisma/seed-if-empty.ts),
 * 운영진 화면의 '시연 데이터 초기화' 버튼 (src/actions/admin.ts) 이 모두 이 함수를 쓴다.
 * 내용은 모두 샘플이며 prisma/seed-data.ts 에서 고칠 수 있다.
 */
import type { PrismaClient } from "@prisma/client";
import { artworks, institutions, likes, saved, tags, themes, users, type UserKey } from "./seed-data";
import { easterEggs, quizzes } from "./seed-atelier";
import { refreshCuratorBadge } from "../src/lib/curator";
import { canShowImage, HIDDEN_IMAGE_SOURCE, PLACEHOLDER_IMAGE_SOURCE } from "../src/lib/constants";

let db: PrismaClient;

// 시드의 날짜·시간은 모두 한국 시간(KST) 기준으로 적는다
const d = (s: string) => new Date(s.includes("T") ? `${s}+09:00` : `${s}T00:00:00+09:00`);

async function reset() {
  // 자식 테이블부터 순서대로 비운다 (한 번에 묶어 보내 온라인 DB에서도 빠르게)
  await db.$transaction([
    db.presence.deleteMany(),
    db.avatar.deleteMany(),
    db.quizAttempt.deleteMany(),
    db.quiz.deleteMany(),
    db.discovery.deleteMany(),
    db.storyReaction.deleteMany(),
    db.easterEgg.deleteMany(),
    db.docentQuestion.deleteMany(),
    db.artworkView.deleteMany(),
    db.themeArtwork.deleteMany(),
    db.theme.deleteMany(),
    db.report.deleteMany(),
    db.artworkSubmission.deleteMany(),
    db.meetupParticipant.deleteMany(),
    db.meetup.deleteMany(),
    db.message.deleteMany(),
    db.block.deleteMany(),
    db.friendship.deleteMany(),
    db.savedArtwork.deleteMany(),
    db.like.deleteMany(),
    db.comment.deleteMany(),
    db.storyCard.deleteMany(),
    db.story.deleteMany(),
    db.exhibitionArtwork.deleteMany(),
    db.exhibition.deleteMany(),
    db.artworkTag.deleteMany(),
    db.tag.deleteMany(),
    db.artwork.deleteMany(),
    db.institution.deleteMany(),
    db.user.deleteMany(),
  ]);
}

export async function seedDatabase(client: PrismaClient) {
  db = client;
  await reset();

  // ── 이용자 ──
  const U = {} as Record<UserKey, string>;
  for (const u of users) {
    const created = await db.user.create({
      data: {
        id: `user_${u.key}`, // 고정 id: 시연 중 링크가 바뀌지 않도록
        nickname: u.nickname,
        avatar: `/avatars/${u.key}.svg`,
        locale: u.locale,
        bio: u.bio,
        badge: u.badge,
        role: u.role,
      },
    });
    U[u.key] = created.id;
  }

  // ── 기관 ──
  const I: Record<string, string> = {};
  for (const inst of institutions) {
    const { key, ...data } = inst;
    const created = await db.institution.create({ data: { id: `inst_${key}`, ...data, isSample: true } });
    I[key] = created.id;
  }

  // ── 태그 ──
  const T: Record<string, string> = {};
  for (const [ko, en] of tags) {
    const created = await db.tag.create({ data: { nameKo: ko, nameEn: en } });
    T[ko] = created.id;
  }

  // ── 작품 + 스토리 ──
  const A: Record<string, string> = {};
  for (const a of artworks) {
    const showImage = canShowImage(a.copyrightStatus);
    const created = await db.artwork.create({
      data: {
        id: `art_${a.key}`,
        titleKo: a.titleKo,
        titleEn: a.titleEn,
        artist: a.artist,
        artistEn: a.artistEn,
        year: a.year,
        yearEn: a.yearEn,
        medium: a.medium,
        mediumEn: a.mediumEn,
        era: a.era,
        // 저작권이 있거나 확인 중이면 이미지 경로 자체를 두지 않는다
        imageUrl: showImage ? `/artworks/${a.image?.file ?? `${a.key}.svg`}` : null,
        imageSource: showImage ? (a.image?.source ?? PLACEHOLDER_IMAGE_SOURCE) : HIDDEN_IMAGE_SOURCE,
        copyrightStatus: a.copyrightStatus,
        infoSource: "curated",
        origin: "staff",
        isSample: true,
        institutionId: I[a.institution],
        tags: { create: a.tags.map((t) => ({ tagId: T[t] })) },
      },
    });
    A[a.key] = created.id;

    for (const [locale, cards] of [["ko", a.storyKo], ["en", a.storyEn]] as const) {
      if (!cards) continue;
      await db.story.create({
        data: {
          artworkId: created.id,
          locale,
          authorId: U.admin,
          reviewStatus: "approved",
          cards: {
            create: cards.map((c, i) => ({ order: i, kind: c.kind, title: c.title, body: c.body, source: c.source ?? "curated" })),
          },
        },
      });
    }
  }

  // ── 전시 (모두 샘플 일정) ──
  const exhibitions = [
    { inst: "nmk", titleKo: "[샘플] 조선의 일상, 풍속화로 보다", titleEn: "[Sample] Everyday Joseon in Genre Paintings", start: "2026-10-15", end: "2027-02-28", arts: ["ssireum", "seodang"] },
    { inst: "kansong", titleKo: "[샘플] 간송 겨울 소장품전", titleEn: "[Sample] Kansong Winter Collection", start: "2026-11-20", end: "2027-01-31", arts: ["wolha", "miindo"] },
    { inst: "gwangju", titleKo: "[샘플] 남도의 붓, 소치 허련", titleEn: "[Sample] Brush of the South: Heo Ryeon", start: "2026-11-01", end: "2027-03-01", arts: ["heoryeon"] },
    { inst: "nmk", titleKo: "[샘플] 세한, 겨울을 견디는 마음", titleEn: "[Sample] Sehan: Enduring Winter", start: "2026-06-01", end: "2026-09-30", arts: ["sehan"] },
  ];
  for (const e of exhibitions) {
    await db.exhibition.create({
      data: {
        institutionId: I[e.inst],
        titleKo: e.titleKo,
        titleEn: e.titleEn,
        startDate: d(e.start),
        endDate: d(e.end),
        isSample: true,
        artworks: { create: e.arts.map((k) => ({ artworkId: A[k] })) },
      },
    });
  }

  // ── 좋아요 / 보고 싶은 작품 ──
  for (const [u, keys] of Object.entries(likes) as [UserKey, string[]][]) {
    for (const k of keys) await db.like.create({ data: { userId: U[u], artworkId: A[k] } });
  }
  for (const [u, keys] of Object.entries(saved) as [UserKey, string[]][]) {
    for (const k of keys) await db.savedArtwork.create({ data: { userId: U[u], artworkId: A[k] } });
  }

  // ── 댓글 ──
  const comments: { art: string; user: UserKey; body: string; locale: string; kind: string; source?: string; at: string }[] = [
    { art: "wolha", user: "moon", body: "달빛 아래 두 사람 표정이 묘하게 설레요. 등불 방향까지 계산한 것 같아요.", locale: "ko", kind: "impression", at: "2026-11-20T21:10:00" },
    { art: "wolha", user: "brush", body: "그림 왼쪽 글귀는 '두 사람 마음은 두 사람만 안다'는 뜻이래요.", locale: "ko", kind: "info", source: "[샘플] 간송미술관 전시 해설", at: "2026-11-21T10:02:00" },
    { art: "wolha", user: "emma", body: "I love how the lantern light leads your eyes to the couple.", locale: "en", kind: "impression", at: "2026-11-22T18:40:00" },
    { art: "ssireum", user: "danwon", body: "구경꾼 표정이 하나하나 다 달라서 볼 때마다 새로워요.", locale: "ko", kind: "impression", at: "2026-11-18T12:00:00" },
    { art: "ssireum", user: "newbie", body: "손이 바뀐 사람 찾느라 한참 봤어요 ㅋㅋ 결국 찾았습니다!", locale: "ko", kind: "impression", at: "2026-11-25T20:30:00" },
    { art: "ssireum", user: "emma", body: "The wrestlers look like they could move any second!", locale: "en", kind: "impression", at: "2026-11-26T09:15:00" },
    { art: "sehan", user: "brush", body: "세한도는 2020년에 국립중앙박물관에 기증되었다고 해요.", locale: "ko", kind: "info", source: "[샘플] 국립중앙박물관 보도자료", at: "2026-11-15T14:00:00" },
    { art: "inwang", user: "moon", body: "서촌 산책하다가 실제 인왕산을 보니까 그림이 더 와닿았어요.", locale: "ko", kind: "impression", at: "2026-11-10T16:20:00" },
    // 방문 후기 (이용자 여정 ⑤ 방문 → 다른 이용자의 ① 발견으로 이어지는 순환)
    { art: "heoryeon", user: "brush", body: "광주 가실 일 있으면 꼭 들러 보세요. 실제로 보니 먹의 번짐이 훨씬 부드러웠어요.", locale: "ko", kind: "visit", at: "2026-11-28T11:00:00" },
    { art: "wolha", user: "moon", body: "생각보다 그림이 작아서 놀랐어요! 가까이 다가가야 두 사람 표정이 보여요.", locale: "ko", kind: "visit", at: "2026-11-23T17:30:00" },
    { art: "ssireum", user: "danwon", body: "실물은 종이 색이 더 따뜻해요. 구경꾼 한 명 한 명 찾는 재미가 있어요.", locale: "ko", kind: "visit", at: "2026-11-17T15:00:00" },
    { art: "inwang", user: "emma", body: "I saw it after hiking Inwangsan. Seeing the real mountain first made the painting feel alive.", locale: "en", kind: "visit", at: "2026-11-27T16:00:00" },
    { art: "chaekgeori", user: "brush", body: "전주 한옥마을 갔다가 들렀어요. 책장 그림이 생각보다 커서 꼭 진짜 책장 같아요.", locale: "ko", kind: "visit", at: "2026-11-12T13:00:00" },
    { art: "parksookeun", user: "moon", body: "양구까지 다녀왔어요. 화면이 정말 돌처럼 오돌토돌해서 사진으로는 절대 모를 느낌이에요.", locale: "ko", kind: "visit", at: "2026-11-08T14:00:00" },
    { art: "seodang", user: "danwon", body: "우는 아이 보면 어릴 때 받아쓰기 시험 생각나요 😂", locale: "ko", kind: "impression", at: "2026-11-19T19:45:00" },
  ];
  for (const c of comments) {
    await db.comment.create({
      data: { artworkId: A[c.art], authorId: U[c.user], body: c.body, locale: c.locale, kind: c.kind, source: c.source, createdAt: d(c.at) },
    });
  }

  // ── 친구 ──
  const friendships: [UserKey, UserKey, string][] = [
    ["moon", "brush", "accepted"],
    ["danwon", "newbie", "accepted"],
    ["emma", "moon", "pending"],
    ["brush", "newbie", "pending"],
  ];
  for (const [a, b, status] of friendships) {
    await db.friendship.create({ data: { requesterId: U[a], addresseeId: U[b], status } });
  }

  // ── 메시지 ──
  const messages: [UserKey, UserKey, string, string][] = [
    ["danwon", "newbie", "씨름 모임 신청해 주셔서 고마워요! 박물관 정문에서 만나요.", "2026-11-29T20:00:00"],
    ["newbie", "danwon", "네! 손 바뀐 구경꾼 실물로 꼭 보고 싶어요 ㅎㅎ", "2026-11-29T20:05:00"],
    ["danwon", "newbie", "서당도 같은 전시에 나와 있으니까 같이 봐요.", "2026-11-29T20:07:00"],
    ["moon", "brush", "광주 허련 전시 후기 너무 좋았어요. 저도 가 보려고요.", "2026-11-28T12:00:00"],
    ["brush", "moon", "1월에 같이 보러 가기 모임 열었어요! 들어오세요 :)", "2026-11-28T12:30:00"],
  ];
  for (const [from, to, body, at] of messages) {
    await db.message.create({ data: { senderId: U[from], receiverId: U[to], body, createdAt: d(at) } });
  }

  // ── 함께 보러 가기 모임 ──
  const meetups = [
    { art: "ssireum", inst: "nmk", host: "danwon", date: "2026-12-13T14:00:00", capacity: 4, description: "풍속화 전시 같이 보고 근처에서 따뜻한 차 한잔해요. 미술 몰라도 환영!", members: ["danwon", "newbie"] },
    { art: "wolha", inst: "kansong", host: "moon", date: "2026-12-20T11:00:00", capacity: 3, description: "월하정인 실물 보러 가요. 관람 후 성북동 산책 예정입니다.", members: ["moon", "brush", "emma"] },
    { art: "heoryeon", inst: "gwangju", host: "brush", date: "2027-01-10T13:00:00", capacity: 5, description: "남도 화가 허련 전시 보러 광주 가요. KTX 시간은 단톡에서 맞춰요.", members: ["brush"] },
    // 지난 모임: 참여자에게 '방문 후기 쓰기'가 나온다
    { art: "inwang", inst: "nmk", host: "moon", date: "2026-11-22T14:00:00", capacity: 4, description: "인왕산 산책 후 인왕제색도 보러 가요. 그림 속 바위를 실제로 비교해 봐요.", members: ["moon", "newbie", "emma"] },
  ] as const;
  for (const m of meetups) {
    await db.meetup.create({
      data: {
        artworkId: A[m.art],
        institutionId: I[m.inst],
        hostId: U[m.host],
        date: d(m.date),
        capacity: m.capacity,
        description: m.description,
        participants: { create: m.members.map((u) => ({ userId: U[u] })) },
      },
    });
  }

  // ── 작품 등록 신청 ──
  await db.artworkSubmission.create({
    data: {
      submitterId: U.moon,
      titleKo: "파적도",
      titleEn: "Startled by a Cat",
      artist: "김득신",
      year: "18세기 후반",
      medium: "종이에 수묵 담채",
      era: "조선 후기",
      institutionName: "간송미술관",
      tags: "조선후기,풍속화,일상",
      story: "[샘플] 고양이가 병아리를 물고 달아나자 주인 부부가 허둥지둥 뒤쫓는 장면이에요. 담뱃대를 휘두르다 마루에서 떨어지는 주인의 모습이 꼭 시트콤 같아요.",
      infoSource: "[샘플] 간송미술관 도록",
      imageSource: "[샘플] 간송미술관 누리집 이미지 (사용 허락 확인 중)",
      copyrightStatus: "checking",
      status: "pending",
      createdAt: d("2026-11-27T10:00:00"),
    },
  });
  await db.artworkSubmission.create({
    data: {
      submitterId: U.emma,
      titleKo: "금강전도",
      titleEn: "Complete View of Mount Geumgang",
      artist: "겸재 정선",
      year: "1734년",
      medium: "종이에 수묵 담채",
      era: "조선 후기",
      institutionName: "리움미술관",
      tags: "조선후기,산수화,진경산수",
      story: "[Sample] Jeong Seon packed the whole of Mount Geumgang into one round composition, like seeing it from a bird's eye view.",
      infoSource: "[Sample] Leeum Museum website",
      imageSource: "[Sample] 공공누리 제1유형 이미지",
      copyrightStatus: "kogl",
      status: "pending",
      createdAt: d("2026-11-29T15:00:00"),
    },
  });
  await db.artworkSubmission.create({
    data: {
      submitterId: U.newbie,
      titleKo: "자화상",
      artist: "윤두서",
      year: "18세기 초",
      medium: "종이에 수묵 담채",
      era: "조선 후기",
      institutionName: "고산윤선도전시관",
      tags: "조선후기",
      story: "[샘플] 수염 한 올 한 올까지 그린 자화상이에요. 눈빛이 너무 강렬해서 처음 보면 깜짝 놀라요.",
      infoSource: "블로그",
      imageSource: "인터넷",
      copyrightStatus: "expired",
      status: "revision",
      adminNote: "정보 출처와 이미지 출처를 구체적으로 적어 주세요. (예: 기관 누리집 주소, 도록 이름)",
      createdAt: d("2026-11-24T09:00:00"),
    },
  });

  // ── 신고 ──
  await db.report.create({
    data: { reporterId: U.newbie, targetType: "artwork", targetId: A.sehan, reason: "스토리 속 연도가 다른 자료와 달라요. 확인 부탁드려요.", createdAt: d("2026-11-30T13:00:00") },
  });

  // ── 공동 테마 큐레이션 ──
  for (const [i, th] of themes.entries()) {
    await db.theme.create({
      data: {
        id: `theme_${th.key}`,
        titleKo: th.titleKo,
        titleEn: th.titleEn,
        descKo: th.descKo,
        descEn: th.descEn,
        order: i,
        artworks: { create: th.items.map((it, j) => ({ artworkId: A[it.art], order: j, noteKo: it.noteKo, noteEn: it.noteEn })) },
      },
    });
  }

  // ── 작품 조회 기록 (성과 지표용 샘플) ──
  // 좋아요·저장·댓글을 남긴 작품은 본 것으로 치고, 인기 작품은 몇 번 더 본 것으로 넣는다
  const viewRows: { userId: string; artworkId: string }[] = [];
  const seen = new Set<string>();
  const addView = (u: UserKey, k: string) => {
    if (seen.has(u + k)) return;
    seen.add(u + k);
    viewRows.push({ userId: U[u], artworkId: A[k] });
  };
  for (const [u, keys] of [...Object.entries(likes), ...Object.entries(saved)] as [UserKey, string[]][]) keys.forEach((k) => addView(u, k));
  comments.forEach((c) => addView(c.user, c.art));
  const extraViews: [UserKey, string, number][] = [
    ["newbie", "wolha", 3], ["emma", "wolha", 2], ["danwon", "ssireum", 3], ["moon", "wolha", 2],
    ["newbie", "ssireum", 2], ["emma", "ssireum", 1], ["newbie", "hwangso", 1], ["emma", "parksookeun", 1],
  ];
  for (const [u, k, n] of extraViews) for (let i = 0; i < n; i++) viewRows.push({ userId: U[u], artworkId: A[k] });
  await db.artworkView.createMany({ data: viewRows });

  // ── AI 도슨트 질문 (답하지 못한 질문은 운영진 리포트에 '스토리 보강 소재'로 나온다) ──
  await db.docentQuestion.createMany({
    data: [
      { artworkId: A.wolha, userId: U.newbie, question: "그림 속 글귀는 무슨 뜻이야?", answered: true, cardTitle: "[샘플] 두 사람 마음은 두 사람만 안다", createdAt: d("2026-11-30T21:00:00") },
      { artworkId: A.wolha, userId: U.emma, question: "그림 크기는 얼마나 돼?", answered: false, createdAt: d("2026-12-01T10:00:00") },
      { artworkId: A.ssireum, userId: U.newbie, question: "씨름하는 사람 중 누가 이겨?", answered: false, createdAt: d("2026-12-01T19:00:00") },
      { artworkId: A.sehan, userId: U.danwon, question: "그림 값은 얼마야?", answered: false, createdAt: d("2026-12-02T09:00:00") },
    ],
  });

  // ── 비하인드 아틀리에: 이스터에그·퀴즈·샘플 탐험 기록 ──
  const eggOrder: Record<string, number> = {};
  const eggIds: string[] = [];
  await db.easterEgg.createMany({
    data: easterEggs.map((e, i) => {
      const order = (eggOrder[e.art] = (eggOrder[e.art] ?? -1) + 1);
      const id = `egg_${e.art}_${order + 1}`;
      eggIds.push(id);
      return { id, artworkId: A[e.art], order, x: e.x, y: e.y, titleKo: e.titleKo, titleEn: e.titleEn, bodyKo: e.bodyKo, bodyEn: e.bodyEn, source: e.source ?? "curated", isSample: true };
    }),
  });
  await db.quiz.createMany({
    data: quizzes.map((q, i) => ({
      id: `quiz_${i + 1}`, order: i, artworkId: A[q.art], questionKo: q.questionKo, questionEn: q.questionEn,
      optionsKo: [...q.optionsKo], optionsEn: [...q.optionsEn], answer: q.answer, explainKo: q.explainKo, explainEn: q.explainEn, isSample: true,
    })),
  });
  // 샘플 이용자 몇 명은 이미 탐험을 해 둔 상태로 둔다 (공감 수·발견 수가 0이 아니게)
  await db.avatar.createMany({
    data: [
      { userId: U.danwon, color: "#232536", item: "gat" },
      { userId: U.newbie, color: "#FF6B4A", item: "beret" },
      { userId: U.emma, color: "#4ECDC4", item: "beret" },
    ],
  });
  await db.discovery.createMany({
    data: [
      ...eggIds.slice(0, 6).map((eggId) => ({ userId: U.danwon, eggId })),
      ...eggIds.slice(0, 2).map((eggId) => ({ userId: U.newbie, eggId })),
    ],
  });
  await db.storyReaction.createMany({
    data: [
      { userId: U.danwon, artworkId: A.ssireum, kind: "genius" },
      { userId: U.newbie, artworkId: A.ssireum, kind: "funny" },
      { userId: U.emma, artworkId: A.ssireum, kind: "new" },
      { userId: U.newbie, artworkId: A.wolha, kind: "new" },
    ],
  });
  await db.quizAttempt.create({ data: { userId: U.danwon, quizId: "quiz_1", choice: 1, correct: true } });

  // ── 시민 큐레이터 배지: 기여 점수가 기준을 넘은 이용자에게 자동으로 준다 ──
  for (const u of users) await refreshCuratorBadge(db, U[u.key]);

  return `시드 완료: 이용자 ${users.length}명, 기관 ${institutions.length}곳, 작품 ${artworks.length}점`;
}

