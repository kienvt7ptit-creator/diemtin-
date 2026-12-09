// Lumière Hanoi Seasons Garden – bản 4 (theo góp ý của Kiên, 12/2026):
// hook chính sách 01/12 lên đầu → mở đầu (10 toà, Nguyễn Trãi) + ảnh phối cảnh → Vành đai 2,5 → tàu điện / ga Thượng Đình
// → quy mô → ảnh tiến độ → loại hình căn (mặt bằng P1/P2) → chốt lại chính sách → CTA.
// Khối tháp 3D tô màu theo phối cảnh: mặt kem sâm-panh, viền trắng, sọc vàng, vương miện vàng.
// Giọng: public/sg4/voice.wav (ElevenLabs "Khai", atempo 1.12). Mốc cảnh B[] lấy từ Whisper.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MapCamera, MapPin, Callout, CamKey, DrawPath, ParcelGlow, Billboard, Prism3D, TraceZone, DipBlack } from "../kien/MapFx";
import { KeywordStack, TypeOn, BlurIn, COLORS } from "../kien/TextFx";
import { NameMark } from "./ProjectFly";
import { SG } from "./configs";

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PHONE = "0983.773.316";

// Mốc đầu mỗi cảnh (giây, theo voice.wav)
const B = [0, 11.52, 17.68, 22.62, 36.43, 43.12, 45.98, 57.05, 78.66];
const END = 81.1, OUTRO = 2.2;
export const SG4_FRAMES = f(END + OUTRO);
const from = (i: number) => (i === 0 ? 0 : f(B[i]) - 3);
const len = (i: number) => (i < B.length - 1 ? from(i + 1) : SG4_FRAMES) - from(i);

// Màu khối tháp theo phối cảnh
const LUX = {
  facade: "#E8DDCB", line: "rgba(255,255,255,.92)", glass: "rgba(122,108,92,.5)", pilaster: "rgba(255,255,255,.4)",
  accent: "rgba(200,156,82,.95)", crown: "#D9AE5B", roof: "#F3EADB", glow: "#FFD98A",
};

const SKY = "linear-gradient(180deg, #8fb8d8 0%, #cfe0e8 22%, #e9e4d6 30%, #3a4a3a 31%)";
const Z13 = { src: "m4/sg_z13.jpg", w: 2560, h: 4096 };
const Z17 = { src: "m4/sg_z17.jpg", w: 3072, h: 5120 };
const S = SG.site;
const CAT_LINH = "M600,3275 L1000,3035 L1810,2525 L2400,2195 L3072,1790";
const VD25 = "M2240,2200 L2230,2300 L2160,2560 L2075,2800 L1985,3150 L1915,3500 L1880,3800";
const ST_THUONG_DINH: [number, number] = [1810, 2525];
const ST_VD3: [number, number] = [1082, 3050];
const ST_NEXT: [number, number] = [2380, 2205];

const Towers: React.FC<{ stagger?: boolean }> = ({ stagger }) => (
  <>{(SG.footprints ?? []).map((t, i) => <Prism3D key={i} pts={t.pts} h={t.h} start={stagger ? 10 + i * 2 : 0} dur={stagger ? 20 : 1} {...LUX} />)}</>
);
const Site: React.FC = () => (
  <>
    <ParcelGlow id="sg4" d={SG.parcel} mapW={Z17.w} mapH={Z17.h} start={0} dur={1} fill="#EAD9BE" fillOpacity={0.22} />
    <Towers />
  </>
);

const Station: React.FC<{ name: string }> = ({ name }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(10,16,28,.85)", border: "2px solid #4CC9F0", borderRadius: 14,
    padding: "8px 16px", whiteSpace: "nowrap", boxShadow: "0 0 14px rgba(76,201,240,.5)" }}>
    <div style={{ width: 30, height: 30, borderRadius: 8, background: "#4CC9F0", color: "#06202b", fontFamily: "Montserrat", fontWeight: 800,
      fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>M</div>
    <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 26, color: "#fff" }}>{name}</div>
  </div>
);

