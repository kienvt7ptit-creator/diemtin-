// The Grand Hàng Bài — clip giới thiệu căn từ ảnh phối cảnh/căn mẫu (skill gioi-thieu-can).
// Nhạc Destiny (kho baymapAI), cắt theo lưới phách mạnh U = 2 phách = 0,7496 s. Drop của bài rơi đúng CTA (U41).
import React from "react";
import { AbsoluteFill, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { KineticWords, LensStreak, LightLeak, SmokeInset, StripReveal, WhipBright, ZoomThrough } from "./CanFx";
import { MusicBed, TRACKS } from "../kien/MusicBed";

const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const U = 0.7496 * 30; // frame / đơn vị phách mạnh
const B = (k: number) => Math.round(k * U);
const MUSIC_OFFSET = 24.38; // giây trong bài: phách mạnh → clip bắt đầu trúng phách, drop 55,1 s rơi vào U41
// Mở đầu: nguyên đoạn Kiên nói tại sảnh (tiếng gốc), 13,5 s = 18 đơn vị phách → phần tour bắt đầu đúng phách.
// Cắt im lặng: đoạn A = 0,7–9,25 s (nguồn), đoạn B = 10,6 s → hết hook. Tổng 14 đơn vị phách = 10,49 s.
const HOOK_U = 14;
const HOOK = B(HOOK_U);
const A_SRC = 21, A_LEN = 257, B_SRC = 318; // frame nguồn (30 fps)
/** giây trong clip gốc → giây trong hook đã cắt */
const mapT = (t: number) => (t < 9.25 ? t - A_SRC / 30 : t - B_SRC / 30 + A_LEN / 30);
/** frame hook → frame nguồn (để lấy đúng ảnh tách nền) */
const srcFrame = (f: number) => (f < A_LEN ? f + A_SRC : f - A_LEN + B_SRC);
export const TG_FRAMES = HOOK + B(48);

const IVORY = "#F6F1E7", GOLD = "#C8A877", ESPRESSO = "60,38,22";
const SIZE: Record<string, [number, number]> = {
  g22: [1600, 900], g23: [970, 544], g26: [1920, 1440], g27: [800, 450], g28: [1920, 1059], g29: [790, 388],
  g30: [678, 452], g31: [596, 335], g32: [705, 397], g33: [800, 444], g35: [1575, 863],
};

type ShotDef = { img: string; mode: "full" | "card"; k: number; len: number; fx: [number, number]; z: [number, number]; fy?: number };

/** Ảnh có chuyển động kiểu gimbal: lia ngang fx và đẩy/kéo z, tính theo frame tuyệt đối (abs0 = from của Sequence chứa nó). */
const Shot: React.FC<{ s: ShotDef; abs0: number }> = ({ s, abs0 }) => {
  const fr = useCurrentFrame() + abs0 - B(s.k);
  const p = interpolate(fr, [0, B(s.len)], [0, 1], { ...cl, easing: Easing.inOut(Easing.sin) });
  const fx = s.fx[0] + (s.fx[1] - s.fx[0]) * p;
  const z = s.z[0] + (s.z[1] - s.z[0]) * p;
  const [w, h] = SIZE[s.img];
  const src = staticFile(`tg/${s.img}.jpg`);
  const cover = (bw: number, bh: number, zz: number, fy = 0.5) => {
    const sc = Math.max(bw / w, bh / h) * zz;
    const W = w * sc, H = h * sc;
    return { position: "absolute" as const, width: W, height: H, left: -(W - bw) * fx, top: -(H - bh) * fy };
  };
  if (s.mode === "full") {
    return <AbsoluteFill style={{ overflow: "hidden", background: "#120D09" }}><Img src={src} style={cover(1080, 1920, z, s.fy)} /></AbsoluteFill>;
  }
  // card: nền là chính ảnh phủ kín, nhoè + tối ấm; ảnh nét nằm trong khung rộng full ngang
  const cw = 1000, ch = Math.round(cw * 0.62);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#120D09" }}>
      <Img src={src} style={{ ...cover(1080, 1920, 1.1), filter: "blur(38px) brightness(.42) saturate(.9)" }} />
      <div style={{ position: "absolute", left: 40, top: 540, width: cw, height: ch, overflow: "hidden",
        boxShadow: `0 40px 80px rgba(${ESPRESSO},.55)`, outline: "1px solid rgba(246,241,231,.35)", outlineOffset: 10 }}>
        <Img src={src} style={cover(cw, ch, z, s.fy ?? 0.4)} />
      </div>
    </AbsoluteFill>
  );
};

