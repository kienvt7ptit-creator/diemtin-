// Lumière Hanoi Seasons Garden – bản 3 (theo góp ý của Kiên):
// nhịp liền (không khoảng nghỉ dài), Vành đai 2,5, tàu điện Cát Linh – Hà Đông + metro số 10,
// loại hình căn hộ, chính sách, giọng Kiên (Voicestudio), SĐT 0983.773.316, logo Kiên Bán Nhà góc phải.
// Voice: public/m4/sg3_s1.wav … sg3_s7.wav (mỗi file một câu trong kịch bản). Đặt DUR đúng thời lượng file.
import React from "react";
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { MapCamera, MapPin, Callout, CamKey, DrawPath, ParcelGlow, Billboard, Prism3D, TraceZone, DipBlack } from "../kien/MapFx";
import { KeywordStack, TypeOn, BlurIn, COLORS } from "../kien/TextFx";
import { Badge, NameMark, Dim, CenterHook, FlyCard } from "./ProjectFly";
import { SG } from "./configs";

const FPS = 30;
const f = (s: number) => Math.round(s * FPS);
const cl = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const PHONE = "0983.773.316";

// Thời lượng từng câu (giây) – cập nhật theo file giọng thật.
export const DUR = [6.18, 6.21, 19.26, 7.58, 9.68, 6.67, 6.24];
const LEAD = 0.15, GAP = 0.12, OUTRO = 2.2;
const starts: number[] = [];
{
  let t = LEAD;
  for (const d of DUR) { starts.push(t); t += d + GAP; }
}
export const SG3_FRAMES = f(starts[6] + DUR[6] + OUTRO);
const from = (i: number) => (i === 0 ? 0 : f(starts[i]) - 3);
const len = (i: number) => (i < 6 ? from(i + 1) : SG3_FRAMES) - from(i);

const SKY = "linear-gradient(180deg, #8fb8d8 0%, #cfe0e8 22%, #e9e4d6 30%, #3a4a3a 31%)";
const Z13 = { src: "m4/sg_z13.jpg", w: 2560, h: 4096 };
const Z17 = { src: "m4/sg_z17.jpg", w: 3072, h: 5120 };
const S = SG.site;
// Toạ độ dò trên ảnh vệ tinh z17 (minh hoạ)
const CAT_LINH = "M600,3275 L1000,3035 L1810,2525 L2400,2195 L3072,1790";
const VD25 = "M2240,2200 L2230,2300 L2160,2560 L2075,2800 L1985,3150 L1915,3500 L1880,3800";
const ST_THUONG_DINH: [number, number] = [1810, 2525];
const ST_VD3: [number, number] = [1082, 3050];
const ST_NEXT: [number, number] = [2380, 2205];

