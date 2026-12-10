"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Html as DreiHtml } from "@react-three/drei";
import * as THREE from "three";
import { BOUND_X, BOUND_Z, frameFront, frameSlots, NEAR_DIST, NPC, ROOM_D, ROOM_W, WALL_H, type Other, type World } from "@/lib/atelier/world";

export type SceneArtwork = { id: string; image: string | null; tag: string; title: string };

type Props = {
  world: World;
  artworks: SceneArtwork[];
  me: { color: string; item: string; nickname: string; bubble: string | null; emoji: string | null };
  others: Other[];
  npc: { name: string; tip: string };
  protectedLabel: string;
  onNear: (index: number | null) => void;
  onOpen: (index: number) => void;
  onPickOther: (id: string) => void;
};

const SPEED = 3.2;

/**
 * drei Html 을 한 박자 늦게 붙인다.
 * 3D 화면이 처음 그려지는 순간에 붙이면 가장 먼저 만든 라벨이 비어 보이는 문제가 있어서다.
 */
function Html(props: React.ComponentProps<typeof DreiHtml>) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return ready ? <DreiHtml {...props} /> : null;
}
const SKIN = "#F5E6D3";

/** 3D 전시실 전체. 바깥 HUD(조이스틱·미니맵 등)는 RoomClient 가 그린다 */
export default function Scene(props: Props) {
  return (
    <Canvas
      dpr={[1, 2]}
      camera={{ fov: 50, near: 0.1, far: 80, position: [0, 5, 12] }}
      gl={{ antialias: true, preserveDrawingBuffer: false }}
      onCreated={({ gl }) => gl.setClearColor("#EFECE6")}
    >
      <hemisphereLight args={["#FFFFFF", "#C9B79C", 1.4]} />
      <directionalLight position={[4, 8, 6]} intensity={1.1} />
      <Room />
      {props.artworks.map((a, i) => (
        <Frame key={a.id} index={i} art={a} onOpen={props.onOpen} protectedLabel={props.protectedLabel} />
      ))}
      <Floor world={props.world} />
      <Player world={props.world} me={props.me} onNear={props.onNear} count={props.artworks.length} />
      {props.others.map((o) => (
        <RemoteAvatar key={o.id} world={props.world} other={o} onPick={props.onPickOther} />
      ))}
      <group position={[NPC.x, 0, NPC.z]} rotation={[0, Math.PI * 0.25, 0]}>
        <AvatarBody color="#232536" item="gat" />
        <Label y={2.35} text={props.npc.name} tone="navy" />
        <Html position={[0, 2.95, 0]} center distanceFactor={16} zIndexRange={[9, 0]} pointerEvents="none">
          <div className="w-[190px] rounded-2xl bg-white/95 px-3 py-2 text-center text-[12px] font-medium leading-snug text-atl-navy shadow-md">
            {props.npc.tip}
          </div>
        </Html>
      </group>
    </Canvas>
  );
}