/** Ảnh ngang trên nền mờ dựng sẵn, Ken Burns nhẹ, mờ dần vào. */
const Photo: React.FC<{ n: string; dur: number; top?: number; zoom?: [number, number]; note?: string; fit?: "width" | "cover" }> = ({ n, dur, top = 560, zoom = [1, 1.08], note, fit = "width" }) => {
  const fr = useCurrentFrame();
  const z = interpolate(fr, [0, dur], zoom, cl);
  const op = interpolate(fr, [0, 6], [0, 1], cl);
  return (
    <AbsoluteFill style={{ opacity: op, overflow: "hidden", background: "#000" }}>
      {fit === "cover"
        ? <Img src={staticFile(`sg4/${n}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${z})` }} />
        : <>
          <Img src={staticFile(`sg4/bg_${n}.jpg`)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
          <div style={{ position: "absolute", left: 0, right: 0, top, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,.6)" }}>
            <Img src={staticFile(`sg4/${n}.jpg`)} style={{ width: "100%", display: "block", transform: `scale(${z})` }} />
          </div>
        </>}
      {note && <div style={{ position: "absolute", left: 40, bottom: 470, fontFamily: "Be Vietnam Pro", fontSize: 22, color: "rgba(255,255,255,.85)",
        textShadow: "0 1px 4px #000" }}>{note}</div>}
    </AbsoluteFill>
  );
};

const Big: React.FC<{ text: string; sub?: string; top?: number; size?: number; color?: string; dur: number }> = ({ text, sub, top = 1120, size = 92, color = "#F6DE6E", dur }) => {
  const fr = useCurrentFrame();
  const p = interpolate(fr, [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.5)) });
  const o = interpolate(fr, [dur - 5, dur], [1, 0], cl);
  return (
    <div style={{ position: "absolute", left: 50, right: 150, top, textAlign: "center", opacity: p * o, transform: `scale(${0.85 + 0.15 * p})` }}>
      <div style={{ display: "inline-block", background: "rgba(8,14,24,.82)", border: "3px solid #E9C46A", borderRadius: 22, padding: "18px 30px" }}>
        <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: size, lineHeight: 1.1, color }}>{text}</div>
        {sub && <div style={{ fontFamily: "Be Vietnam Pro", fontWeight: 700, fontSize: 34, color: "#fff", marginTop: 6 }}>{sub}</div>}
      </div>
    </div>
  );
};

// 0. HOOK – chính sách mới 01/12
const H0: React.FC = () => {
  const L = len(0);
  const fr = useCurrentFrame();
  const y = interpolate(fr, [0, L], [0, -150], cl);
  return (
    <AbsoluteFill style={{ background: "#0d2a20", overflow: "hidden" }}>
      <Img src={staticFile("sg4/bg_i45.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <Img src={staticFile("sg4/i45.jpg")} style={{ position: "absolute", left: 0, top: 110, width: 1080, transform: `translateY(${y}px)` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 50%, rgba(0,0,0,.7) 85%)" }} />
      <Sequence durationInFrames={f(4.3)} layout="none"><Big text="SỐC!" sub="Chính sách mới từ 01/12" size={130} dur={f(4.3)} /></Sequence>
      <Sequence from={f(4.3)} durationInFrames={f(4.8)} layout="none"><Big text="CHỈ HƠN 1%/THÁNG" sub="Sở hữu nhà trung tâm · phân khúc cao cấp" size={84} dur={f(4.8)} /></Sequence>
      <Sequence from={f(9.1)} layout="none"><Big text="CHI TIẾT CUỐI VIDEO" size={66} color="#fff" dur={L - f(9.1)} /></Sequence>
    </AbsoluteFill>
  );
};

// 1. Mở đầu – bay vào lõi Nguyễn Trãi, 10 toà + ảnh phối cảnh
const S1: React.FC = () => {
  const L = len(1), cut = f(2.6);
  const k17: CamKey[] = [{ f: 0, x: S[0], y: S[1], zoom: 1.0, tilt: 10 }, { f: cut, x: S[0], y: S[1] - 40, zoom: 1.7, tilt: 48, rotate: -14 }];
  return (
    <>
      <Sequence durationInFrames={cut + 4}>
        <MapCamera background={SKY} src={Z17.src} mapW={Z17.w} mapH={Z17.h} keys={k17}>
          <ParcelGlow id="sg4h" d={SG.parcel} mapW={Z17.w} mapH={Z17.h} start={0} dur={14} fill="#EAD9BE" fillOpacity={0.22} />
          <Towers stagger />
          <Billboard x={S[0]} y={S[1] - 10} lift={200} start={22}><NameMark name={SG.name} line={SG.line} scale={0.5} /></Billboard>
        </MapCamera>
      </Sequence>
      <Sequence from={cut} durationInFrames={f(1.9)}><Photo n="i38" dur={f(1.9)} top={600} /></Sequence>
      <Sequence from={cut + f(1.9)}><Photo n="i40" dur={L - cut - f(1.9)} top={640} /></Sequence>
      <KeywordStack kicker="TRỤC NGUYỄN TRÃI" keyword="10 TOÀ CĂN HỘ" color={COLORS.yellow} dur={L} top={270} sub="Lõi trung tâm Hà Nội · Masterise Homes" />
    </>
  );
};

