// MusicBed — nhạc nền cho clip bay map theo luật của Kiên:
//  1) Nhạc + bass LUÔN nhỏ hơn giọng (file trong public/music đã cắt bass -6dB @120Hz, chuẩn -20 LUFS).
//  2) Đầu nhỏ → giữa to dần → đoạn kết (CTA) đẩy lên → cuối GẦN NGẮT nhạc (tụt hẳn rồi tắt).
//  3) Khi đang có giọng thì nhạc tự hạ xuống (ducking), khoảng nghỉ giữa câu nhạc nhích lên.
//  4) Hợp beat: dùng snapToBeat() để đặt điểm cắt cảnh / chữ đập vào phách nhạc.
import React from "react";
import { Audio, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export type Track = {
  file: string;      // trong public/, vd "music/the-last-hero.mp3"
  bpm: number;       // nhịp đã đo (xem references/nhac-nen.md)
  firstBeat: number; // giây của phách đầu tiên trong file
  climax: number;    // giây cao trào trong file (dùng để canh vào CTA)
  dur: number;       // độ dài file (s)
};

export const TRACKS: Record<string, Track> = {
  miracle:      { file: "music/miracle.mp3",       bpm: 103.4, firstBeat: 5.97, climax: 102, dur: 125.8 },
  liberation:   { file: "music/liberation.mp3",    bpm: 95.7,  firstBeat: 0.6,  climax: 70,  dur: 134.7 },
  destiny:      { file: "music/destiny.mp3",       bpm: 80.75, firstBeat: 0.39, climax: 55,  dur: 117.2 },
  lastHero:     { file: "music/the-last-hero.mp3", bpm: 95.7,  firstBeat: 1.93, climax: 63.1, dur: 141.1 },
  ascension:    { file: "music/ascension.mp3",     bpm: 99.4,  firstBeat: 8.2,  climax: 45,  dur: 150.5 },
};

/** Chọn điểm bắt đầu trong file sao cho cao trào rơi đúng lúc CTA (giây trong video). */
export const offsetForClimax = (t: Track, ctaAt: number) => Math.max(0, t.climax - ctaAt);

/** Làm tròn một mốc thời gian video (s) về phách gần nhất của nhạc (đã tính offset). */
export const snapToBeat = (sec: number, t: Track, offset = 0, every = 1) => {
  const beat = (60 / t.bpm) * every;
  const inFile = sec + offset - t.firstBeat;
  return Math.round(inFile / beat) * beat + t.firstBeat - offset;
};

type Props = {
  track: Track;
  offset?: number;                   // giây bắt đầu trong file (offsetForClimax)
  voice: { from: number; to: number }[]; // các đoạn có giọng (giây trong video)
  ctaAt: number;                     // giây bắt đầu đoạn kết/CTA
  level?: number;                    // nhân tổng (1 = chuẩn)
};

export const MusicBed: React.FC<Props> = ({ track, offset = 0, voice, ctaAt, level = 1 }) => {
  const { fps, durationInFrames } = useVideoConfig();
  const total = durationInFrames / fps;
  const vol = (fr: number) => {
    const s = fr / fps;
    // nền: đầu nhỏ 0.10 → to dần 0.20 tới trước CTA
    const base = interpolate(s, [0, 0.6, ctaAt], [0, 0.10, 0.20], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    // ducking: trong giọng ×0.75, ngoài giọng (khoảng nghỉ) ×1.6, mượt 0.25s
    const d = Math.min(...voice.map((v) => (s < v.from ? v.from - s : s > v.to ? s - v.to : 0)), 9);
    const duck = interpolate(d, [0, 0.25], [0.75, 1.6], { extrapolateRight: "clamp" });
    let v = base * duck;
    // CTA: đẩy lên 0.38 (vẫn dưới giọng nếu còn đọc)
    if (s >= ctaAt) v = interpolate(s, [ctaAt, ctaAt + 0.5], [v, d === 0 ? 0.26 : 0.38], { extrapolateRight: "clamp" });
    // cuối: gần ngắt — tụt nhanh còn 0.02 trong 0.35s, rồi tắt hẳn
    const end = interpolate(s, [total - 0.9, total - 0.55, total - 0.05], [1, 0.06, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return v * end * level;
  };
  return <Audio src={staticFile(track.file)} startFrom={Math.round(offset * fps)} volume={vol} />;
};
