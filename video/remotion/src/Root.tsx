import React from "react";
import { AbsoluteFill, Composition, Sequence } from "remotion";
import { loadFxFonts } from "./kien/fonts";
import { KeywordStack, NumberRoll, CtaLock, TypeOn } from "./kien/TextFx";
import { FloatCard, CardGrid } from "./kien/BrollFx";
import { MarvelTitle } from "./kien/MarvelTitle";
import { Letterbox } from "./kien/Letterbox";
import { MapDemo } from "./MapDemo";
import { GamudaCP, GAMUDA_FRAMES } from "./GamudaCP";
import { ProjectFly, projectFrames } from "./masterise/ProjectFly";
import { GC, OP, EP, SG, GC_KN } from "./masterise/configs";
import { SG3, SG3_FRAMES } from "./masterise/SG3";
import { SG4, SG4_FRAMES } from "./masterise/SG4";
import { LakesideDen, LK_FRAMES } from "./lk/LakesideDen";
import { TheGrand, TG_FRAMES } from "./can/TheGrand";
import { NinhGiap, NG_FRAMES } from "./ng/NinhGiap";

loadFxFonts();

// Demo 10s dọc 1080×1920 gồm các hiệu ứng của skill edit-video-marvel.
const KienDemo: React.FC = () => (
  <AbsoluteFill style={{ background: "#1f2b22" }}>
    <Sequence durationInFrames={60}>
      <FloatCard src="demo-card.png">
        <div style={{ position: "absolute", top: 380, left: 90, right: 90 }}>
          <TypeOn text="Chỉ vỏn vẹn" dur={60} />
          <div style={{ textAlign: "right" }}>
            <NumberRoll value="604" />
          </div>
        </div>
      </FloatCard>
    </Sequence>
    <Sequence from={60} durationInFrames={60}>
      <KeywordStack kicker="ECO RETREAT" keyword="BIỆT THỰ" script="Rừng" dur={60} />
    </Sequence>
    <Sequence from={120} durationInFrames={60}>
      <CardGrid
        items={[
          { src: "demo-card.png", label: "Villa đại lộ" },
          { src: "demo-card.png", label: "Villa rừng đơn lập" },
          { src: "demo-card.png", label: "Villa rừng song lập" },
        ]}
      />
    </Sequence>
    <Sequence from={180} durationInFrames={60}>
      <AbsoluteFill style={{ background: "#0B0B0C" }} />
      <MarvelTitle kicker="CHƯƠNG I" lines={["VỊ TRÍ"]} durationFrames={60} />
      <Letterbox durationFrames={60} />
    </Sequence>
    <Sequence from={240} durationInFrames={60}>
      <CtaLock line1="Inbox ngay" bold="nhận layout chi tiết" name="Kiên" script="Biệt thự tầng hầm" sub="đẹp nhất dự án" dur={60} />
    </Sequence>
  </AbsoluteFill>
);

export const Root: React.FC = () => (
  <>
    <Composition id="KienDemo" component={KienDemo} durationInFrames={300} fps={30} width={1080} height={1920} />
    <Composition id="MapDemo" component={MapDemo} durationInFrames={360} fps={30} width={1080} height={1920} />
    <Composition id="NinhGiapChinhSach" component={NinhGiap} durationInFrames={NG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TheGrandHangBai" component={TheGrand} durationInFrames={TG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="GamudaCP" component={GamudaCP} durationInFrames={GAMUDA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HanoiSeasonsGardenV3" component={SG3} durationInFrames={SG3_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="HanoiSeasonsGardenV4" component={SG4} durationInFrames={SG4_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="LakesideDen" component={LakesideDen} durationInFrames={LK_FRAMES} fps={30} width={1080} height={1920} />
    {[["MasteriGrandCoast", GC], ["MasteriGrandCoastKieuNga", GC_KN], ["LumiereOrientPearl", OP], ["LumiereEssencePeak", EP], ["HanoiSeasonsGarden", SG]].map(([id, c]) => (
      <Composition key={id as string} id={id as string} component={() => <ProjectFly c={c as typeof GC} />}
        durationInFrames={projectFrames(c as typeof GC)} fps={30} width={1080} height={1920} />
    ))}
  </>
);