// 2. Vành đai 2,5
const S2: React.FC = () => {
  const L = len(2), cut = f(3.1);
  const k: CamKey[] = [{ f: 0, x: S[0] + 150, y: S[1] - 50, zoom: 0.62 }, { f: cut, x: S[0] + 200, y: S[1], zoom: 0.78, tilt: 20, rotate: 6 }];
  return (
    <>
      <Sequence durationInFrames={cut + 4}>
        <MapCamera background={SKY} src={Z17.src} mapW={Z17.w} mapH={Z17.h} keys={k}>
          <Site />
          <DrawPath id="vd25" d={VD25} mapW={Z17.w} mapH={Z17.h} start={f(0.2)} dur={f(1.2)} color="#FF9F1C" width={12} fill="none"
            label="VÀNH ĐAI 2,5" labelColor="#FFE0A8" labelSize={40} />
          <TraceZone id="sg4z" d={SG.parcel} mapW={Z17.w} mapH={Z17.h} start={f(1.3)} />
        </MapCamera>
      </Sequence>
      <Sequence from={cut}><Photo n="i41" dur={L - cut} top={640} /></Sequence>
      <KeywordStack kicker="NGAY SÁT" keyword="VÀNH ĐAI 2,5" color={COLORS.yellow} dur={L} top={300} sub="Phố cổ · Hồ Tây · Khu đô thị mới" />
    </>
  );
};

// 3. Ga Thượng Đình 1 phút + Cát Linh – Hà Đông + metro 10
const S3: React.FC = () => {
  const L = len(3), img = f(3.4);
  const k: CamKey[] = [
    { f: img, x: 1700, y: 2650, zoom: 0.55, tilt: 15 },
    { f: f(6.2), x: 1760, y: 2600, zoom: 0.9, tilt: 35, rotate: -8 },
    { f: f(8.9), x: 1700, y: 2700, zoom: 0.6, tilt: 20 },
    { f: L, x: 1950, y: 2750, zoom: 0.62, tilt: 25, rotate: 6 },
  ];
  return (
    <>
      <MapCamera background={SKY} src={Z17.src} mapW={Z17.w} mapH={Z17.h} keys={k}
        overlay={<>
          <Sequence durationInFrames={f(8.9)} layout="none">
            <KeywordStack kicker="ĐANG VẬN HÀNH" keyword="CÁT LINH – HÀ ĐÔNG" color={COLORS.teal} dur={f(8.9)} top={300} sub="Ga Thượng Đình ≈ 1 phút" />
          </Sequence>
          <Sequence from={f(6.3)} durationInFrames={f(2.6)} layout="none">
            <div style={{ position: "absolute", top: 1150, left: 60, right: 160, textAlign: "center" }}>
              <BlurIn dur={f(2.6)}><span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 52, color: "#F6DE6E", textShadow: "0 4px 14px #000" }}>
                Nội Bài · Ocean City ≈ 30 PHÚT</span></BlurIn>
              <div style={{ fontFamily: "Be Vietnam Pro", fontSize: 28, color: "#fff", textShadow: "0 2px 8px #000" }}>qua Vành đai 2,5 và Vành đai 3</div>
            </div>
          </Sequence>
          <Sequence from={f(8.9)} layout="none">
            <KeywordStack kicker="TƯƠNG LAI · DỰ KIẾN 2030" keyword="METRO SỐ 10" color={COLORS.yellow} dur={L - f(8.9)} top={300}
              sub="Tuyến chạy theo Vành đai 2,5" />
          </Sequence>
        </>}>
        <Site />
        <DrawPath id="cl" d={CAT_LINH} mapW={Z17.w} mapH={Z17.h} start={img} dur={f(1.4)} color="#4CC9F0" width={11} fill="none"
          label="TUYẾN 2A CÁT LINH – HÀ ĐÔNG" labelColor="#CDEFFF" labelSize={34} />
        <MapPin x={ST_THUONG_DINH[0]} y={ST_THUONG_DINH[1]} start={img + 20} stem={60}><Station name="Ga Thượng Đình" /></MapPin>
        <MapPin x={ST_VD3[0]} y={ST_VD3[1]} start={img + 34} stem={60}><Station name="Ga Vành Đai 3" /></MapPin>
        <MapPin x={ST_NEXT[0]} y={ST_NEXT[1]} start={img + 46} stem={60}><Station name="Ga Vành Đai 2,5" /></MapPin>
        <Sequence from={f(8.9)} layout="none">
          <DrawPath id="m10" d={VD25} mapW={Z17.w} mapH={Z17.h} start={0} dur={f(1.4)} color="#FF5D8F" width={10} fill="none"
            label="METRO SỐ 10 (QUY HOẠCH)" labelColor="#FFD1E0" labelSize={34} />
        </Sequence>
      </MapCamera>
      <Sequence durationInFrames={img}>
        <AbsoluteFill style={{ opacity: interpolate(useCurrentFrame(), [img - 8, img], [1, 0], cl) }}>
          <Photo n="i42" dur={img} top={640} />
        </AbsoluteFill>
      </Sequence>
    </>
  );
};

