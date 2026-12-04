// DB에는 문자열로 저장되는 값들의 허용 목록
export const LOCALES = ["ko", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const COPYRIGHT_STATUSES = ["expired", "kogl", "protected", "checking"] as const;
export type CopyrightStatus = (typeof COPYRIGHT_STATUSES)[number];

/** 저작권이 있거나 확인 중인 작품은 이미지를 보여 주지 않는다 */
export function canShowImage(status: string) {
  return status === "expired" || status === "kogl";
}

export const INFO_SOURCES = ["official", "curated", "user"] as const;
export type InfoSource = (typeof INFO_SOURCES)[number];

export const STORY_KINDS = ["behind", "artist", "making", "era"] as const;
export type StoryKind = (typeof STORY_KINDS)[number];

export const COMMENT_KINDS = ["impression", "info", "visit"] as const; // 감상 | 정보(출처 필수) | 방문 후기
export type CommentKind = (typeof COMMENT_KINDS)[number];

export const SUBMISSION_STATUSES = ["pending", "approved", "revision", "rejected"] as const;
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export const REPORT_TARGETS = ["artwork", "comment", "user", "meetup"] as const;
export type ReportTarget = (typeof REPORT_TARGETS)[number];

/** 시드가 넣는 이미지 출처 문구. 화면에서는 언어에 맞게 바꿔 보여 준다 */
export const PLACEHOLDER_IMAGE_SOURCE = "ARTVERSE 자리 표시 이미지 (교체 예정)";
export const HIDDEN_IMAGE_SOURCE = "이미지 미게시 (저작권 보호 작품)";

export const ERAS = ["조선 전기", "조선 후기", "근현대"] as const;

/** 시대 이름(DB 값) → 메시지 키 */
export const ERA_KEYS: Record<string, string> = {
  "조선 전기": "earlyJoseon",
  "조선 후기": "lateJoseon",
  근현대: "modern",
};
