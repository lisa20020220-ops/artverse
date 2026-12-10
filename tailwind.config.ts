import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FAF7F0", // 아이보리 배경
        hanji: "#F1EBDD", // 한지색 면
        ink: { DEFAULT: "#1F1E1C", soft: "#4A4744", mute: "#8A857E" }, // 먹색
        line: "#E4DDCF",
        dan: { DEFAULT: "#C8553D", soft: "#F6E3DC", deep: "#A3402C" }, // 단청 주홍
        // 정보 출처 배지 색
        // 비하인드 아틀리에(메타버스 전시관) 전용 색
        atl: { beige: "#EFECE6", cream: "#F7F4EE", coral: "#FF6B4A", mint: "#4ECDC4", navy: "#232536" },
        src: { official: "#2F5D8A", curated: "#C8553D", user: "#5B7F4B" },
      },
      fontFamily: {
        sans: ["Pretendard", "system-ui", "sans-serif"],
        serif: ['"Noto Serif KR"', "serif"],
      },
      maxWidth: { phone: "430px" },
    },
  },
  plugins: [],
} satisfies Config;