const Site: React.FC<{ logo?: boolean }> = ({ logo }) => (
  <>
    <ParcelGlow id="sg3" d={SG.parcel} mapW={Z17.w} mapH={Z17.h} start={0} dur={1} />
    {(SG.footprints ?? []).map((t, i) => <Prism3D key={i} pts={t.pts} h={t.h} start={0} dur={1} />)}
    {logo && <Billboard x={S[0]} y={S[1] - 10} lift={200} start={0}><NameMark name={SG.name} line={SG.line} scale={0.5} /></Billboard>}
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

// 1. Hook – lao từ cấp thành phố vào lõi Nguyễn Trãi
const S1: React.FC = () => {
  const L = len(0), cut = f(2.0);
  const k13: CamKey[] = [{ f: 0, x: SG.p13[0] + 120, y: SG.p13[1] - 200, zoom: 0.55 }, { f: cut, x: SG.p13[0], y: SG.p13[1], zoom: 3.2 }];
  const k17: CamKey[] = [{ f: 0, x: S[0], y: S[1], zoom: 1.0, tilt: 10 }, { f: L - cut, x: S[0], y: S[1] - 40, zoom: 1.7, tilt: 48, rotate: -14 }];
  return (
    <>
      <Sequence durationInFrames={cut}><MapCamera src={Z13.src} mapW={Z13.w} mapH={Z13.h} keys={k13} /></Sequence>
      <Sequence from={cut}>
        <MapCamera background={SKY} src={Z17.src} mapW={Z17.w} mapH={Z17.h} keys={k17}>
          <ParcelGlow id="sg3h" d={SG.parcel} mapW={Z17.w} mapH={Z17.h} start={2} dur={18} />
          {(SG.footprints ?? []).map((t, i) => <Prism3D key={i} pts={t.pts} h={t.h} start={10 + i * 2} dur={20} />)}
          <Billboard x={S[0]} y={S[1] - 10} lift={200} start={26}><NameMark name={SG.name} line={SG.line} scale={0.5} /></Billboard>
        </MapCamera>
      </Sequence>
      <Sequence durationInFrames={cut} layout="none"><CenterHook a="LÕI TRUNG TÂM" b="HÀ NỘI" dur={cut} /></Sequence>
    </>
  );
};

// 2. Vành đai 2,5 – trục kết nối mọi khu vực
const S2: React.FC = () => {
  const L = len(1);
  const k: CamKey[] = [{ f: 0, x: S[0] + 150, y: S[1] - 50, zoom: 0.62 }, { f: L, x: S[0] + 200, y: S[1], zoom: 0.78, tilt: 20, rotate: 6 }];
  return (
    <MapCamera background={SKY} src={Z17.src} mapW={Z17.w} mapH={Z17.h} keys={k}
      overlay={<KeywordStack kicker="NGAY SÁT" keyword="VÀNH ĐAI 2,5" color={COLORS.yellow} dur={L} top={300}
        sub="Phố cổ · Hồ Tây · Khu đô thị mới" />}>
      <Site />
      <DrawPath id="vd25" d={VD25} mapW={Z17.w} mapH={Z17.h} start={f(0.3)} dur={f(1.3)} color="#FF9F1C" width={12} fill="none"
        label="VÀNH ĐAI 2,5" labelColor="#FFE0A8" labelSize={40} />
      <TraceZone id="sg3z" d={SG.parcel} mapW={Z17.w} mapH={Z17.h} start={f(1.6)} />
    </MapCamera>
  );
};

// 3. Tàu điện Cát Linh – Hà Đông đang vận hành + metro số 10 tương lai
const S3: React.FC = () => {
  const L = len(2);
  const k: CamKey[] = [
    { f: 0, x: 1700, y: 2650, zoom: 0.55, tilt: 15 },
    { f: f(5), x: 1760, y: 2600, zoom: 0.9, tilt: 35, rotate: -8 },
    { f: f(11.2), x: 1700, y: 2700, zoom: 0.6, tilt: 20 },
    { f: L, x: 1950, y: 2750, zoom: 0.62, tilt: 25, rotate: 6 },
  ];
  return (
    <MapCamera background={SKY} src={Z17.src} mapW={Z17.w} mapH={Z17.h} keys={k}
      overlay={<>
        <Sequence durationInFrames={f(11.1)} layout="none">
          <KeywordStack kicker="ĐANG VẬN HÀNH" keyword="CÁT LINH – HÀ ĐÔNG" color={COLORS.teal} dur={f(11.1)} top={300} sub="Tàu điện trên cao chạy dọc Nguyễn Trãi" />
        </Sequence>
        <Sequence from={f(6.3)} durationInFrames={f(4.8)} layout="none">
          <div style={{ position: "absolute", top: 1150, left: 60, right: 60, textAlign: "center" }}>
            <BlurIn dur={f(4.8)}><span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 54, color: "#F6DE6E", textShadow: "0 4px 14px #000" }}>
              Nội Bài · Ocean City ≈ 30 PHÚT</span></BlurIn>
            <div style={{ fontFamily: "Be Vietnam Pro", fontSize: 28, color: "#fff", textShadow: "0 2px 8px #000" }}>qua Vành đai 2,5 và Vành đai 3</div>
          </div>
        </Sequence>
        <Sequence from={f(11.2)} layout="none">
          <KeywordStack kicker="TƯƠNG LAI · DỰ KIẾN 2030" keyword="METRO SỐ 10" color={COLORS.yellow} dur={L - f(11.2)} top={300}
            sub="Tuyến vành đai chạy theo Vành đai 2,5" />
        </Sequence>
      </>}>
      <Site />
      <DrawPath id="cl" d={CAT_LINH} mapW={Z17.w} mapH={Z17.h} start={f(0.3)} dur={f(1.6)} color="#4CC9F0" width={11} fill="none"
        label="TUYẾN 2A CÁT LINH – HÀ ĐÔNG" labelColor="#CDEFFF" labelSize={34} />
      <MapPin x={ST_THUONG_DINH[0]} y={ST_THUONG_DINH[1]} start={f(2.0)} stem={60}><Station name="Ga Thượng Đình" /></MapPin>
      <MapPin x={ST_VD3[0]} y={ST_VD3[1]} start={f(2.6)} stem={60}><Station name="Ga Vành Đai 3" /></MapPin>
      <MapPin x={ST_NEXT[0]} y={ST_NEXT[1]} start={f(3.1)} stem={60}><Station name="Ga Vành Đai 2,5" /></MapPin>
      <Sequence from={f(11.2)} layout="none">
        <DrawPath id="m10" d={VD25} mapW={Z17.w} mapH={Z17.h} start={0} dur={f(1.4)} color="#FF5D8F" width={10} fill="none"
          label="METRO SỐ 10 (QUY HOẠCH)" labelColor="#FFD1E0" labelSize={34} />
      </Sequence>
    </MapCamera>
  );
};

