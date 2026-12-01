type Ex = { startDate: Date; endDate: Date };

export type ExhibitionState = "now" | "upcoming" | "ended";

export function exhibitionState(e: Ex, now = new Date()): ExhibitionState {
  if (now < e.startDate) return "upcoming";
  // 종료일 당일까지 전시 중으로 본다
  // (endDate 는 종료일 0시(한국 시간)로 저장되므로 하루를 더한다)
  const endOfDay = new Date(e.endDate.getTime() + 24 * 3600 * 1000 - 1);
  if (now > endOfDay) return "ended";
  return "now";
}

/** 작품의 전시 목록 중 지금 전시 중인 것 → 예정 → 종료 순으로 대표 전시 하나를 고른다 */
export function pickExhibition<T extends Ex>(list: T[], now = new Date()) {
  const rank = { now: 0, upcoming: 1, ended: 2 } as const;
  return [...list]
    .map((e) => ({ e, state: exhibitionState(e, now) }))
    .sort((a, b) => rank[a.state] - rank[b.state] || b.e.startDate.getTime() - a.e.startDate.getTime())[0];
}