// 4. Quy mô – tour tổng mặt bằng
const S4: React.FC = () => {
  const L = len(4);
  const T = SG.planTour!;
  const steps = [
    { at: 0, cam: { x: 600, y: 410, zoom: 0.95 }, zones: [`M232,125 L952,125 L952,720 L232,720 Z`], label: { x: 300, y: 440, small: "Quỹ đất", big: "HƠN 8 HA", dx: 60, dy: -230 } },
    { at: 2.0, cam: { x: 592, y: 430, zoom: 0.95 }, zones: T.steps[0].zones },
    { at: 3.9, cam: { x: 620, y: 380, zoom: 2.0 }, zones: [T.steps[3].zones[0]], label: T.steps[3].label },
    { at: 5.3, cam: { x: 600, y: 580, zoom: 1.6 }, zones: T.steps[4].zones, label: T.steps[4].label },
  ];
  const keys: CamKey[] = steps.flatMap((st, i) => {
    const a = f(st.at), b = i < steps.length - 1 ? f(steps[i + 1].at) : L;
    return [{ f: a, ...st.cam }, { f: Math.max(a + 10, b - 1), ...st.cam, zoom: st.cam.zoom * 1.04 }];
  });
  return (
    <MapCamera src={T.src} mapW={T.w} mapH={T.h} keys={keys}
      overlay={<>
        <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.65) 0%, rgba(0,0,0,0) 26%)" }} />
        <KeywordStack kicker="10 TÒA THÁP" keyword="35 – 46 TẦNG" color={COLORS.yellow} dur={L} top={250} />
      </>}>
      {steps.map((st, i) => {
        const a = f(st.at), b = i < steps.length - 1 ? f(steps[i + 1].at) + 6 : L;
        return (
          <Sequence key={i} from={a} durationInFrames={b - a} layout="none">
            {st.zones.map((z, j) => <TraceZone key={j} id={`s4-${i}-${j}`} d={z} mapW={T.w} mapH={T.h} start={j * 2} />)}
            {st.label && <Callout x={st.label.x} y={st.label.y} start={6} small={st.label.small} big={st.label.big} dx={st.label.dx} dy={st.label.dy} color="#FFD166" />}
          </Sequence>
        );
      })}
    </MapCamera>
  );
};

// 5. Tiến độ thực tế
const S5: React.FC = () => {
  const L = len(5), h = Math.round(L / 2);
  return (
    <>
      <Sequence durationInFrames={h + 3}><Photo n="i43" dur={h + 3} top={600} zoom={[1.0, 1.1]} /></Sequence>
      <Sequence from={h}><Photo n="i44" dur={L - h} top={600} zoom={[1.0, 1.1]} /></Sequence>
      <KeywordStack kicker="TIẾN ĐỘ THỰC TẾ 12/2026" keyword="ĐANG THI CÔNG" color={COLORS.yellow} dur={L} top={290} sub="Thi công đồng loạt · quỹ đất 82.820 m²" />
    </>
  );
};