// 4. Quy mô – tour tổng mặt bằng (khoanh viền chạy)
const S4: React.FC = () => {
  const L = len(3);
  const T = SG.planTour!;
  const steps = [
    { at: 0, cam: { x: 600, y: 410, zoom: 0.95 }, zones: [`M232,125 L952,125 L952,720 L232,720 Z`], label: { x: 300, y: 440, small: "Quỹ đất", big: "HƠN 8 HA", dx: 60, dy: -230 } },
    { at: 2.4, cam: { x: 592, y: 430, zoom: 0.95 }, zones: T.steps[0].zones },
    { at: 4.6, cam: { x: 620, y: 380, zoom: 2.0 }, zones: [T.steps[3].zones[0]], label: T.steps[3].label },
    { at: 6.6, cam: { x: 600, y: 580, zoom: 1.6 }, zones: T.steps[4].zones, label: T.steps[4].label },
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

// 5. Loại hình căn hộ
const UNITS = [
  { k: "STUDIO", v: "từ 30 m²" },
  { k: "1 – 4 PHÒNG NGỦ", v: "đến 140 m²" },
  { k: "DUPLEX", v: "thông tầng" },
  { k: "PENTHOUSE", v: "tầng cao" },
];
const S5: React.FC = () => {
  const L = len(4);
  const fr = useCurrentFrame();
  const zoom = 1.06 + 0.08 * (fr / L);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={staticFile("m4/sg_hd_12.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.7) 0%, rgba(0,0,0,.15) 35%, rgba(0,0,0,.75) 100%)" }} />
      <KeywordStack kicker="LOẠI HÌNH CĂN HỘ" keyword="ĐA DẠNG" color={COLORS.yellow} dur={L} top={280} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 900 }}>
        {UNITS.map((u, i) => {
          const p = interpolate(fr - f(0.6) - i * f(1.4), [0, 9], [0, 1], { ...cl, easing: Easing.out(Easing.cubic) });
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18, opacity: p,
              transform: `translateX(${(1 - p) * -90}px)`, background: "rgba(10,16,28,.78)", border: "2px solid rgba(233,196,106,.75)",
              borderRadius: 16, padding: "16px 26px" }}>
              <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 46, color: "#fff" }}>{u.k}</div>
              <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 40, color: "#F6DE6E" }}>{u.v}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 6. Ưu đãi
const S6: React.FC = () => {
  const L = len(5);
  const fr = useCurrentFrame();
  const items = [
    { big: "7,5%", small: "Trần lãi suất – không lo lãi suất tăng", sub: "lên tới 5 năm" },
    { big: "48 THÁNG", small: "Miễn phí quản lý", sub: "" },
  ];
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Img src={staticFile("m4/sg_hd_15.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.08 + 0.06 * fr / L})`, filter: "brightness(.55)" }} />
      <KeywordStack kicker="ƯU ĐÃI" keyword="CHƯA TỪNG CÓ" color={COLORS.yellow} dur={L} top={300} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 820 }}>
        {items.map((it, i) => {
          const p = interpolate(fr - f(0.5) - i * f(2.6), [0, 10], [0, 1], { ...cl, easing: Easing.out(Easing.back(1.4)) });
          return (
            <div key={i} style={{ textAlign: "center", marginBottom: 40, opacity: p, transform: `scale(${0.8 + 0.2 * p})`,
              background: "rgba(10,16,28,.78)", border: "3px solid #E9C46A", borderRadius: 22, padding: "22px 20px" }}>
              <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 120, lineHeight: 1.15, color: "#F6DE6E" }}>{it.big}</div>
              <div style={{ fontFamily: "Be Vietnam Pro", fontWeight: 700, fontSize: 38, color: "#fff" }}>{it.small}</div>
              {it.sub && <div style={{ fontFamily: "Great Vibes", fontSize: 60, color: "#fff" }}>{it.sub}</div>}
            </div>
          );
        })}
      </div>
      <div style={{ position: "absolute", left: 60, right: 60, top: 1360, textAlign: "center", fontFamily: "Be Vietnam Pro", fontSize: 22,
        color: "rgba(255,255,255,.8)" }}>Theo chính sách bán hàng của chủ đầu tư tại thời điểm giao dịch</div>
    </AbsoluteFill>
  );
};