/** Ô cận cảnh cắt từ ảnh lớn (cho chuỗi khung lồng khói). */
const Crop: React.FC<{ img: string; cx: number; cy: number; zoom: number; abs0: number; at: number }> = ({ img, cx, cy, zoom, abs0, at }) => {
  const fr = useCurrentFrame() + abs0 - at;
  const z = zoom * interpolate(fr, [0, U], [1.06, 1], cl);
  const [w, h] = SIZE[img];
  const bw = 842, bh = 1344;
  const sc = Math.max(bw / w, bh / h) * z;
  const W = w * sc, H = h * sc;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Img src={staticFile(`tg/${img}.jpg`)} style={{ position: "absolute", width: W, height: H,
        left: Math.min(0, Math.max(bw - W, bw / 2 - W * cx)), top: Math.min(0, Math.max(bh - H, bh / 2 - H * cy)) }} />
    </AbsoluteFill>
  );
};

const SHOTS: ShotDef[] = [
  { img: "g35", mode: "full", k: 0, len: 5, fx: [0, 0], z: [1.0, 1.08] },     // 0 hook sảnh thang máy
  { img: "g22", mode: "full", k: 5, len: 4, fx: [0.12, 0.34], z: [1.06, 1.0] },    // 1 khách + ăn
  { img: "g23", mode: "card", k: 9, len: 4, fx: [0.2, 0.5], z: [1.18, 1.25], fy: 0.25 }, // 2 phòng khách (cắt chữ Artist's Impression)
  { img: "g31", mode: "card", k: 13, len: 2, fx: [0.55, 0.4], z: [1.08, 1.14] },   // 3 bếp
  { img: "g30", mode: "card", k: 19, len: 2, fx: [0.45, 0.6], z: [1.12, 1.06] },   // 8 căn mẫu thật
  { img: "g26", mode: "full", k: 21, len: 2, fx: [0.44, 0.56], z: [1.0, 1.05] },   // 9 căn mẫu (né watermark)
  { img: "g33", mode: "card", k: 23, len: 4, fx: [0.15, 0.45], z: [1.1, 1.2] },    // 10 khách + ban công
  { img: "g28", mode: "full", k: 27, len: 4, fx: [0.28, 0.52], z: [1.04, 1.0] },   // 11 phòng tắm
  { img: "g29", mode: "card", k: 31, len: 4, fx: [0.45, 0.55], z: [1.3, 1.36], fy: 0.35 }, // 12 phòng phim
  { img: "g32", mode: "card", k: 35, len: 2, fx: [0.35, 0.6], z: [1.1, 1.16] },    // 13 gym
  { img: "g27", mode: "card", k: 37, len: 4, fx: [0.3, 0.55], z: [1.06, 1.14] },   // 14 bể bơi
  { img: "g35", mode: "full", k: 41, len: 7, fx: [1, 1], z: [1.14, 1.0] },     // 15 CTA sảnh
];
const SMOKE = [
  { img: "g22", cx: 0.33, cy: 0.3, zoom: 1.25 },  // đèn chùm
  { img: "g28", cx: 0.6, cy: 0.42, zoom: 1.2 },   // gương, lavabo
  { img: "g26", cx: 0.14, cy: 0.62, zoom: 1.1 },  // ghế ăn, hoa
  { img: "g22", cx: 0.34, cy: 0.62, zoom: 1.3 },  // bàn ăn đá
];

const LABELS: { k: number; len: number; kicker: string; title: string }[] = [
  { k: 5, len: 4, kicker: "Không gian chung", title: "Phòng khách & phòng ăn" },
  { k: 9, len: 4, kicker: "Phòng khách", title: "Sofa chữ L, trần hắt sáng" },
  { k: 13, len: 2, kicker: "Bếp", title: "Đảo bếp liền bàn ăn" },
  { k: 15, len: 4, kicker: "Chi tiết", title: "Hoàn thiện tinh tế" },
  { k: 19, len: 4, kicker: "Căn hộ mẫu", title: "The Grand Hà Nội" },
  { k: 23, len: 4, kicker: "Phòng khách", title: "Ban công nhìn thành phố" },
  { k: 27, len: 4, kicker: "Phòng tắm", title: "Ốp đá marble" },
  { k: 31, len: 4, kicker: "Tiện ích", title: "Phòng chiếu phim mini" },
  { k: 35, len: 2, kicker: "Tiện ích", title: "Phòng gym" },
  { k: 37, len: 4, kicker: "Tiện ích", title: "Bể bơi trong nhà" },
];

