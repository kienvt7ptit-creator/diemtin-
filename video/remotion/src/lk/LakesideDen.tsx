// Kiên – "Ai nói Masteri Lakeside không có đèn?" (TikTok, talking-head kiểu A)
// Nguồn: public/lk/src.mp4 (đã grade da), voice.wav = các đoạn đã cắt khoảng lặng + atempo 1.1.
// Không zoom A-roll; B-roll: flycam, bản vẽ đèn mặt đứng, ảnh Orient Pearl. Hook đỏ đầu video, phụ đề ở ngực (dưới cằm).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { KeywordStack, COLORS } from "../kien/TextFx";

const FPS = 30;
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const RATE = 1.1;
// Các đoạn giữ lại trong nguồn (giây) – trùng với voice.wav
const P = [{ a: 0.85, b: 4.95 }, { a: 5.35, b: 8.12 }, { a: 8.62, b: 21.62 }, { a: 22.3, b: 38.6 }];
const segStart = (i: number) => P.slice(0, i).reduce((s, x) => s + (x.b - x.a), 0) / RATE;
/** giây nguồn → khung hình output */
const O = (t: number) => {
  for (let i = 0; i < P.length; i++) {
    const p = P[i];
    if (t < p.a) return Math.round(segStart(i) * FPS);
    if (t <= p.b) return Math.round((segStart(i) + (t - p.a) / RATE) * FPS);
  }
  return Math.round(segStart(P.length) * FPS);
};
export const LK_FRAMES = O(99) + 12;

// Phụ đề: [giây nguồn, chữ]; *từ khoá* tô vàng
const CAP: [number, string][] = [
  [5.4, "ĐÂY VIDEO HÔM NAY"], [6.28, "EM LÊN ĐỂ *ĐÍNH CHÍNH*"], [7.82, "VỀ VIỆC LÀ"],
  [8.8, "RẤT NHIỀU BÁC Ở"], [9.66, "*VINHOMES OCEAN PARK 1*"], [10.72, "BẢO *MASTERI LAKESIDE*"], [12.3, "*KHÔNG CÓ ĐÈN*"],
  [12.84, "ĐÂY, *THIẾT KẾ* CỦA NÓ"], [14.14, "NGAY ĐÂY NÀY"], [15.0, "CÁC BÁC NHÌN XEM NHA"],
  [16.72, "*ĐÈN ĐẸP* LUÔN"], [18.16, "ĐƠN VỊ THI CÔNG ĐÈN"], [19.74, "ĐÃ *XÁC NHẬN* LẠI RỒI"],
  [22.4, "VÀ HIỆN TẠI Ở"], [24.4, "*OCEAN PARK 1*"], [26.44, "ĐANG *THỬ ĐÈN*"],
  [27.4, "NGOÀI RA CÒN DỰ ÁN"], [29.76, "*LUMIÈRE ORIENT PEARL*"], [30.84, "CŨNG ĐANG *THỬ ĐÈN*"], [31.66, "Ở TẦNG THẤP"],
  [32.66, "CÁC BÁC CÓ THỂ XEM QUA"], [34.28, "VIDEO NÀY CHỈ MUỐN"], [35.54, "*ĐÍNH CHÍNH* THẾ THÔI"],
  [36.18, "*CHÚC MỪNG* CƯ DÂN"], [37.28, "*MASTERI LAKESIDE* NHA!"],
];

