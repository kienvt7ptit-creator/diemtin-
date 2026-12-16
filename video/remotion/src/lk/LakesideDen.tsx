// Kiên – "Ai nói Masteri Lakeside không có đèn?" (TikTok, talking-head kiểu A)
// Nguồn: public/lk/src.mp4 (đã grade da), voice.wav = các đoạn đã cắt khoảng lặng + atempo 1.1.
// Câu hook nói 2 lần: lần 2 punch-in A-roll x2 (Kiên yêu cầu). B-roll: ảnh vệ tinh OCP1, flycam, bản vẽ đèn mặt đứng, ảnh Orient Pearl. Hook đỏ đầu video, phụ đề ở ngực (dưới cằm).
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { KeywordStack, COLORS } from "../kien/TextFx";

const FPS = 30;
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const RATE = 1.1;
// Các đoạn giữ lại trong nguồn (giây) – trùng với voice.wav
const P = [{ a: 0.85, b: 4.95 }, { a: 5.35, b: 8.12 }, { a: 8.62, b: 21.62 }, { a: 22.3, b: 38.6 }];
// Sau câu hook lần 2: dừng hình + tiếng meme "cay thế nhờ" (GAP giây)
const GAP = 1.75;
const segStart = (i: number) => P.slice(0, i).reduce((s, x) => s + (x.b - x.a), 0) / RATE + (i >= 1 ? GAP : 0);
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

// Hook trên đầu – chữ trắng đậm + khối vàng, lần 2 (second2) đập lại mạnh hơn
const Hook: React.FC<{ dur: number; second: number; second2: number }> = ({ dur, second, second2 }) => {
  const fr = useCurrentFrame();
  const punch = (t: number, k = 2.0) => interpolate(t, [0, 5, 9], [k, 0.96, 1], { ...cl, easing: Easing.out(Easing.cubic) });
  const a = punch(fr), b = punch(fr - second);
  const again = fr >= second2 ? punch(fr - second2, 1.5) : 1;
  const oa = interpolate(fr, [0, 2], [0, 1], cl), ob = interpolate(fr - second, [0, 2], [0, 1], cl);
  const out = interpolate(fr, [dur - 6, dur], [1, 0], cl);
  const shadow = "0 4px 10px rgba(0,0,0,.55), 0 10px 40px rgba(0,0,0,.45)";
  return (
    <div style={{ position: "absolute", top: 250, left: 30, width: 900, textAlign: "center", opacity: out, transform: `scale(${again})`, transformOrigin: "50% 40%" }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 56, letterSpacing: 12, color: "#fff", textShadow: shadow, opacity: oa }}>AI NÓI</div>
      <div style={{ fontFamily: "Montserrat", fontWeight: 900, fontSize: 168, lineHeight: 1, letterSpacing: -2, color: "#fff", textShadow: shadow,
        opacity: oa, transform: `scale(${a})` }}>LAKESIDE</div>
      <div style={{ marginTop: 14, opacity: ob, transform: `scale(${b}) rotate(-2deg)` }}>
        <span style={{ display: "inline-block", background: "#FFD60A", color: "#111", fontFamily: "Montserrat", fontWeight: 900, fontSize: 84,
          lineHeight: 1, padding: "14px 30px 16px", borderRadius: 14, boxShadow: "0 10px 30px rgba(0,0,0,.45)", whiteSpace: "nowrap" }}>KHÔNG CÓ ĐÈN?</span>
      </div>
    </div>
  );
};

