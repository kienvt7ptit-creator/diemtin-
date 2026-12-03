// Ninh Giáp – chính sách Lumière Hanoi Seasons Garden. Kiểu chuyên gia nói + Glass-blur.
// Nguồn: ng/src.mp4 (720x1280, 106 s), voice đã lọc ng/voice.wav, mốc từ Whisper (ng/words.json).
// Mọi mốc dưới đây tính bằng GIÂY TRONG FILE GỐC; O() đổi sang frame đầu ra sau khi cắt khoảng lặng.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MusicBed, TRACKS, offsetForClimax } from "../kien/MusicBed";

const FPS = 30;
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const RATE = 1.15; // tăng tốc toàn clip
// Các mảnh ghép theo thứ tự (giây trong file gốc). main=false: mảnh mượn âm tiết để sửa câu nói nhầm
// ("tháng 10 là 2025–2026" → "tháng 12 năm 2026"): mượn "hai" (39.88) và "năm" (30.96); hình lúc đó bị phủ ảnh thông báo.
// v = điểm bắt đầu hình cho mảnh đó (hình chạy liền, không cần khớp miệng vì đã phủ B-roll).
const P: { a: number; b: number; main: boolean; v: number }[] = [
  { a: 0.78, b: 7.70, main: true, v: 0.78 }, { a: 39.88, b: 40.22, main: false, v: 7.70 }, { a: 30.96, b: 31.11, main: false, v: 8.04 },
  { a: 8.27, b: 32.52, main: true, v: 8.27 }, { a: 33.4, b: 39.06, main: true, v: 33.4 }, { a: 39.36, b: 50.88, main: true, v: 39.36 },
  { a: 51.18, b: 83.46, main: true, v: 51.18 }, { a: 85.3, b: 105.41, main: true, v: 85.3 },
];
const O = (t: number) => {
  let acc = 0;
  for (const x of P) {
    if (x.main) {
      if (t < x.a) return Math.round((acc / RATE) * FPS);
      if (t <= x.b) return Math.round(((acc + t - x.a) / RATE) * FPS);
    }
    acc += x.b - x.a;
  }
  return Math.round((acc / RATE) * FPS);
};
const startOf = (i: number) => Math.round((P.slice(0, i).reduce((s, x) => s + x.b - x.a, 0) / RATE) * FPS);
export const NG_FRAMES = O(999);

const GOLD = "#EBD29C";
const GREEN = "18,48,36";
const glass: React.CSSProperties = {
  background: "linear-gradient(135deg, rgba(255,255,255,.24), rgba(255,255,255,.07))",
  backdropFilter: "blur(26px) saturate(1.5)",
  WebkitBackdropFilter: "blur(26px) saturate(1.5)",
  border: "1.5px solid rgba(255,255,255,.42)",
  boxShadow: "0 24px 70px rgba(0,0,0,.30), inset 0 1.5px 0 rgba(255,255,255,.55)",
  borderRadius: 40,
};