const Caption: React.FC = () => {
  const fr = useCurrentFrame();
  let idx = -1;
  for (let i = 0; i < CAP.length; i++) if (fr >= O(CAP[i][0])) idx = i;
  if (idx < 0) return null;
  const st = O(CAP[idx][0]);
  const p = interpolate(fr - st, [0, 4], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const parts = CAP[idx][1].split("*");
  return (
    <div style={{ position: "absolute", top: 1215, left: 50, width: 860, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 14}px)` }}>
      <span style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 68, lineHeight: 1.15, color: "#fff", WebkitTextStroke: "10px #000",
        paintOrder: "stroke fill", textShadow: "0 4px 12px rgba(0,0,0,.55)" }}>
        {parts.map((s, i) => <span key={i} style={{ color: i % 2 ? "#FFD60A" : "#fff" }}>{s}</span>)}
      </span>
    </div>
  );
};

// Hook đỏ – đập vào khung (scale), glow nhịp, không rung
const Hook: React.FC<{ dur: number }> = ({ dur }) => {
  const fr = useCurrentFrame();
  const a = interpolate(fr, [0, 6], [1.7, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const b = interpolate(fr - 8, [0, 6], [1.7, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const oa = interpolate(fr, [0, 3], [0, 1], cl), ob = interpolate(fr - 8, [0, 3], [0, 1], cl);
  const out = interpolate(fr, [dur - 5, dur], [1, 0], cl);
  const glow = 0.55 + 0.45 * Math.sin(fr / 4);
  const red: React.CSSProperties = { fontFamily: "Montserrat", fontWeight: 900, color: "#e8202a", WebkitTextStroke: "9px #fff", paintOrder: "stroke fill",
    textShadow: `0 0 ${18 + 16 * glow}px rgba(232,32,42,${0.55 + 0.35 * glow}), 0 6px 14px rgba(0,0,0,.6)`, lineHeight: 1.02, display: "block" };
  return (
    <div style={{ position: "absolute", top: 1150, left: 40, width: 880, textAlign: "center", opacity: out }}>
      <span style={{ fontFamily: "Great Vibes", fontSize: 78, color: "#fff", textShadow: "0 3px 10px #000", position: "absolute", left: 30, top: -46,
        transform: "rotate(-8deg)", opacity: oa }}>Ai nói</span>
      <span style={{ ...red, fontSize: 132, opacity: oa, transform: `scale(${a})` }}>LAKESIDE</span>
      <span style={{ ...red, fontSize: 92, opacity: ob, transform: `scale(${b})` }}>KHÔNG CÓ ĐÈN?</span>
    </div>
  );
};

const fadeIn = (fr: number) => interpolate(fr, [0, 6], [0, 1], cl);

// B-roll 1 – flycam Masteri Lakeside
const Aerial: React.FC<{ len: number; from?: number; kicker: string; keyword: string; sub?: string }> = ({ len, from = 0, kicker, keyword, sub }) => {
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ opacity: fadeIn(fr) * interpolate(fr, [len - 5, len], [1, 0], cl), background: "#000" }}>
      <OffthreadVideo src={staticFile("lk/aerial.mp4")} startFrom={from} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 75%)" }} />
      <KeywordStack kicker={kicker} keyword={keyword} color={COLORS.yellow} dur={len} top={260} sub={sub} />
    </AbsoluteFill>
  );
};

// B-roll 2 – bản vẽ bố trí đèn mặt đứng
const Drawing: React.FC<{ len: number; chipAt: number }> = ({ len, chipAt }) => {
  const fr = useCurrentFrame();
  const z = interpolate(fr, [0, len], [1, 1.35], { ...cl, easing: Easing.inOut(Easing.sin) });
  const chip = interpolate(fr - chipAt, [0, 8], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.4)) });
  return (
    <AbsoluteFill style={{ opacity: fadeIn(fr) * interpolate(fr, [len - 5, len], [1, 0], cl) }}>
      <Img src={staticFile("lk/bg_draw.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <KeywordStack kicker="BẢN VẼ CHÍNH THỨC" keyword="THIẾT KẾ ĐÈN" color={COLORS.yellow} dur={len} top={250} sub="Bố trí đèn mặt đứng tháp U38 & 38A" />
      <div style={{ position: "absolute", left: 40, width: 880, top: 520, height: 680, overflow: "hidden", borderRadius: 18, border: "4px solid #fff",
        boxShadow: "0 20px 60px rgba(0,0,0,.6)", background: "#fff" }}>
        <Img src={staticFile("lk/draw1.jpg")} style={{ width: "100%", transformOrigin: "40% 8%", transform: `scale(${z})` }} />
      </div>
      {chip > 0 && <div style={{ position: "absolute", top: 1090, left: 40, width: 880, textAlign: "center", opacity: chip, transform: `scale(${0.8 + 0.2 * chip})` }}>
        <span style={{ background: "#1f9d55", color: "#fff", fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, padding: "12px 26px", borderRadius: 40,
          boxShadow: "0 8px 22px rgba(0,0,0,.5)" }}>✓ Đơn vị thi công đã xác nhận</span>
      </div>}
    </AbsoluteFill>
  );
};

// B-roll 3 – Lumière Orient Pearl
const Pearl: React.FC<{ len: number }> = ({ len }) => {
  const fr = useCurrentFrame();
  const z = interpolate(fr, [0, len], [1, 1.1], cl);
  return (
    <AbsoluteFill style={{ opacity: fadeIn(fr) * interpolate(fr, [len - 5, len], [1, 0], cl) }}>
      <Img src={staticFile("lk/bg_op.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <KeywordStack kicker="LUMIÈRE ORIENT PEARL" keyword="ĐANG THỬ ĐÈN" color={COLORS.yellow} dur={len} top={250} sub="Các tầng thấp" />
      <div style={{ position: "absolute", left: 40, width: 880, top: 560, overflow: "hidden", borderRadius: 18, border: "4px solid #fff", boxShadow: "0 20px 60px rgba(0,0,0,.6)" }}>
        <Img src={staticFile("m4/op_img3.jpg")} style={{ width: "100%", display: "block", transform: `scale(${z})` }} />
      </div>
      <div style={{ position: "absolute", top: 1150, left: 40, fontFamily: "Be Vietnam Pro", fontSize: 22, color: "rgba(255,255,255,.85)" }}>Ảnh phối cảnh minh hoạ</div>
    </AbsoluteFill>
  );
};

export const LakesideDen: React.FC = () => {
  const fr = useCurrentFrame();
  const hookEnd = O(4.95);
  const B1 = [O(8.62), O(12.95)], B2 = [O(12.95), O(21.62)], B4 = [O(22.3), O(24.85)], B3 = [O(26.95), O(32.45)];
  const music = interpolate(fr, [0, 10, LK_FRAMES - 30, LK_FRAMES], [0, 0.07, 0.07, 0], cl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {P.map((p, i) => (
        <Sequence key={i} from={Math.round(segStart(i) * FPS)} durationInFrames={Math.round(((p.b - p.a) / RATE) * FPS) + 1}>
          <OffthreadVideo src={staticFile("lk/src.mp4")} startFrom={Math.round(p.a * FPS)} playbackRate={RATE} muted />
        </Sequence>
      ))}
      <Sequence from={B1[0]} durationInFrames={B1[1] - B1[0]}><Aerial len={B1[1] - B1[0]} kicker="VINHOMES OCEAN PARK 1" keyword="MASTERI LAKESIDE" /></Sequence>
      <Sequence from={B4[0]} durationInFrames={B4[1] - B4[0]}><Aerial len={B4[1] - B4[0]} from={120} kicker="OCEAN PARK 1" keyword="ĐANG THỬ ĐÈN" /></Sequence>
      <Sequence from={B2[0]} durationInFrames={B2[1] - B2[0]}><Drawing len={B2[1] - B2[0]} chipAt={O(18.16) - B2[0]} /></Sequence>
      <Sequence from={B3[0]} durationInFrames={B3[1] - B3[0]}><Pearl len={B3[1] - B3[0]} /></Sequence>
      <Sequence durationInFrames={hookEnd}><Hook dur={hookEnd} /></Sequence>
      <Caption />
      {fr >= hookEnd && <Img src={staticFile("gcp/logo.png")} style={{ position: "absolute", top: 238, right: 20, width: 300 }} />}
      <Audio src={staticFile("lk/voice.wav")} />
      <Audio src={staticFile("music/miracle.mp3")} volume={music} />
      <Sequence from={0}><Audio src={staticFile("gcp/boom.wav")} volume={0.55} /></Sequence>
      {[B1[0], B4[0], B3[0], hookEnd].map((t, i) => <Sequence key={i} from={Math.max(0, t - 4)}><Audio src={staticFile("gcp/whoosh.wav")} volume={0.32} /></Sequence>)}
    </AbsoluteFill>
  );
};