// 6. Loại hình căn – mặt bằng toà P1/P2 (thông thuỷ)
const PLANS = [
  { n: "mb_1br", k: "1 PHÒNG NGỦ", v: "≈ 48 m²", at: 0 },
  { n: "mb_2br", k: "2 PHÒNG NGỦ", v: "77 – 87 m²", at: 3.1 },
  { n: "mb_2br1", k: "2PN + 1", v: "≈ 100 m²", at: 5.5 },
  { n: "mb_3br1", k: "3PN + 1", v: "131,6 m²", at: 7.5 },
];
const S6: React.FC = () => {
  const L = len(6);
  const fr = useCurrentFrame();
  const cur = PLANS.reduce((acc, p, i) => (fr >= f(p.at) ? i : acc), 0);
  return (
    <AbsoluteFill style={{ background: "#0f2a22", overflow: "hidden" }}>
      <Img src={staticFile("sg4/bg_i40.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      {PLANS.map((p, i) => {
        const a = f(p.at), b = i < PLANS.length - 1 ? f(PLANS[i + 1].at) : L;
        if (fr < a - 1 || fr > b + 6) return null;
        const pin = interpolate(fr - a, [0, 8], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
        const out = i < PLANS.length - 1 ? interpolate(fr - b, [0, 6], [1, 0], cl) : 1;
        return (
          <div key={i} style={{ position: "absolute", left: 100, top: 490, width: 760, opacity: pin * out, transform: `translateX(${(1 - pin) * 80}px) scale(${1 + 0.03 * (fr - a) / (b - a)})`,
            borderRadius: 18, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,.6)", border: "3px solid rgba(233,196,106,.8)" }}>
            <Img src={staticFile(`sg4/${p.n}.jpg`)} style={{ width: "100%", display: "block" }} />
          </div>
        );
      })}
      <KeywordStack kicker="LOẠI HÌNH CĂN HỘ" keyword={PLANS[cur].k} color={COLORS.yellow} dur={L} top={270} />
      <div style={{ position: "absolute", left: 100, width: 760, top: 1345, textAlign: "center" }}>
        <span style={{ display: "inline-block", background: "rgba(8,14,24,.85)", border: "3px solid #E9C46A", borderRadius: 16, padding: "8px 26px",
          fontFamily: "Montserrat", fontWeight: 800, fontSize: 56, color: "#F6DE6E" }}>{PLANS[cur].v} <span style={{ fontSize: 28, color: "#fff" }}>thông thuỷ</span></span>
      </div>
    </AbsoluteFill>
  );
};

// 7. Chốt lại chính sách bán hàng
const POL = [
  { at: 5.1, big: "5%/ĐỢT", small: "≈ hơn 1%/tháng · 50% khi nhận nhà" },
  { at: 10.4, big: "VAY 70% · LS 0%", small: "đến 30/04/2029" },
  { at: 14.3, big: "LS ĐẢM BẢO 7,5%/NĂM", small: "24 tháng tiếp theo" },
  { at: 17.1, big: "CK 13% · PQL 48 THÁNG", small: "thanh toán sớm · hỗ trợ phí quản lý" },
];
const S7: React.FC = () => {
  const L = len(7);
  const fr = useCurrentFrame();
  const y = interpolate(fr, [0, f(5)], [0, -150], { ...cl, easing: Easing.inOut(Easing.cubic) });
  const dim = interpolate(fr, [f(4.6), f(5.2)], [0, 1], cl);
  return (
    <AbsoluteFill style={{ background: "#0d2a20", overflow: "hidden" }}>
      <Img src={staticFile("sg4/bg_i45.jpg")} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
      <Img src={staticFile("sg4/i45.jpg")} style={{ position: "absolute", left: 0, top: 110, width: 1080, transform: `translateY(${y}px)` }} />
      <AbsoluteFill style={{ background: `rgba(4,16,12,${0.45 + 0.4 * dim})` }} />
      <KeywordStack kicker="01/12/2026 – 31/03/2027" keyword="CHÍNH SÁCH MỚI" color={COLORS.yellow} dur={L} top={270} sub="The Bloom · Tòa L1 & L2" />
      <div style={{ position: "absolute", left: 50, width: 860, top: 690 }}>
        {POL.map((it, i) => {
          const p = interpolate(fr - f(it.at), [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.3)) });
          if (p <= 0) return null;
          return (
            <div key={i} style={{ marginBottom: 14, opacity: p, transform: `translateX(${(1 - p) * -80}px)`, background: "rgba(8,14,24,.85)",
              border: "2px solid rgba(233,196,106,.85)", borderRadius: 16, padding: "12px 24px" }}>
              <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 50, color: "#F6DE6E", lineHeight: 1.15 }}>{it.big}</div>
              <div style={{ fontFamily: "Be Vietnam Pro", fontWeight: 600, fontSize: 30, color: "#fff" }}>{it.small}</div>
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 50, width: 860, top: 1400, textAlign: "center", fontFamily: "Be Vietnam Pro", fontSize: 22,
        color: "rgba(255,255,255,.85)", opacity: dim }}>Theo chính sách bán hàng của chủ đầu tư tại thời điểm giao dịch</div>
    </AbsoluteFill>
  );
};