/** 벽·천장 서까래·단청 띠. 한옥 지붕 아래 전시실 느낌을 단순한 도형으로 낸다 */
function Room() {
  const beams = useMemo(() => Array.from({ length: 7 }, (_, i) => -ROOM_W / 2 + 1.4 + i * ((ROOM_W - 2.8) / 6)), []);
  const wall = "#F7F4EE";
  return (
    <group>
      {/* 뒷벽·왼벽·오른벽 (앞쪽은 카메라 쪽이라 비워 둔다) */}
      <mesh position={[0, WALL_H / 2, -ROOM_D / 2]}>
        <planeGeometry args={[ROOM_W, WALL_H]} />
        <meshStandardMaterial color={wall} />
      </mesh>
      <mesh position={[-ROOM_W / 2, WALL_H / 2, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[ROOM_D, WALL_H]} />
        <meshStandardMaterial color={wall} />
      </mesh>
      <mesh position={[ROOM_W / 2, WALL_H / 2, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[ROOM_D, WALL_H]} />
        <meshStandardMaterial color={wall} />
      </mesh>
      {/* 걸레받이 */}
      <mesh position={[0, 0.12, -ROOM_D / 2 + 0.03]}>
        <boxGeometry args={[ROOM_W, 0.24, 0.06]} />
        <meshStandardMaterial color="#8B6B4A" />
      </mesh>
      {/* 단청 띠 (벽 위쪽) */}
      {[
        ["#FF6B4A", 0],
        ["#4ECDC4", 0.16],
        ["#232536", 0.32],
      ].map(([c, dy]) => (
        <group key={c as string}>
          <mesh position={[0, WALL_H - 0.1 - (dy as number), -ROOM_D / 2 + 0.02]}>
            <boxGeometry args={[ROOM_W, 0.14, 0.04]} />
            <meshStandardMaterial color={c as string} />
          </mesh>
          <mesh position={[-ROOM_W / 2 + 0.02, WALL_H - 0.1 - (dy as number), 0]}>
            <boxGeometry args={[0.04, 0.14, ROOM_D]} />
            <meshStandardMaterial color={c as string} />
          </mesh>
          <mesh position={[ROOM_W / 2 - 0.02, WALL_H - 0.1 - (dy as number), 0]}>
            <boxGeometry args={[0.04, 0.14, ROOM_D]} />
            <meshStandardMaterial color={c as string} />
          </mesh>
        </group>
      ))}
      {/* 서까래 끝 (벽 위로 튀어나온 짧은 나무). 방 가운데를 가로지르면 카메라를 가려서 짧게 둔다 */}
      {beams.map((x) => (
        <mesh key={x} position={[x, WALL_H + 0.1, -ROOM_D / 2 + 0.7]}>
          <boxGeometry args={[0.24, 0.24, 1.4]} />
          <meshStandardMaterial color="#7A5A3C" />
        </mesh>
      ))}
      <mesh position={[0, WALL_H + 0.3, -ROOM_D / 2 + 0.2]}>
        <boxGeometry args={[ROOM_W, 0.36, 0.4]} />
        <meshStandardMaterial color="#6B4C31" />
      </mesh>
    </group>
  );
}

/** 나무 마루 바닥. 무늬는 브라우저에서 직접 그린다 (외부 이미지 없음). 바닥을 누르면 그쪽으로 걸어간다 */
function Floor({ world }: { world: World }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const g = c.getContext("2d")!;
    g.fillStyle = "#D9BF98";
    g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "#D2B68C" : "#DDC4A0";
      g.fillRect(0, i * 32, 256, 30);
      g.fillStyle = "#B8976B";
      g.fillRect(0, i * 32 + 30, 256, 2);
      g.fillRect(((i * 97) % 256) | 0, i * 32, 2, 30);
    }
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(4, 7);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    world.target = {
      x: THREE.MathUtils.clamp(e.point.x, -BOUND_X, BOUND_X),
      z: THREE.MathUtils.clamp(e.point.z, -BOUND_Z, BOUND_Z),
    };
  };
  return (
    // 카메라가 방 앞쪽 바깥에 있어서, 바닥은 앞쪽으로 넉넉히 더 깐다 (걷는 범위는 그대로)
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 6]} onClick={onClick}>
      <planeGeometry args={[ROOM_W, ROOM_D + 12]} />
      <meshStandardMaterial map={tex} />
    </mesh>
  );
}

/** 작품 이미지를 텍스처로 불러온다 (public/artworks/ 의 로컬 파일만) */
function useArtTexture(src: string | null) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!src) return;
    let alive = true;
    new THREE.TextureLoader().load(src, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      if (alive) setTex(t);
    });
    return () => {
      alive = false;
    };
  }, [src]);
  return tex;
}

function Frame({ index, art, onOpen, protectedLabel }: { index: number; art: SceneArtwork; onOpen: (i: number) => void; protectedLabel: string }) {
  const slot = frameSlots(index + 1)[index];
  const tex = useArtTexture(art.image);
  const img = tex?.image as { width: number; height: number } | undefined;
  const aspect = img ? img.width / img.height : 0.86;
  const h = 2.8;
  const w = Math.min(3.4, h * aspect);
  const [hover, setHover] = useState(false);
  const click = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onOpen(index);
  };
  return (
    <group position={[slot.x, slot.y, slot.z]} rotation={[0, slot.rotY, 0]}>
      {/* 나무 액자 테두리 */}
      <mesh position={[0, 0, 0.02]} onClick={click} onPointerOver={() => setHover(true)} onPointerOut={() => setHover(false)}>
        <boxGeometry args={[w + 0.3, h + 0.3, 0.08]} />
        <meshStandardMaterial color={hover ? "#FF6B4A" : "#6E472B"} />
      </mesh>
      <mesh position={[0, 0, 0.065]} onClick={click}>
        <planeGeometry args={[w, h]} />
        {art.image ? (
          tex ? <meshBasicMaterial map={tex} toneMapped={false} /> : <meshStandardMaterial color="#E4DDCF" />
        ) : (
          <meshStandardMaterial color="#232536" />
        )}
      </mesh>
      {/* 저작권 보호 작품: 그림 대신 안내판 */}
      {!art.image && (
        <Html position={[0, 0, 0.08]} transform distanceFactor={4} zIndexRange={[9, 0]} pointerEvents="none">
          <div className="w-[220px] text-center text-white">
            <p className="text-[22px]">🏛️</p>
            <p className="mt-1 font-serif text-[17px] font-bold">{protectedLabel}</p>
            <p className="mt-1 text-[12px] opacity-80">{art.title}</p>
          </div>
        </Html>
      )}
      {/* 호기심 해시태그 배지 */}
      <Html position={[0, h / 2 + 0.5, 0.1]} center distanceFactor={16} zIndexRange={[9, 0]}>
        <button
          type="button"
          onClick={() => onOpen(index)}
          className="whitespace-nowrap rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-[12px] font-black text-amber-900 shadow-sm"
        >
          {art.tag}
        </button>
      </Html>
      {/* 액자 위 조명 */}
      <pointLight position={[0, h / 2 + 0.6, 1.2]} intensity={2.2} distance={4.5} color="#FFF4E0" />
    </group>
  );
}

