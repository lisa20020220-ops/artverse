/**
 * 로비 배경: 한옥 기와지붕 미술관과 분수대 광장 (직접 그린 단순한 그림, 외부 이미지 없음)
 */
export default function PlazaArt() {
  return (
    <svg viewBox="0 0 390 210" className="block w-full" aria-hidden>
      {/* 잔디 */}
      <ellipse cx="195" cy="226" rx="260" ry="70" fill="#C5D9AE" />
      {/* 미술관 건물 */}
      <rect x="85" y="92" width="220" height="80" rx="6" fill="#FFFFFF" />
      <rect x="175" y="122" width="40" height="50" rx="20" fill="#232536" opacity="0.85" />
      {[105, 135, 235, 265].map((x) => (
        <rect key={x} x={x} y="112" width="20" height="26" rx="4" fill="#DCEAF2" />
      ))}
      {/* 기와지붕 */}
      <path d="M60 96 Q195 70 330 96 L312 80 Q195 52 78 80 Z" fill="#3B3F55" />
      <path d="M78 80 Q195 52 312 80 L292 64 Q195 40 98 64 Z" fill="#4A4F69" />
      <path d="M60 96 Q50 90 52 82" stroke="#3B3F55" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M330 96 Q340 90 338 82" stroke="#3B3F55" strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* 단청 띠 */}
      <rect x="85" y="96" width="220" height="5" fill="#FF6B4A" />
      <rect x="85" y="101" width="220" height="3" fill="#4ECDC4" />
      <text x="195" y="90" textAnchor="middle" fontSize="9" fontWeight="800" fill="#F7F4EE" letterSpacing="2">BEHIND ATELIER</text>
      {/* 분수대 */}
      <ellipse cx="195" cy="192" rx="46" ry="10" fill="#9CC7D6" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M195 190 Q190 172 182 166 M195 190 Q200 172 208 166 M195 190 L195 162" stroke="#BFE3EE" strokeWidth="3" fill="none" strokeLinecap="round" />
      {/* 산책하는 아바타들 */}
      {[
        [48, 186, "#FF6B4A"],
        [322, 184, "#4ECDC4"],
        [282, 198, "#F2B84B"],
        [98, 200, "#8E7CC3"],
      ].map(([x, y, c]) => (
        <g key={String(x)} transform={`translate(${x} ${y})`}>
          <ellipse cx="0" cy="12" rx="8" ry="2.5" fill="#232536" opacity="0.15" />
          <rect x="-7" y="-2" width="14" height="14" rx="7" fill={c as string} />
          <circle cx="0" cy="-8" r="7.5" fill="#F5E6D3" />
        </g>
      ))}
    </svg>
  );
}