// B-roll – ảnh vệ tinh Vinhomes Ocean Park 1, zoom chậm vào hồ
const Sat: React.FC<{ len: number }> = ({ len }) => {
  const fr = useCurrentFrame();
  const z = interpolate(fr, [0, len], [1.15, 1.75], { ...cl, easing: Easing.inOut(Easing.sin) });
  return (
    <AbsoluteFill style={{ opacity: interpolate(fr, [0, 6, len - 5, len], [0, 1, 1, 0], cl), background: "#000", overflow: "hidden" }}>
      <Img src={staticFile("m4/op_z17.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover",
        transformOrigin: "66% 68%", transform: `scale(${z})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.6) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,.5) 78%)" }} />
      <KeywordStack kicker="VINHOMES" keyword="OCEAN PARK 1" color={COLORS.yellow} dur={len} top={260} sub="Gia Lâm · Hà Nội" />
    </AbsoluteFill>
  );
};

const fadeIn = (fr: number) => interpolate(fr, [0, 6], [0, 1], cl);

// B-roll thu nhỏ thành khung trên đầu (không che mặt) – bắt đầu từ full màn hình rồi co lại trong 9 khung
const INSET = { left: 230, top: 240, w: 620, h: 350 };
const Inset: React.FC<{ len: number; label: string; h?: number; pop?: boolean; children: React.ReactNode }> = ({ len, label, h = INSET.h, pop, children }) => {
  const w = Math.round(h * 16 / 9), left = (1080 - w) / 2;
  const fr = useCurrentFrame();
  const k = pop ? 1 : interpolate(fr, [0, 9], [0, 1], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const pin = pop ? interpolate(fr, [0, 7], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.6)) }) : 1;
  const L = (a: number, b: number) => a + (b - a) * k;
  const out = interpolate(fr, [len - 6, len], [1, 0], cl);
  const pill = interpolate(fr, [pop ? 4 : 8, pop ? 10 : 14], [0, 1], cl) * out;
  return (
    <>
      <div style={{ position: "absolute", left: L(0, left), top: L(0, INSET.top), width: L(1080, w), height: L(1920, h), overflow: "hidden",
        borderRadius: L(0, 22), border: `${L(0, 5)}px solid #fff`, boxShadow: `0 18px 50px rgba(0,0,0,${0.55 * k})`, opacity: out * Math.min(1, pin * 1.5),
        transform: `scale(${interpolate(fr, [len - 6, len], [1, 0.9], cl) * (0.6 + 0.4 * pin)})`, background: "#000" }}>
        {children}
      </div>
      <div style={{ position: "absolute", left, width: w, top: INSET.top + h - 62, textAlign: "center", opacity: pill }}>
        <span style={{ background: "#FFD60A", color: "#111", fontFamily: "Montserrat", fontWeight: 900, fontSize: 34, padding: "8px 22px", borderRadius: 10,
          boxShadow: "0 6px 16px rgba(0,0,0,.45)" }}>{label}</span>
      </div>
    </>
  );
};
const fill: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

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

// Meme lúc dừng hình: ảnh Độ Mixi bật lên trên đầu (không che mắt/miệng)
const MemeCard: React.FC = () => {
  const fr = useCurrentFrame();
  const k = interpolate(fr, [1, 7], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.8)) });
  return (
    <div style={{ position: "absolute", left: 175, top: 250, width: 730, transform: `scale(${k}) rotate(-4deg)`, opacity: Math.min(1, k * 2) }}>
      <Img src={staticFile("lk/mixi.png")} style={{ width: "100%", display: "block", border: "8px solid #fff", borderRadius: 16, boxShadow: "0 18px 50px rgba(0,0,0,.6)" }} />
    </div>
  );
};