/* ── chữ ── */
type L = { t: number; text: string; k?: "big" | "gold" | "serif" | "kick" | "num" | "small"; size?: number };
const ST: Record<string, React.CSSProperties> = {
  big: { fontFamily: "Montserrat", fontWeight: 800, fontSize: 76, color: "#fff", letterSpacing: "0.01em" },
  gold: { fontFamily: "Montserrat", fontWeight: 800, fontSize: 80, color: GOLD },
  serif: { fontFamily: "Cormorant Garamond", fontWeight: 600, fontStyle: "italic", fontSize: 70, color: "#fff" },
  kick: { fontFamily: "Be Vietnam Pro", fontWeight: 500, fontSize: 30, color: "rgba(255,255,255,.85)", letterSpacing: "0.24em" },
  num: { fontFamily: "Montserrat", fontWeight: 800, fontSize: 220, color: GOLD, lineHeight: 1.05 },
  small: { fontFamily: "Be Vietnam Pro", fontWeight: 500, fontSize: 44, color: "#fff" },
};
const Line: React.FC<{ l: L; base: number }> = ({ l, base }) => {
  const fr = useCurrentFrame() - (O(l.t) - base);
  if (fr < 0) return null;
  const p = interpolate(fr, [0, 8], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const s = interpolate(fr, [0, 5, 8], [1.1, 0.99, 1], cl);
  return (
    <div style={{ ...ST[l.k ?? "big"], fontSize: l.size ?? ST[l.k ?? "big"].fontSize, lineHeight: 1.25, opacity: p,
      transform: `translateY(${(1 - p) * 26}px) scale(${s})`, filter: `blur(${(1 - p) * 10}px)`,
      textShadow: "0 4px 18px rgba(0,0,0,.35)", whiteSpace: "nowrap" }}>{l.text}</div>
  );
};

/* ── thẻ kính ── */
const GlassCard: React.FC<{ at: number; base: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ at, base, style, children }) => {
  const fr = useCurrentFrame() - (O(at) - base);
  const p = interpolate(fr, [0, 12], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const shine = interpolate(fr, [6, 30], [-60, 160], cl);
  return (
    <div style={{ position: "absolute", ...glass, padding: "34px 44px", opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${0.94 + p * 0.06})`,
      display: "flex", flexDirection: "column", alignItems: "center", gap: 10, overflow: "hidden", ...style }}>
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none",
        background: `linear-gradient(105deg, transparent ${shine - 25}%, rgba(255,255,255,.28) ${shine}%, transparent ${shine + 25}%)` }} />
      {children}
    </div>
  );
};
const Chip: React.FC<{ at: number; base: number; text: string; top: number; gold?: boolean }> = ({ at, base, text, top, gold }) => {
  const fr = useCurrentFrame() - (O(at) - base);
  const p = interpolate(fr, [0, 10], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.6)) });
  return (
    <div style={{ position: "absolute", top, left: 0, right: 0, display: "flex", justifyContent: "center", opacity: p, transform: `scale(${0.8 + p * 0.2})` }}>
      <div style={{ ...glass, borderRadius: 999, padding: "14px 36px", fontFamily: "Be Vietnam Pro", fontWeight: 800, fontSize: 36, letterSpacing: "0.12em",
        color: gold ? `rgb(${GREEN})` : "#fff", background: gold ? "linear-gradient(135deg, rgba(240,216,165,.95), rgba(214,182,120,.85))" : glass.background }}>{text}</div>
    </div>
  );
};

/* ── B-roll kính: nền nhoè + ảnh nét trong khung kính ── */
const GlassBroll: React.FC<{ src: string; len: number; imgTop?: number; ratio: number; fx?: number; maxH?: number }> = ({ src, len, imgTop = 330, ratio, fx = 0.5, maxH = 760 }) => {
  const fr = useCurrentFrame();
  const inP = interpolate(fr, [0, 14], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const kb = interpolate(fr, [0, len], [1.0, 1.07], cl);
  const w = 960, h = Math.min(maxH, w / ratio);
  return (
    <AbsoluteFill style={{ background: `rgb(${GREEN})` }}>
      <AbsoluteFill style={{ opacity: 0.5 + inP * 0.5 }}>
        <Img src={staticFile("ng/bg_" + src.split("/").pop())} style={{ width: "100%", height: "100%" }} />
      </AbsoluteFill>
      <div style={{ position: "absolute", left: (1080 - w) / 2 - 14, top: imgTop - 14, width: w + 28, height: h + 28, ...glass, borderRadius: 44, opacity: inP }} />
      <div style={{ position: "absolute", left: (1080 - w) / 2, top: imgTop, width: w, height: h, borderRadius: 32, overflow: "hidden", opacity: inP,
        transform: `translateY(${(1 - inP) * 40}px)` }}>
        <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: `${fx * 100}% 50%`, transform: `scale(${kb})` }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 1410, textAlign: "center", fontFamily: "Be Vietnam Pro", fontSize: 22, color: "rgba(255,255,255,.6)" }}>
        Hình ảnh phối cảnh mang tính minh hoạ
      </div>
    </AbsoluteFill>
  );
};

/* ── chuyển cảnh: tấm kính quét ngang ── */
const GlassWipe: React.FC = () => {
  const fr = useCurrentFrame();
  const x = interpolate(fr, [0, 16], [-1700, 1250], { ...cl, easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
      <div style={{ position: "absolute", top: -300, left: x, width: 1400, height: 2520, transform: "skewX(-14deg)",
        backdropFilter: "blur(42px) brightness(1.12)", WebkitBackdropFilter: "blur(42px) brightness(1.12)",
        background: "linear-gradient(90deg, rgba(255,255,255,.0), rgba(255,255,255,.16) 12%, rgba(255,255,255,.10) 88%, rgba(255,255,255,.0))",
        borderLeft: "3px solid rgba(255,255,255,.7)", borderRight: "2px solid rgba(255,255,255,.5)" }} />
    </AbsoluteFill>
  );
};

/* ── cảnh ── */
type Scene = { from: number; to: number; broll?: { src: string; ratio: number; fx?: number; top?: number; maxH?: number }; body: (base: number) => React.ReactNode };
const col = (top: number, gap = 4): React.CSSProperties => ({ position: "absolute", top, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap });
const AC: React.CSSProperties = { left: 50, right: 50, top: 1040 }; // thẻ kính trên A-roll: vùng ngực, không che mặt

const SCENES: Scene[] = [
  { from: 0.78, to: 4.9, body: (b) => (
    <GlassCard at={2.5} base={b} style={AC}>
      <Line base={b} l={{ t: 2.6, text: "THÔNG BÁO", k: "kick" }} />
      <Line base={b} l={{ t: 3.1, text: "ĐIỀU CHỈNH", k: "big", size: 92 }} />
      <Line base={b} l={{ t: 3.6, text: "CHÍNH SÁCH BÁN HÀNG", k: "gold", size: 66 }} />
    </GlassCard>
  ) },
  { from: 4.9, to: 10.05, broll: { src: "ng/tb.jpg", ratio: 1199 / 1312, top: 220, maxH: 1060 }, body: (b) => (
    <Chip at={6.3} base={b} text="ÁP DỤNG TỪ 01/12/2026" top={1300} gold />
  ) },
  { from: 10.05, to: 18.66, broll: { src: "m4/sg_hd_12.jpg", ratio: 1, top: 300 }, body: (b) => (<>
    <Chip at={10.1} base={b} text="THỨ NHẤT" top={210} />
    <div style={col(1090, 0)}>
      <Line base={b} l={{ t: 13.1, text: "LUMIÈRE", k: "serif", size: 96 }} />
      <Line base={b} l={{ t: 13.7, text: "HANOI SEASONS GARDEN", k: "gold", size: 64 }} />
      <Line base={b} l={{ t: 17.2, text: "Masteri Cao Xà Lá · 233 Nguyễn Trãi", k: "small", size: 40 }} />
    </div>
  </>) },
  { from: 18.66, to: 24.9, broll: { src: "m4/sg_hd_15.jpg", ratio: 1800 / 1013, top: 260 }, body: (b) => (
    <GlassCard at={19.3} base={b} style={{ left: 60, right: 60, top: 860 }}>
      <Line base={b} l={{ t: 20.6, text: "GIÃN TIẾN ĐỘ THANH TOÁN", k: "kick" }} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
        <Line base={b} l={{ t: 22.3, text: "5%", k: "num" }} />
        <Line base={b} l={{ t: 22.8, text: "/ ĐỢT", k: "big" }} />
      </div>
      <Line base={b} l={{ t: 23.3, text: "cách nhau 4 tháng", k: "serif", size: 76 }} />
    </GlassCard>
  ) },
  { from: 24.9, to: 32.52, broll: { src: "m4/sg_hd_16.jpg", ratio: 1.5, top: 260 }, body: (b) => (<>
    <div style={{ position: "absolute", left: 60, right: 60, top: 920, display: "flex", gap: 24 }}>
      {[{ t: 25.8, a: "TRƯỚC", c: "nhận bàn giao" }, { t: 27.8, a: "KHI", c: "nhận bàn giao" }].map((x, i) => (
        <GlassCard key={i} at={x.t - 0.2} base={b} style={{ position: "relative", flex: 1, padding: "30px 10px" }}>
          <Line base={b} l={{ t: x.t, text: "50%", k: "num", size: 150 }} />
          <Line base={b} l={{ t: x.t + 0.4, text: x.a, k: "big", size: 58 }} />
          <Line base={b} l={{ t: x.t + 0.6, text: x.c, k: "serif", size: 52 }} />
        </GlassCard>
      ))}
    </div>
    <Chip at={30.4} base={b} text="BÀN GIAO DỰ KIẾN Q2/2029" top={1290} gold />
  </>) },
  { from: 32.52, to: 39.2, body: (b) => (
    <GlassCard at={34.4} base={b} style={AC}>
      <Line base={b} l={{ t: 34.7, text: "CHỈ TRẢ TRƯỚC", k: "kick" }} />
      <Line base={b} l={{ t: 35.1, text: "50%", k: "num", size: 170 }} />
      <Line base={b} l={{ t: 37.2, text: "nhận nhà mới trả nốt", k: "serif" }} />
    </GlassCard>
  ) },
  { from: 39.2, to: 43.9, broll: { src: "m4/sg_hd_17.jpg", ratio: 1800 / 1385, top: 260 }, body: (b) => (<>
    <Chip at={39.5} base={b} text="THỨ HAI" top={210} />
    <GlassCard at={40.4} base={b} style={{ left: 60, right: 60, top: 1000 }}>
      <Line base={b} l={{ t: 40.6, text: "GIA HẠN ĐẢM BẢO LÃI SUẤT", k: "kick" }} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
        <Line base={b} l={{ t: 42.3, text: "7,5%", k: "num", size: 200 }} />
        <Line base={b} l={{ t: 42.9, text: "/NĂM", k: "big", size: 60 }} />
      </div>
    </GlassCard>
  </>) },
  { from: 43.9, to: 51.0, body: (b) => (
    <GlassCard at={48.1} base={b} style={AC}>
      <Line base={b} l={{ t: 48.3, text: "LÃI SUẤT 7,5%", k: "gold", size: 84 }} />
      <Line base={b} l={{ t: 50.0, text: "tiếp tục được gia hạn", k: "serif" }} />
    </GlassCard>
  ) },
  { from: 51.0, to: 58.4, broll: { src: "ng/tb_laisuat.jpg", ratio: 532 / 530, top: 250, maxH: 690 }, body: (b) => (<>
    <GlassCard at={52.5} base={b} style={{ left: 60, right: 60, top: 990 }}>
      <Line base={b} l={{ t: 52.7, text: "GIA HẠN ÁP DỤNG", k: "big", size: 70 }} />
      <Line base={b} l={{ t: 54.7, text: "cho các khoản giải ngân", k: "serif" }} />
      <Line base={b} l={{ t: 55.8, text: "KHÔNG MUỘN HƠN", k: "kick" }} />
      <Line base={b} l={{ t: 56.8, text: "31/03/2027", k: "gold", size: 104 }} />
    </GlassCard>
  </>) },
  { from: 58.4, to: 70.7, body: (b) => (<>
    <GlassCard at={59.6} base={b} style={AC}>
      <Line base={b} l={{ t: 59.8, text: "MUA CỦA", k: "kick" }} />
      <Line base={b} l={{ t: 60.8, text: "MASTERISE HOMES", k: "gold", size: 72 }} />
      <Line base={b} l={{ t: 62.6, text: "+ dùng chính sách vay", k: "serif" }} />
    </GlassCard>
    <Chip at={68.7} base={b} text="ÁP DỤNG ĐẾN 31/03/2027" top={1440 - 110} gold />
  </>) },
  { from: 70.7, to: 77.0, broll: { src: "m4/sg_hd_13.jpg", ratio: 1.4, top: 260 }, body: (b) => (
    <GlassCard at={71.3} base={b} style={{ left: 60, right: 60, top: 980 }}>
      <Line base={b} l={{ t: 71.3, text: "MUA XONG ĐƯỢC HƯỞNG", k: "kick" }} />
      <Line base={b} l={{ t: 73.2, text: "ÂN HẠN GỐC", k: "big", size: 86 }} />
      <Line base={b} l={{ t: 74.0, text: "+ MIỄN LÃI", k: "gold", size: 86 }} />
    </GlassCard>
  ) },
  { from: 77.0, to: 83.46, broll: { src: "m4/sg_hd_03.jpg", ratio: 1800 / 1067, top: 260 }, body: (b) => (
    <GlassCard at={77.1} base={b} style={{ left: 60, right: 60, top: 900 }}>
      <Line base={b} l={{ t: 77.1, text: "SAU ĐÓ TIẾP TỤC", k: "kick" }} />
      <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
        <Line base={b} l={{ t: 78.8, text: "+24", k: "num", size: 170 }} />
        <Line base={b} l={{ t: 79.2, text: "THÁNG", k: "big", size: 64 }} />
      </div>
      <Line base={b} l={{ t: 79.0, text: "ân hạn nợ gốc", k: "serif" }} />
      <Line base={b} l={{ t: 80.0, text: "CỐ ĐỊNH LÃI SUẤT 7,5%", k: "gold", size: 56 }} />
    </GlassCard>
  ) },
  { from: 83.46, to: 90.7, body: (b) => (
    <GlassCard at={86.6} base={b} style={AC}>
      <Line base={b} l={{ t: 86.8, text: "CHÍNH SÁCH MỚI NHẤT", k: "big", size: 70 }} />
      <Line base={b} l={{ t: 89.4, text: "từ chủ đầu tư Masterise Homes", k: "serif", size: 60 }} />
    </GlassCard>
  ) },
  { from: 90.7, to: 999, body: (b) => (<>
    <GlassCard at={91.0} base={b} style={AC}>
      <Line base={b} l={{ t: 91.0, text: "MUỐN TÌM HIỂU KỸ HƠN?", k: "kick" }} />
      <Line base={b} l={{ t: 95.5, text: "COMMENT", k: "gold", size: 120 }} />
      <Line base={b} l={{ t: 97.9, text: "nhận bảng tính chính sách", k: "serif" }} />
      <Line base={b} l={{ t: 102.5, text: "CHO TỪNG CĂN HỘ", k: "big", size: 62 }} />
      <div style={{ fontFamily: "Be Vietnam Pro", fontSize: 22, color: "rgba(255,255,255,.75)", marginTop: 8 }}>Thông tin theo chính sách CĐT tại thời điểm giao dịch</div>
    </GlassCard>
  </>) },
];

export const NinhGiap: React.FC = () => {
  const cta = O(90.7) / FPS;
  const T = TRACKS.liberation;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {P.map((x, i) => (
        <Sequence key={i} from={startOf(i)} durationInFrames={startOf(i + 1) - startOf(i)}>
          <OffthreadVideo src={staticFile("ng/src.mp4")} startFrom={Math.round(x.v * FPS)} playbackRate={RATE} muted
            style={{ width: 1080, height: 1920, objectFit: "cover", filter: "contrast(1.03) saturate(1.05)" }} />
        </Sequence>
      ))}
      <Audio src={staticFile("ng/voice_edit.wav")} volume={1.3} />
      {SCENES.map((s, i) => {
        const base = O(s.from);
        const len = O(s.to) - base;
        return (
          <Sequence key={i} from={base} durationInFrames={len}>
            {s.broll && <GlassBroll src={s.broll.src} len={len} ratio={s.broll.ratio} fx={s.broll.fx} imgTop={s.broll.top} maxH={s.broll.maxH} />}
            {s.body(base)}
          </Sequence>
        );
      })}
      {SCENES.slice(1).filter((s, i) => !!s.broll || !!SCENES[i].broll).map((s, i) => (
        <Sequence key={`w${i}`} from={O(s.from) - 8} durationInFrames={16}><GlassWipe /></Sequence>
      ))}
      <MusicBed track={T} offset={offsetForClimax(T, cta)} ctaAt={cta} voice={[{ from: 0, to: NG_FRAMES / FPS }]} />
    </AbsoluteFill>
  );
};