// 7. The Bloom – 2 toà đầu tiên + CTA
const S7: React.FC = () => {
  const L = len(6);
  const T = SG.planTour!;
  const k: CamKey[] = [{ f: 0, x: 780, y: 230, zoom: 1.7 }, { f: L, x: 780, y: 230, zoom: 2.0 }];
  return (
    <MapCamera src={T.src} mapW={T.w} mapH={T.h} keys={k}
      overlay={<>
        <Dim to={0.5} at={f(2.6)} />
        <Sequence durationInFrames={f(2.8)} layout="none">
          <KeywordStack kicker="ĐÃ RA HÀNG" keyword="THE BLOOM" color={COLORS.teal} dur={f(2.8)} top={300} sub="2 tòa đầu tiên · L1 · L2" />
        </Sequence>
        <Sequence from={f(2.8)} layout="none">
          <div style={{ position: "absolute", top: 820, left: 60, right: 60, textAlign: "center" }}>
            <TypeOn text="Nhận bảng giá & chính sách mới nhất" dur={600} style={{ fontSize: 40 }} />
            <div><BlurIn start={10} dur={600}><span style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 104, color: "#F6DE6E",
              textShadow: "0 6px 22px rgba(0,0,0,.6)", lineHeight: 1.3 }}>{PHONE}</span></BlurIn></div>
          </div>
        </Sequence>
      </>}>
      <TraceZone id="bloom" d={T.steps[2].zones[0]} mapW={T.w} mapH={T.h} start={4} />
      <TraceZone id="bloom2" d={T.steps[2].zones[1]} mapW={T.w} mapH={T.h} start={8} />
    </MapCamera>
  );
};

const SCENES = [S1, S2, S3, S4, S5, S6, S7];

const Marquee: React.FC = () => {
  const fr = useCurrentFrame();
  const x = ((fr * 6) % 1600) - 520;
  return <div style={{ position: "absolute", top: 935, left: x, whiteSpace: "nowrap", fontFamily: "Montserrat", fontWeight: 700, fontSize: 52,
    color: "rgba(255,255,255,0.22)", letterSpacing: "0.04em", pointerEvents: "none" }}>{PHONE}</div>;
};

export const SG3: React.FC = () => {
  const total = SG3_FRAMES;
  const pad = (fr: number) => interpolate(fr, [0, 12, total - f(OUTRO), total - f(OUTRO) + 10, total - 20, total], [0, 0.16, 0.16, 0.38, 0.38, 0], cl);
  const SFX = [
    { at: 0.05, src: "gcp/whoosh.wav", vol: 0.55 }, { at: 1.9, src: "gcp/whoosh.wav", vol: 0.6 }, { at: 2.2, src: "gcp/boom.wav", vol: 0.8 },
    ...starts.slice(1).map((s) => ({ at: s - 0.15, src: "gcp/whoosh.wav", vol: 0.42 })),
    { at: starts[2] + 2.0, src: "gcp/pop.wav", vol: 0.55 }, { at: starts[2] + 2.6, src: "gcp/pop.wav", vol: 0.55 }, { at: starts[2] + 3.1, src: "gcp/pop.wav", vol: 0.55 },
    { at: starts[5] + 0.5, src: "gcp/boom.wav", vol: 0.7 }, { at: starts[6] + 2.8, src: "gcp/boom.wav", vol: 0.8 },
  ];
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SCENES.map((Sc, i) => <Sequence key={i} from={from(i)} durationInFrames={len(i)}><Sc /></Sequence>)}
      {[1, 3, 4, 5].map((i) => <Sequence key={`d${i}`} from={from(i) - 3} durationInFrames={6}><DipBlack len={6} /></Sequence>)}
      <Marquee />
      {/* Logo Kiên Bán Nhà (bản gốc có số 0983 773 316) – góc phải trên */}
      <Img src={staticFile("gcp/logo.png")} style={{ position: "absolute", top: 70, right: 24, width: 400 }} />
      <div style={{ position: "absolute", right: 22, bottom: 18, maxWidth: 760, textAlign: "right", fontFamily: "Be Vietnam Pro",
        fontSize: 18, lineHeight: 1.35, color: "#fff", textShadow: "0 1px 3px rgba(0,0,0,.85)" }}>
        Ảnh vệ tinh: Esri, Maxar, Earthstar Geographics · Tuyến đường, nhà ga, khối nhà: minh hoạ<br />Phối cảnh, mặt bằng: Masterise Homes
      </div>
      {DUR.map((_, i) => <Sequence key={`vo${i}`} from={f(starts[i])}><Audio src={staticFile(`m4/sg3_s${i + 1}.wav`)} /></Sequence>)}
      {SFX.map((s, i) => <Sequence key={`x${i}`} from={f(s.at)}><Audio src={staticFile(s.src)} volume={s.vol} /></Sequence>)}
      <Audio src={staticFile("gcp/pad.wav")} volume={pad} />
    </AbsoluteFill>
  );
};