/** 3등신 아바타: 캡슐 몸 + 동그란 머리 + 머리 장식 */
function AvatarBody({ color, item }: { color: string; item: string }) {
  return (
    <group>
      <mesh position={[0, 0.62, 0]}>
        <capsuleGeometry args={[0.34, 0.42, 6, 16]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 1.42, 0]}>
        <sphereGeometry args={[0.4, 24, 18]} />
        <meshStandardMaterial color={SKIN} />
      </mesh>
      <mesh position={[-0.13, 1.45, 0.36]}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshBasicMaterial color="#232536" />
      </mesh>
      <mesh position={[0.13, 1.45, 0.36]}>
        <sphereGeometry args={[0.045, 10, 8]} />
        <meshBasicMaterial color="#232536" />
      </mesh>
      <mesh position={[0, 1.33, 0.38]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.07, 0.015, 6, 12, Math.PI]} />
        <meshBasicMaterial color="#232536" />
      </mesh>
      <Hat item={item} />
      {/* 그림자 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[0.42, 20]} />
        <meshBasicMaterial color="#232536" transparent opacity={0.13} />
      </mesh>
    </group>
  );
}

function Hat({ item }: { item: string }) {
  if (item === "gat")
    return (
      <group position={[0, 1.76, 0]}>
        <mesh>
          <cylinderGeometry args={[0.62, 0.62, 0.025, 28]} />
          <meshStandardMaterial color="#232536" transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <cylinderGeometry args={[0.2, 0.24, 0.32, 20]} />
          <meshStandardMaterial color="#232536" />
        </mesh>
      </group>
    );
  if (item === "jokduri")
    return (
      <group position={[0, 1.82, 0]}>
        <mesh>
          <cylinderGeometry args={[0.13, 0.24, 0.24, 6]} />
          <meshStandardMaterial color="#232536" />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <sphereGeometry args={[0.06, 10, 8]} />
          <meshStandardMaterial color="#E8B04B" />
        </mesh>
      </group>
    );
  if (item === "hwagwan")
    return (
      <group position={[0, 1.8, 0]}>
        <mesh>
          <coneGeometry args={[0.3, 0.3, 8, 1, true]} />
          <meshStandardMaterial color="#E8B04B" side={THREE.DoubleSide} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh key={i} position={[Math.cos((i / 5) * Math.PI * 2) * 0.24, -0.06, Math.sin((i / 5) * Math.PI * 2) * 0.24]}>
            <sphereGeometry args={[0.05, 8, 6]} />
            <meshStandardMaterial color={i % 2 ? "#4ECDC4" : "#FF6B4A"} />
          </mesh>
        ))}
      </group>
    );
  // 베레모
  return (
    <mesh position={[-0.05, 1.76, 0]} scale={[1, 0.38, 1]}>
      <sphereGeometry args={[0.38, 20, 14]} />
      <meshStandardMaterial color="#FF6B4A" />
    </mesh>
  );
}

function Label({ y, text, tone }: { y: number; text: string; tone: "coral" | "navy" | "white" }) {
  const cls = tone === "coral" ? "bg-atl-coral text-white" : tone === "navy" ? "bg-atl-navy text-white" : "bg-white/90 text-atl-navy";
  return (
    <Html position={[0, y, 0]} center distanceFactor={16} zIndexRange={[9, 0]} pointerEvents="none">
      <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold shadow ${cls}`}>{text}</span>
    </Html>
  );
}

function Speech({ bubble, emoji }: { bubble: string | null; emoji: string | null }) {
  return (
    <>
      {bubble && (
        <Html position={[0, 3.05, 0]} center distanceFactor={16} zIndexRange={[9, 0]} pointerEvents="none">
          <div className="relative max-w-[180px] rounded-2xl bg-white px-3 py-1.5 text-center text-[12px] font-medium leading-snug text-atl-navy shadow-md">
            {bubble}
            <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-white" />
          </div>
        </Html>
      )}
      {emoji && (
        <Html position={[0.85, 1.45, 0]} center distanceFactor={16} zIndexRange={[9, 0]} pointerEvents="none">
          <span className="block animate-bounce text-[26px]">{emoji}</span>
        </Html>
      )}
    </>
  );
}

/** 내 아바타: 입력(키보드·조이스틱·바닥 클릭)에 따라 움직이고, 카메라가 뒤에서 따라온다 */
function Player({ world, me, onNear, count }: { world: World; me: Props["me"]; onNear: Props["onNear"]; count: number }) {
  const ref = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const near = useRef<number | null>(null);
  const slots = useMemo(() => frameSlots(count), [count]);
  const look = useMemo(() => new THREE.Vector3(), []);
  const want = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.1);
    const k = world.keys;
    let ix = world.input.x + (k.has("ArrowRight") || k.has("d") ? 1 : 0) - (k.has("ArrowLeft") || k.has("a") ? 1 : 0);
    let iz = world.input.z + (k.has("ArrowDown") || k.has("s") ? 1 : 0) - (k.has("ArrowUp") || k.has("w") ? 1 : 0);
    if (ix || iz) world.target = null;
    else if (world.target) {
      ix = world.target.x - world.me.x;
      iz = world.target.z - world.me.z;
      if (Math.hypot(ix, iz) < 0.15) {
        world.target = null;
        ix = iz = 0;
      }
    }
    const len = Math.hypot(ix, iz);
    world.me.moving = len > 0.01;
    if (world.me.moving) {
      const s = Math.min(1, len);
      world.me.x = THREE.MathUtils.clamp(world.me.x + (ix / len) * s * SPEED * d, -BOUND_X, BOUND_X);
      world.me.z = THREE.MathUtils.clamp(world.me.z + (iz / len) * s * SPEED * d, -BOUND_Z, BOUND_Z);
      const want = Math.atan2(ix, iz);
      let diff = want - world.me.ry;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      world.me.ry += diff * Math.min(1, d * 12);
    }
    if (ref.current) {
      ref.current.position.set(world.me.x, 0, world.me.z);
      ref.current.rotation.y = world.me.ry;
    }
    if (body.current) body.current.position.y = world.me.moving ? Math.abs(Math.sin(state.clock.elapsedTime * 10)) * 0.08 : 0;

    // 고정 각도 3인칭 카메라 (뒤쪽 위에서 따라온다). 세로 화면(폰)은 좌우가 좁아서 더 멀리서 비춘다
    const portrait = state.size.width < state.size.height;
    const cam = camera as THREE.PerspectiveCamera;
    const fov = portrait ? 64 : 50;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const back = portrait ? 9 : 7.5;
    // 서까래(높이 4.7)보다 낮게 두어야 천장이 시야를 가리지 않는다
    const up = portrait ? 4.1 : 3.8;
    want.set(world.me.x * 0.8, up, Math.min(world.me.z + back, ROOM_D / 2 + back - 1));
    camera.position.lerp(want, Math.min(1, d * 4));
    look.set(world.me.x * 0.85, 1.7, world.me.z - 3);
    camera.lookAt(look);

    // 가장 가까운 액자 찾기 → '돋보기로 보기' 버튼
    let best: number | null = null;
    let bestD = NEAR_DIST;
    slots.forEach((s, i) => {
      const f = frameFront(s);
      const dist = Math.hypot(f.x - world.me.x, f.z - world.me.z);
      if (dist < bestD) {
        bestD = dist;
        best = i;
      }
    });
    if (best !== near.current) {
      near.current = best;
      onNear(best);
    }
  });

  return (
    <group ref={ref}>
      <group ref={body}>
        <AvatarBody color={me.color} item={me.item} />
      </group>
      <Label y={2.3} text={me.nickname} tone="coral" />
      <Speech bubble={me.bubble} emoji={me.emoji} />
    </group>
  );
}

/** 다른 이용자의 아바타: 1.5초마다 받는 위치로 부드럽게 따라간다 */
function RemoteAvatar({ world, other, onPick }: { world: World; other: Other; onPick: (id: string) => void }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    const o = world.others.get(other.id);
    if (!o || !ref.current) return;
    const a = Math.min(1, dt * 4);
    o.cur.x += (o.to.x - o.cur.x) * a;
    o.cur.z += (o.to.z - o.cur.z) * a;
    let diff = o.to.ry - o.cur.ry;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    o.cur.ry += diff * a;
    ref.current.position.set(o.cur.x, 0, o.cur.z);
    ref.current.rotation.y = o.cur.ry;
  });
  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation();
        onPick(other.id);
      }}
    >
      <AvatarBody color={other.color} item={other.item} />
      <Label y={2.3} text={other.nickname} tone="white" />
      <Speech bubble={other.bubble} emoji={other.emoji} />
    </group>
  );
}
