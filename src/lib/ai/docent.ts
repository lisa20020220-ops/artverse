/**
 * AI 도슨트 (모의) — 기획서 Ⅴ-2 '대화형 AI 도슨트'
 *
 * 원칙: 검수된 스토리 카드 범위 안에서만, 근거 카드(출처)와 함께 답한다. 범위 밖이면 모른다고 답한다.
 *
 * 지금은 모의(mock) 구현이다. 질문의 단서 낱말이 스토리 카드에 몇 개 들어 있는지로 가장 가까운 카드를 찾고,
 * 그 카드의 앞부분을 답으로 돌려준다.
 * ── 교체 지점 ──────────────────────────────────────────────
 * 실제 서비스에서는 이 함수 안을 LLM 호출로 바꾼다. 이때도 아래 cards(검수된 스토리)만 근거로 넘기고
 * "카드에 없는 내용은 답하지 말 것, 근거 카드 번호를 함께 돌려줄 것"을 지시한다 (검색 증강 생성, RAG).
 * API 키는 코드에 넣지 말고 환경 변수(.env)로 받는다.
 * ─────────────────────────────────────────────────────────
 */
export type DocentCard = { title: string; body: string; kind: string; source: string };
export type DocentAnswer = { answered: true; text: string; card: DocentCard } | { answered: false };

const STOP = new Set([
  "그림", "작품", "이거", "이건", "뭐", "누구", "왜", "어떻게", "알려줘", "얼마나", "있어", "그", "이", "저", "좀", "해줘", "속", "중", "더",
  "the", "what", "who", "why", "how", "this", "that", "painting", "artwork", "does", "is", "are", "was", "about", "tell", "me",
]);
// 어디에나 흔한 두 글자 묶음은 단서로 치지 않는다
const COMMON = new Set(["하는", "있는", "사람", "에서", "으로", "하고", "했어", "이에", "어요"]);
// 질문 끝의 조사·어미를 떼어 낱말 줄기만 남긴다 (긴 것부터)
const ENDINGS = ["이에요", "인가요", "이었어", "이야", "예요", "에요", "이요", "는", "은", "이", "가", "을", "를", "의", "에", "도", "요", "야"];

function stem(word: string) {
  for (const e of ENDINGS) if (word.length > e.length && word.endsWith(e)) return word.slice(0, -e.length);
  return word;
}

/** 질문에서 단서 뽑기: 짧은 낱말은 그대로, 긴 낱말은 두 글자 묶음으로 */
function clues(question: string) {
  const out = new Set<string>();
  for (const raw of question.toLowerCase().split(/[\s.,!?·'"()\[\]~]+/)) {
    if (!raw || STOP.has(raw)) continue;
    if (/^[a-z]+$/.test(raw)) {
      if (raw.length >= 3) out.add(raw);
      continue;
    }
    const w = stem(raw);
    if (!w || STOP.has(w)) continue;
    if (w.length <= 2) out.add(w);
    else for (let i = 0; i < w.length - 1; i++) if (!COMMON.has(w.slice(i, i + 2))) out.add(w.slice(i, i + 2));
  }
  return out;
}

/** kind 를 주면(추천 질문 버튼) 그 종류의 카드로 바로 답한다 */
export function answerFromStories(question: string, cards: DocentCard[], kind?: string): DocentAnswer {
  let best: DocentCard | undefined;
  if (kind) best = cards.find((c) => c.kind === kind);
  if (!best) {
    const q = clues(question);
    let bestScore = 0;
    for (const c of cards) {
      const text = `${c.title} ${c.body}`.toLowerCase();
      let score = 0;
      for (const x of q) if (text.includes(x)) score++;
      if (score > bestScore) (bestScore = score), (best = c);
    }
    // 단서가 2개 이상 맞아야(단서가 1개뿐인 짧은 질문은 1개) 답한다. 아니면 검수된 이야기에는 없는 내용으로 본다
    if (q.size === 0 || bestScore < Math.min(2, q.size)) return { answered: false };
  }
  if (!best) return { answered: false };
  const sentences = best.body.match(/[^.!?。]+[.!?。]?/g) ?? [best.body];
  return { answered: true, text: sentences.slice(0, 2).join(" ").trim(), card: best };
}
