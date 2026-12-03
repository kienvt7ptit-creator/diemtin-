// CanFx — bộ hiệu ứng clip "giới thiệu căn" (học từ video mẫu Blanca City / Lê Hiếu).
// Mọi chuyển cảnh nhận hai cảnh a (đi) và b (đến) + độ dài (frame), đặt điểm giữa vào PHÁCH NHẠC.
import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/* ───────── Lưới phách ───────── */
export const beatGrid = (bpm: number, firstBeat: number, fps = 30) => {
  const p = 60 / bpm;
  return {
    period: p,
    /** giây của phách thứ n (n tính từ 0) */
    t: (n: number) => firstBeat + n * p,
    /** frame của phách thứ n */
    f: (n: number) => Math.round((firstBeat + n * p) * fps),
    /** làm tròn giây bất kỳ về phách gần nhất (every=2: chỉ phách chẵn) */
    snap: (sec: number, every = 1) => firstBeat + Math.round((sec - firstBeat) / (p * every)) * p * every,
  };
};

/* ───────── 1. Chữ hook bật theo từng từ (kinetic) ───────── */
export type Word = { text: string; at: number; x: number; y: number; size: number; color?: string; font?: string; tilt?: number; until?: number; weight?: number; italic?: boolean };
/** Từng từ bật lên đúng lúc nói (at = frame), chữ to có khối 3D, hiện 1–3 từ một lúc.
 *  subject: ảnh người đã tách nền (PNG) đặt ĐÈ lên chữ → chữ nằm SAU người. */
export const KineticWords: React.FC<{ words: Word[]; hold?: number; subject?: React.ReactNode; depth?: string }> = ({ words, hold = 14, subject, depth: dc = "20,60,110" }) => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill>
      {words.map((w, i) => {
        const next = words[i + 1]?.at ?? w.at + 30;
        const life = fr - w.at;
        const end = w.until ?? Math.max(next, w.at + hold);
        if (life < 0 || fr > end + 4) return null;
        const pop = interpolate(life, [0, 4, 7], [1.45, 0.94, 1], { ...cl, easing: Easing.out(Easing.back(2)) });
        const out = interpolate(fr, [end, end + 4], [1, 0], cl);
        const blur = interpolate(life, [0, 4], [10, 0], cl);
        const depth = Array.from({ length: 6 }, (_, k) => `${k + 1}px ${k + 1}px 0 rgba(${dc},${0.9 - k * 0.1})`).join(",");
        return (
          <div key={i} style={{ position: "absolute", left: w.x, top: w.y, transform: `translate(-50%,-50%) scale(${pop}) rotate(${w.tilt ?? 0}deg)`,
            opacity: out, filter: `blur(${blur}px)`, fontFamily: w.font ?? "Montserrat", fontWeight: w.weight ?? 900, fontStyle: w.italic ? "italic" : "normal", fontSize: w.size,
            color: w.color ?? "#EAF6FF", textShadow: `${depth}, 0 14px 30px rgba(0,0,0,.45)`, whiteSpace: "nowrap", lineHeight: 1.25 }}>
            {w.text}
          </div>
        );
      })}
      {subject}
    </AbsoluteFill>
  );
};