/** Nhãn phòng kiểu editorial: kicker chữ nhỏ giãn cách vàng đồng + tiêu đề serif ngà, vào đúng phách. */
const RoomLabel: React.FC<{ kicker: string; title: string; len: number }> = ({ kicker, title, len }) => {
  const fr = useCurrentFrame();
  const inP = interpolate(fr, [2, 12], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const out = interpolate(fr, [len - 6, len], [1, 0], cl);
  return (
    <div style={{ position: "absolute", left: 72, top: 1190, opacity: out }}>
      <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: inP }}>
        <div style={{ width: 70 * inP, height: 2, background: GOLD }} />
        <div style={{ fontFamily: "Montserrat", fontWeight: 600, fontSize: 26, letterSpacing: "0.26em", textTransform: "uppercase", color: GOLD }}>{kicker}</div>
      </div>
      <div style={{ overflow: "hidden", paddingTop: 8 }}>
        <div style={{ fontFamily: "Cormorant Garamond", fontWeight: 600, fontSize: 76, lineHeight: 1.25, color: IVORY,
          transform: `translateY(${(1 - inP) * 90}px)`, textShadow: `0 4px 18px rgba(${ESPRESSO},.7)` }}>{title}</div>
      </div>
    </div>
  );
};

const Cta: React.FC = () => {
  const fr = useCurrentFrame();
  const a = (d: number) => interpolate(fr, [d, d + 10], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ background: `linear-gradient(transparent 45%, rgba(${ESPRESSO},.82) 72%)` }}>
      <div style={{ position: "absolute", left: 72, top: 1040 }}>
        <div style={{ opacity: a(4), fontFamily: "Montserrat", fontWeight: 600, fontSize: 28, letterSpacing: "0.26em", color: GOLD }}>HÀNG BÀI · HOÀN KIẾM</div>
        <div style={{ opacity: a(8), transform: `translateY(${(1 - a(8)) * 40}px)`, fontFamily: "Cormorant Garamond", fontWeight: 600, fontSize: 112, lineHeight: 1.2, color: IVORY }}>The Grand Hà Nội</div>
        <div style={{ opacity: a(14), fontFamily: "Be Vietnam Pro", fontWeight: 500, fontSize: 38, color: IVORY, marginTop: 6 }}>Nhận thông tin căn & chính sách mới nhất</div>
        <div style={{ opacity: a(20), transform: `translateY(${(1 - a(20)) * 30}px)`, display: "flex", alignItems: "baseline", gap: 22, marginTop: 22 }}>
          <span style={{ fontFamily: "Montserrat", fontWeight: 600, fontSize: 34, color: GOLD, letterSpacing: "0.12em" }}>KIÊN</span>
          <span style={{ fontFamily: "Montserrat", fontWeight: 700, fontSize: 92, color: IVORY, fontVariantNumeric: "tabular-nums" }}>0983.773.316</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};


/* ───────── Chữ hook theo lời Kiên (mốc từng từ từ Whisper), chữ nằm SAU người ───────── */
type HW = { t: number; text: string; y: number; size: number; kind: "big" | "small" | "gold" | "serif"; x?: number };
const HOOK_CARDS: { end: number; words: HW[] }[] = [
  { end: 2.0, words: [{ t: 0.84, text: "Tôi", y: 610, size: 72, kind: "small" }, { t: 1.36, text: "KHÔNG CHẮC", y: 790, size: 130, kind: "big" }] },
  { end: 3.22, words: [{ t: 2.0, text: "nếu mình có", y: 610, size: 72, kind: "small" }, { t: 2.64, text: "100 TỶ", y: 790, size: 200, kind: "gold" }] },
  { end: 5.0, words: [{ t: 3.22, text: "mình sẽ mua", y: 610, size: 72, kind: "small" }, { t: 4.2, text: "CĂN HỘ", y: 795, size: 170, kind: "big" }, { t: 4.48, text: "tại đây", y: 930, size: 84, kind: "serif", x: 860 }] },
  { end: 6.6, words: [{ t: 5.0, text: "nhưng", y: 610, size: 72, kind: "small" }, { t: 5.52, text: "TÔI CHẮC CHẮN", y: 790, size: 108, kind: "big" }, { t: 6.08, text: "một điều", y: 930, size: 84, kind: "serif", x: 860 }] },
  { end: 7.74, words: [{ t: 6.6, text: "tôi muốn", y: 610, size: 72, kind: "small" }, { t: 7.28, text: "TRẢI NGHIỆM", y: 790, size: 124, kind: "big" }] },
  { end: 10.86, words: [{ t: 7.74, text: "một lần", y: 610, size: 72, kind: "small" }, { t: 8.3, text: "SỐNG Ở ĐÂY", y: 795, size: 132, kind: "gold" }] },
  { end: 99, words: [{ t: 10.86, text: "Còn bạn", y: 630, size: 140, kind: "serif" }, { t: 11.58, text: "thì sao?", y: 800, size: 180, kind: "gold" }] },
];