// 8. CTA
const S8: React.FC = () => {
  const L = len(8);
  const fr = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={staticFile("sg4/i39.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.05 + 0.06 * fr / L})`, filter: "brightness(.6)" }} />
      <div style={{ position: "absolute", top: 760, left: 60, right: 60, textAlign: "center" }}>
        <TypeOn text="Nhận bảng giá & chính sách mới nhất" dur={600} style={{ fontSize: 40 }} />
        <div><BlurIn start={10} dur={600}><span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 104, color: "#F6DE6E",
          textShadow: "0 6px 22px rgba(0,0,0,.6)", lineHeight: 1.3 }}>{PHONE}</span></BlurIn></div>
      </div>
    </AbsoluteFill>
  );
};

const SCENES = [H0, S1, S2, S3, S4, S5, S6, S7, S8];

const Marquee: React.FC = () => {
  const fr = useCurrentFrame();
  const x = ((fr * 6) % 1600) - 520;
  return <div style={{ position: "absolute", top: 935, left: x, whiteSpace: "nowrap", fontFamily: "Montserrat", fontWeight: 700, fontSize: 52,
    color: "rgba(255,255,255,0.22)", letterSpacing: "0.04em", pointerEvents: "none" }}>{PHONE}</div>;
};

export const SG4: React.FC = () => {
  const total = SG4_FRAMES;
  const pad = (fr: number) => interpolate(fr, [0, 12, total - f(OUTRO), total - f(OUTRO) + 10, total - 20, total], [0, 0.14, 0.14, 0.36, 0.36, 0], cl);
  const SFX = [
    { at: 0.05, src: "gcp/boom.wav", vol: 0.8 }, { at: 4.3, src: "gcp/pop.wav", vol: 0.6 },
    ...B.slice(1).map((s) => ({ at: s - 0.15, src: "gcp/whoosh.wav", vol: 0.42 })),
    ...POL.map((p) => ({ at: B[7] + p.at, src: "gcp/pop.wav", vol: 0.5 })),
    { at: B[8] + 0.3, src: "gcp/boom.wav", vol: 0.75 },
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SCENES.map((Sc, i) => <Sequence key={i} from={from(i)} durationInFrames={len(i)}><Sc /></Sequence>)}
      {[1, 4, 5, 7, 8].map((i) => <Sequence key={`d${i}`} from={from(i) - 3} durationInFrames={6}><DipBlack len={6} /></Sequence>)}
      <Marquee />
      <Img src={staticFile("gcp/logo.png")} style={{ position: "absolute", top: 70, right: 24, width: 400 }} />
      <div style={{ position: "absolute", right: 22, bottom: 18, maxWidth: 760, textAlign: "right", fontFamily: "Be Vietnam Pro",
        fontSize: 18, lineHeight: 1.35, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,.85)" }}>
        Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics · Tuyến đường, nhà ga, khối nhà: minh hoạ<br />
        Hình ảnh phối cảnh, mặt bằng mang tính minh hoạ · Nguồn: Masterise Homes
      </div>
      <Audio src={staticFile("sg4/voice.wav")} />
      {SFX.map((s, i) => <Sequence key={`x${i}`} from={f(s.at)}><Audio src={staticFile(s.src)} volume={s.vol} /></Sequence>)}
      <Audio src={staticFile("gcp/pad.wav")} volume={pad} />
    </AbsoluteFill>
  );
};
