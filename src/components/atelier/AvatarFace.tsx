/** 2D 아바타 미리보기 (로비 입장권·꾸미기용). 3D 아바타와 같은 색·장식을 쓴다 */
export default function AvatarFace({ color, item, size = 64 }: { color: string; item: string; size?: number }) {
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} aria-hidden>
      <ellipse cx="32" cy="58" rx="16" ry="4" fill="#232536" opacity="0.12" />
      <rect x="18" y="34" width="28" height="24" rx="12" fill={color} />
      <circle cx="32" cy="26" r="14" fill="#F5E6D3" />
      <circle cx="27" cy="27" r="1.8" fill="#232536" />
      <circle cx="37" cy="27" r="1.8" fill="#232536" />
      <path d="M28.5 32 Q32 34.5 35.5 32" stroke="#232536" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      {item === "beret" && <ellipse cx="30" cy="14" rx="14" ry="5.5" fill="#FF6B4A" />}
      {item === "gat" && (
        <g fill="#232536">
          <ellipse cx="32" cy="14" rx="20" ry="3" opacity="0.9" />
          <rect x="25" y="4" width="14" height="10" rx="3" />
        </g>
      )}
      {item === "jokduri" && (
        <g>
          <path d="M23 15 L41 15 L37 6 L27 6 Z" fill="#232536" />
          <circle cx="32" cy="5" r="2" fill="#E8B04B" />
          <circle cx="26" cy="12" r="1.3" fill="#E85D75" />
          <circle cx="38" cy="12" r="1.3" fill="#4ECDC4" />
        </g>
      )}
      {item === "hwagwan" && (
        <g>
          <path d="M20 15 L24 6 L28 12 L32 4 L36 12 L40 6 L44 15 Z" fill="#E8B04B" />
          <circle cx="32" cy="9" r="1.8" fill="#FF6B4A" />
          <circle cx="24" cy="10" r="1.3" fill="#4ECDC4" />
          <circle cx="40" cy="10" r="1.3" fill="#4ECDC4" />
        </g>
      )}
    </svg>
  );
}