const HookText: React.FC = () => {
  const fr = useCurrentFrame();
  const extr = (c: string) => Array.from({ length: 9 }, (_, k) => `${k + 1}px ${k + 1}px 0 rgba(${c},${1 - k * 0.07})`).join(",");
  return (
    <AbsoluteFill>
      {HOOK_CARDS.map((card, ci) => {
        const start = Math.round(mapT(card.words[0].t) * 30);
        const end = Math.min(Math.round(mapT(card.end) * 30), HOOK);
        if (fr < start || fr > end + 5) return null;
        const exit = interpolate(fr, [end, end + 5], [1, 0], cl);
        const exitS = interpolate(fr, [end, end + 5], [1, 0.9], cl);
        return (
          <AbsoluteFill key={ci} style={{ opacity: exit, transform: `scale(${exitS})` }}>
            {card.words.map((w, i) => {
              const life = fr - Math.round(mapT(w.t) * 30);
              if (life < 0) return null;
              const pop = interpolate(life, [0, 4, 8], [1.5, 0.93, 1], { ...cl, easing: Easing.out(Easing.back(2.2)) });
              const blur = interpolate(life, [0, 4], [12, 0], cl);
              const op = interpolate(life, [0, 2], [0, 1], cl);
              const big = w.kind === "big" || w.kind === "gold";
              const style: React.CSSProperties = big ? {
                fontFamily: "Montserrat", fontWeight: 900, letterSpacing: "-0.01em",
                color: w.kind === "gold" ? "#E7C987" : IVORY, textShadow: `${extr(ESPRESSO)}, 0 18px 40px rgba(${ESPRESSO},.55)`,
              } : w.kind === "serif" ? {
                fontFamily: "Cormorant Garamond", fontWeight: 600, fontStyle: "italic", color: IVORY,
                textShadow: `0 4px 18px rgba(${ESPRESSO},.8)`,
              } : {
                fontFamily: "Be Vietnam Pro", fontWeight: 700, color: "#fff", textShadow: `0 3px 14px rgba(${ESPRESSO},.85)`,
              };
              return (
                <div key={i} style={{ position: "absolute", left: (w.x ?? 540) - 540, width: 1080, top: w.y, textAlign: "center", fontSize: w.size, lineHeight: 1.25,
                  transform: `translateY(-50%) scale(${pop})`, filter: `blur(${blur}px)`, opacity: op, whiteSpace: "nowrap", ...style }}>
                  {w.text}
                </div>
              );
            })}
          </AbsoluteFill>
        );
      })}
      {/* người đã tách nền đè lên chữ → chữ nằm sau đầu/vai */}
      <Img src={staticFile(`tg/cut/${String(Math.min(srcFrame(fr), 404) + 1).padStart(4, "0")}.webp`)}
        style={{ position: "absolute", left: 0, top: 150, width: 1080, height: 1000 }} />
    </AbsoluteFill>
  );
};