/* ───────── 2. Chuyển cảnh dải dọc (strip reveal) ───────── */
/** Cảnh mới hiện qua N dải dọc trượt lên/xuống so le, có viền tối như tấm panel; hết dải thì cảnh mới phủ kín. */
export const StripReveal: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number; n?: number }> = ({ a, b, dur, n = 5 }) => {
  const fr = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const w = width / n;
  return (
    <AbsoluteFill>
      <AbsoluteFill>{a}</AbsoluteFill>
      {Array.from({ length: n }, (_, i) => {
        const order = [0, 2, 4, 1, 3, 5, 6][i] ?? i;
        const st = (order / n) * dur * 0.55;
        const p = interpolate(fr, [st, st + dur * 0.35], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
        const fromY = (i % 2 ? -1 : 1) * height * 0.6;
        const hFrac = interpolate(p, [0, 1], [0.55, 1]);
        return (
          <div key={i} style={{ position: "absolute", left: i * w, top: 0, width: w, height, overflow: "hidden",
            transform: `translateY(${(1 - p) * fromY}px) scaleY(${hFrac})`, opacity: p > 0 ? 1 : 0,
            boxShadow: "0 0 24px rgba(0,0,0,.55)" }}>
            <div style={{ position: "absolute", left: -i * w, top: 0, width, height }}>{b}</div>
          </div>
        );
      })}
      <AbsoluteFill style={{ opacity: interpolate(fr, [dur * 0.85, dur], [0, 1], cl) }}>{b}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── 3. Khung lồng khói (smoke inset) — chuỗi cận cảnh cắt từng phách ───────── */
/** Cảnh nền (bg) mờ/tối nhẹ; cận cảnh (inset) nằm trong khung ~80%, mép có khói trắng loang, đẩy nhẹ 1.06→1. */
export const SmokeInset: React.FC<{ bg: React.ReactNode; inset: React.ReactNode; len: number; smoke?: React.ReactNode }> = ({ bg, inset, len, smoke }) => {
  const fr = useCurrentFrame();
  const s = interpolate(fr, [0, len], [1.06, 1], cl);
  const inP = interpolate(fr, [0, 4], [0, 1], cl);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ filter: "blur(2px) brightness(.92)", transform: "scale(1.04)" }}>{bg}</AbsoluteFill>
      <div style={{ position: "absolute", left: "11%", top: "14%", width: "78%", height: "70%", overflow: "hidden",
        transform: `scale(${s})`, opacity: inP, boxShadow: "0 18px 50px rgba(0,0,0,.35)",
        WebkitMaskImage: "radial-gradient(130% 110% at 50% 50%, #000 62%, transparent 100%)",
        maskImage: "radial-gradient(130% 110% at 50% 50%, #000 62%, transparent 100%)" }}>
        {inset}
      </div>
      {/* khói: video/PNG khói trắng nền đen, chế độ screen; không có thì dùng sương gradient */}
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: 0.75 }}>
        {smoke ?? <div style={{ position: "absolute", inset: 0, background:
          "radial-gradient(40% 25% at 15% 85%, rgba(255,255,255,.55), transparent 70%), radial-gradient(35% 20% at 85% 15%, rgba(255,255,255,.4), transparent 70%)" }} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────── 4. Whip blur sáng (lia nhanh + cháy sáng) ───────── */
/** Cảnh a nhoè ngang + sáng dần, cắt ở giữa, cảnh b từ sáng nhoè về nét. Không dùng trắng tuyệt đối (quy tắc Kiên). */
export const WhipBright: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number; dir?: 1 | -1 }> = ({ a, b, dur, dir = 1 }) => {
  const fr = useCurrentFrame();
  const mid = dur / 2;
  const first = fr < mid;
  const k = first ? interpolate(fr, [0, mid], [0, 1], cl) : interpolate(fr, [mid, dur], [1, 0], cl);
  const x = (first ? -1 : 1) * dir * k * 120;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${x}px) scale(${1 + k * 0.08})`, filter: `blur(${k * 22}px) brightness(${1 + k * 0.9})` }}>
        {first ? a : b}
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#FFF8EE", opacity: k * 0.55 }} />
    </AbsoluteFill>
  );
};

/* ───────── 5. Zoom blur xuyên (đẩy qua cửa vòm sang phòng khác) ───────── */
export const ZoomThrough: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number }> = ({ a, b, dur }) => {
  const fr = useCurrentFrame();
  const mid = dur / 2;
  const first = fr < mid;
  const k = first ? interpolate(fr, [0, mid], [0, 1], { ...cl, easing: Easing.in(Easing.cubic) }) : interpolate(fr, [mid, dur], [1, 0], { ...cl, easing: Easing.out(Easing.cubic) });
  const scene = first ? a : b;
  const base = first ? 1 + k * 0.6 : 1 + k * 0.35;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <AbsoluteFill key={i} style={{ transform: `scale(${base + i * k * 0.06})`, opacity: i === 0 ? 1 : 0.22 * k, filter: `blur(${k * (3 + i * 2)}px) brightness(${1 + k * 0.35})` }}>
          {scene}
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

/* ───────── 6. Light leak nhoè (vệt nắng cam lướt qua) ───────── */
export const LightLeak: React.FC<{ a: React.ReactNode; b: React.ReactNode; dur: number }> = ({ a, b, dur }) => {
  const fr = useCurrentFrame();
  const mid = dur / 2;
  const k = interpolate(fr, [0, mid, dur], [0, 1, 0], cl);
  const sweep = interpolate(fr, [0, dur], [-40, 140], cl);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `blur(${k * 26}px)`, transform: `translateY(${-k * 60}px)` }}>{fr < mid ? a : b}</AbsoluteFill>
      <AbsoluteFill style={{ mixBlendMode: "screen", opacity: k,
        background: `linear-gradient(100deg, transparent ${sweep - 40}%, rgba(255,170,90,.85) ${sweep}%, rgba(255,235,200,.7) ${sweep + 12}%, transparent ${sweep + 45}%)` }} />
    </AbsoluteFill>
  );
};

/* ───────── 7. Vệt sáng chéo (lens streak) khi vào cảnh đêm ───────── */
export const LensStreak: React.FC<{ at?: number; len?: number }> = ({ at = 0, len = 10 }) => {
  const fr = useCurrentFrame() - at;
  if (fr < 0 || fr > len) return null;
  const p = fr / len;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", pointerEvents: "none" }}>
      <div style={{ position: "absolute", left: `${-20 + p * 70}%`, top: "-10%", width: 18, height: "130%", transform: "rotate(18deg)",
        background: "linear-gradient(#0000, rgba(255,120,40,.95), #0000)", filter: "blur(4px)", opacity: Math.sin(p * Math.PI) }} />
    </AbsoluteFill>
  );
};

/* ───────── 8. Watermark thương hiệu chữ viết tay mờ giữa khung ───────── */
export const SoftMark: React.FC<{ top: string; script: string }> = ({ top, script }) => (
  <div style={{ position: "absolute", left: 0, right: 0, top: "44%", textAlign: "center", opacity: 0.32, color: "#fff", pointerEvents: "none" }}>
    <div style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: 40, letterSpacing: "0.18em" }}>{top}</div>
    <div style={{ fontFamily: "Great Vibes", fontSize: 58, marginTop: -18 }}>{script}</div>
  </div>
);
