"use client";

import { useRef, useState } from "react";
import type { World } from "@/lib/atelier/world";

const R = 44;

/** 화면 왼쪽 아래 가상 조이스틱 (폰에서 걷기). 손을 떼면 멈춘다 */
export default function Joystick({ world }: { world: World }) {
  const base = useRef<HTMLDivElement>(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const active = useRef<number | null>(null);

  const move = (cx: number, cy: number) => {
    const r = base.current!.getBoundingClientRect();
    let dx = cx - (r.left + r.width / 2);
    let dy = cy - (r.top + r.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > R) {
      dx = (dx / len) * R;
      dy = (dy / len) * R;
    }
    setKnob({ x: dx, y: dy });
    world.input.x = dx / R;
    world.input.z = dy / R;
  };
  const end = () => {
    active.current = null;
    setKnob({ x: 0, y: 0 });
    world.input.x = 0;
    world.input.z = 0;
  };

  return (
    <div
      ref={base}
      role="application"
      aria-label="joystick"
      className="relative h-[112px] w-[112px] touch-none select-none rounded-full bg-white/45 shadow-inner ring-1 ring-white/70 backdrop-blur-md"
      onPointerDown={(e) => {
        active.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => active.current === e.pointerId && move(e.clientX, e.clientY)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <span
        className="absolute left-1/2 top-1/2 h-12 w-12 rounded-full bg-atl-navy/85 shadow-lg"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