export const TheGrand: React.FC = () => {
  const sh = (i: number, abs0: number) => <Shot s={SHOTS[i]} abs0={abs0} />;
  const fromOf = (i: number) => B(SHOTS[i].k);
  const lenOf = (i: number) => B(SHOTS[i].k + SHOTS[i].len) - B(SHOTS[i].k);
  // chuyển cảnh: [chỉ số shot đến, loại, độ dài frame]; điểm giữa (hoặc điểm phủ kín với Strip) đặt đúng phách
  const TR: { to: number; kind: "strip" | "whip" | "zoom" | "leak"; d: number }[] = [
    { to: 1, kind: "strip", d: B(1) }, { to: 2, kind: "whip", d: 8 }, { to: 6, kind: "zoom", d: 10 },
    { to: 7, kind: "leak", d: 12 }, { to: 9, kind: "whip", d: 8 }, { to: 11, kind: "strip", d: B(1) },
  ];
  return (
    <AbsoluteFill style={{ background: "#120D09" }}>
      <Sequence durationInFrames={HOOK}>
        <Sequence durationInFrames={A_LEN}>
          <OffthreadVideo src={staticFile("tg/kien_hook.mp4")} startFrom={A_SRC} volume={1.4} />
        </Sequence>
        <Sequence from={A_LEN}>
          <OffthreadVideo src={staticFile("tg/kien_hook.mp4")} startFrom={B_SRC} volume={1.4} />
        </Sequence>
        <HookText />
      </Sequence>
      <Sequence from={HOOK}>
      {SHOTS.map((s, i) => (
        <Sequence key={`s${i}`} from={fromOf(i)} durationInFrames={lenOf(i)}><Shot s={s} abs0={fromOf(i)} /></Sequence>
      ))}
      {SMOKE.map((c, j) => {
        const at = B(15 + j);
        return (
          <Sequence key={`sm${j}`} from={at} durationInFrames={B(16 + j) - at}>
            <SmokeInset len={B(16 + j) - at}
              bg={<Shot s={{ img: "g22", mode: "full", k: 15, len: 4, fx: [0.5, 0.6], z: [1.0, 1.04] }} abs0={at} />}
              inset={<Crop img={c.img} cx={c.cx} cy={c.cy} zoom={c.zoom} abs0={at} at={at} />} />
          </Sequence>
        );
      })}
      {TR.map((t, j) => {
        const b = fromOf(t.to);
        const strip = t.kind === "strip";
        const from = strip ? b - t.d : b - Math.round(t.d / 2);
        const prev = t.to - 1;
        const a = sh(prev, from), nb = sh(t.to, from);
        return (
          <Sequence key={`t${j}`} from={from} durationInFrames={t.d}>
            {t.kind === "strip" && <StripReveal a={a} b={nb} dur={t.d} />}
            {t.kind === "whip" && <WhipBright a={a} b={nb} dur={t.d} dir={j % 2 ? -1 : 1} />}
            {t.kind === "zoom" && <ZoomThrough a={a} b={nb} dur={t.d} />}
            {t.kind === "leak" && <LightLeak a={a} b={nb} dur={t.d} />}
          </Sequence>
        );
      })}
      <Sequence from={B(41)} durationInFrames={14}><LensStreak len={14} /></Sequence>

      {/* lớp tối nhẹ phía dưới cho nhãn dễ đọc */}
      <AbsoluteFill style={{ background: `linear-gradient(transparent 52%, rgba(${ESPRESSO},.55) 74%, transparent 90%)`, pointerEvents: "none" }} />

      <Sequence from={0} durationInFrames={B(5)}>
        <KineticWords depth={ESPRESSO} words={[
          { text: "Bên trong", at: B(0) + 2, x: 540, y: 600, size: 84, color: IVORY, font: "Cormorant Garamond", weight: 600, italic: true, until: B(4) },
          { text: "THE GRAND", at: B(1), x: 540, y: 760, size: 172, color: IVORY, font: "Cormorant Garamond", weight: 700, until: B(4) },
          { text: "HÀNG BÀI", at: B(2), x: 540, y: 930, size: 132, color: GOLD, font: "Montserrat", weight: 800, until: B(4) },
          { text: "có gì?", at: B(3), x: 540, y: 1080, size: 96, color: IVORY, font: "Cormorant Garamond", weight: 600, italic: true, until: B(4) },
        ]} />
      </Sequence>
      {LABELS.map((l, i) => (
        <Sequence key={`l${i}`} from={B(l.k)} durationInFrames={B(l.k + l.len) - B(l.k)}>
          <RoomLabel kicker={l.kicker} title={l.title} len={B(l.k + l.len) - B(l.k)} />
        </Sequence>
      ))}
      <Sequence from={B(41)}><Cta /></Sequence>

      </Sequence>
      <Img src={staticFile("gcp/logo.png")} style={{ position: "absolute", top: 70, right: 24, width: 400 }} />
      <Sequence from={HOOK}>
      <div style={{ position: "absolute", left: 72, top: 1405, fontFamily: "Be Vietnam Pro", fontSize: 20, color: "rgba(246,241,231,.7)" }}>
        Hình ảnh phối cảnh và căn hộ mẫu mang tính minh hoạ
      </div>
      </Sequence>
      <MusicBed track={TRACKS.destiny} offset={MUSIC_OFFSET - HOOK / 30} ctaAt={(HOOK + B(41)) / 30} voice={[{ from: 0, to: HOOK / 30 - 0.3 }]} />
    </AbsoluteFill>
  );
};