export const LakesideDen: React.FC = () => {
  const fr = useCurrentFrame();
  const hookEnd = O(4.95);
  const G = Math.round(GAP * FPS);
  // Che kín chỉ ở đoạn nguồn có B-roll/chữ dính sẵn; hết đoạn thì co lại thành khung trên đầu
  const B1 = [O(8.62), O(11.06)], B2 = [O(12.95), O(21.62)], B3 = [O(26.95), O(32.45)];
  const I1 = [B1[1] - 2, O(12.95)], I4 = [O(22.3) + 4, O(26.95)], I3 = [B3[1] - 2, O(35.4)];
  const music = interpolate(fr, [0, 10, LK_FRAMES - 30, LK_FRAMES], [0, 0.07, 0.07, 0], cl);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {P.map((p, i) => (
        <Sequence key={i} from={Math.round(segStart(i) * FPS)} durationInFrames={Math.round(((p.b - p.a) / RATE) * FPS) + 1}>
          {i === 0 ? (
            <AbsoluteFill style={{ transformOrigin: "52% 36%", transform: `scale(${interpolate(fr, [O(3.82), O(3.82) + 3], [1, 1.5], { ...cl, easing: Easing.out(Easing.cubic) })})` }}>
              <OffthreadVideo src={staticFile("lk/src_clean.mp4")} startFrom={Math.round(p.a * FPS)} playbackRate={RATE} muted />
            </AbsoluteFill>
          ) : <OffthreadVideo src={staticFile("lk/src_clean.mp4")} startFrom={Math.round(p.a * FPS)} playbackRate={RATE} muted />}
        </Sequence>
      ))}
      <Sequence from={B1[0]} durationInFrames={B1[1] - B1[0]}><Sat len={B1[1] - B1[0]} /></Sequence>
      <Sequence from={I1[0]} durationInFrames={I1[1] - I1[0]}><Inset len={I1[1] - I1[0]} label="OCEAN PARK 1">
        <Img src={staticFile("m4/op_z17.jpg")} style={{ ...fill, transformOrigin: "66% 68%", transform: "scale(1.75)" }} /></Inset></Sequence>
      <Sequence from={I4[0]} durationInFrames={I4[1] - I4[0]}><Inset len={I4[1] - I4[0]} pop label="OCP1 ĐANG THỬ ĐÈN">
        <OffthreadVideo src={staticFile("lk/aerial.mp4")} startFrom={120} muted style={fill} /></Inset></Sequence>
      <Sequence from={I3[0]} durationInFrames={I3[1] - I3[0]}><Inset len={I3[1] - I3[0]} h={290} label="LUMIÈRE ORIENT PEARL">
        <Img src={staticFile("m4/op_img3.jpg")} style={fill} /></Inset></Sequence>
      <Sequence from={B2[0]} durationInFrames={B2[1] - B2[0]}><Drawing len={B2[1] - B2[0]} chipAt={O(18.16) - B2[0]} /></Sequence>
      <Sequence from={B3[0]} durationInFrames={B3[1] - B3[0]}><Pearl len={B3[1] - B3[0]} /></Sequence>
      <Sequence from={hookEnd} durationInFrames={G}>
        <AbsoluteFill style={{ transformOrigin: "52% 36%", transform: `scale(${interpolate(fr - hookEnd, [0, 2, 5], [1.5, 1.78, 1.7], { ...cl, easing: Easing.out(Easing.cubic) })})` }}>
          <Img src={staticFile("lk/freeze.jpg")} style={{ width: "100%", height: "100%", filter: "grayscale(1) contrast(1.15)" }} />
        </AbsoluteFill>
        <MemeCard />
      </Sequence>
      <Sequence from={hookEnd + 1}><Audio src={staticFile("lk/cay.wav")} volume={0.7} /></Sequence>
      <Sequence durationInFrames={hookEnd + 3}><Hook dur={hookEnd + 3} second={O(3.02)} second2={O(3.82)} /></Sequence>
      <Sequence durationInFrames={hookEnd}><Audio src={staticFile("lk/voice.wav")} /></Sequence>
      <Sequence from={hookEnd + G}><Audio src={staticFile("lk/voice.wav")} startFrom={hookEnd} /></Sequence>
      <Audio src={staticFile("music/miracle.mp3")} volume={music} />
      <Sequence from={0}><Audio src={staticFile("gcp/boom.wav")} volume={0.55} /></Sequence>
      <Sequence from={O(3.82)}><Audio src={staticFile("gcp/boom.wav")} volume={0.6} /></Sequence>
      {[B1[0], I4[0], B3[0], hookEnd + G].map((t, i) => <Sequence key={i} from={Math.max(0, t - 4)}><Audio src={staticFile("gcp/whoosh.wav")} volume={0.32} /></Sequence>)}
    </AbsoluteFill>
  );
};
