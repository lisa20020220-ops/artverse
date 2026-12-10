/**
 * 아바타 꾸미기: 색과 머리 장식. 일부 장식은 탐험 보상으로 열린다 (기획서 Ⅴ-3 단계적 참여를 게임처럼)
 */
export const AVATAR_COLORS = ["#FF6B4A", "#4ECDC4", "#232536", "#F2B84B", "#8E7CC3", "#5B7F4B"] as const;

export const ITEMS = ["beret", "gat", "jokduri", "hwagwan"] as const;
export type Item = (typeof ITEMS)[number];

/** 장식이 열리는 조건 */
export const UNLOCK = {
  beret: { kind: "free" },
  gat: { kind: "quiz", need: 1 }, // 퀴즈 1개 정답
  jokduri: { kind: "eggs", need: 6 }, // 비밀 6개 발견
  hwagwan: { kind: "eggs", need: 12 }, // 비밀 12개 모두 발견
} as const;

export function unlockedItems(p: { correctQuizzes: number; discoveries: number }): Item[] {
  return ITEMS.filter((it) => {
    const u = UNLOCK[it];
    if (u.kind === "free") return true;
    if (u.kind === "quiz") return p.correctQuizzes >= u.need;
    return p.discoveries >= u.need;
  });
}

/** 도감 레벨: 비밀 4개마다 한 단계 */
export const levelOf = (discoveries: number) => 1 + Math.floor(discoveries / 4);

export const REACTIONS = ["funny", "new", "genius"] as const;
export type ReactionKind = (typeof REACTIONS)[number];
export const REACTION_EMOJI: Record<ReactionKind, string> = { funny: "😂", new: "😲", genius: "🎨" };

export const EMOJIS = ["👏", "😂", "❤️", "🔍"] as const;
