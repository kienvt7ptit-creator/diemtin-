#!/bin/bash
# Thêm bài nhạc nền vào kho baymapAI.
# Dùng: scripts/them-nhac.sh <file.mp3> <ten-ngan> [thu-muc-remotion]
# - Lưu bản gốc vào assets/music/<ten>.mp3
# - Tạo bản dựng (cắt bass -6dB @120Hz, chuẩn -20 LUFS) vào <remotion>/public/music/<ten>.mp3
# - In BPM, phách đầu, năng lượng mỗi 5s để điền vào TRACKS (templates/MusicBed.tsx) và references/nhac-nen.md
set -e
SRC="$1"; NAME="$2"; RM="${3:-video/remotion}"
DIR="$(cd "$(dirname "$0")/.." && pwd)"
mkdir -p "$DIR/assets/music" "$RM/public/music"
cp "$SRC" "$DIR/assets/music/$NAME.mp3"
ffmpeg -nostdin -v error -y -i "$SRC" -af "lowshelf=f=120:g=-6,loudnorm=I=-20:TP=-2:LRA=14" -ar 44100 -b:a 192k "$RM/public/music/$NAME.mp3"
python3 -I - "$SRC" <<'PY'
import sys, numpy as np, librosa
y, sr = librosa.load(sys.argv[1], sr=22050, mono=True)
tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
bt = librosa.frames_to_time(beats, sr=sr)
rms = librosa.feature.rms(y=y)[0]; t = librosa.times_like(rms, sr=sr)
seg = [round(float(20*np.log10(rms[(t>=s)&(t<s+5)].mean()+1e-9)),1) for s in range(0, int(len(y)/sr), 5)]
bpm = float(np.atleast_1d(tempo)[0])
print(f"dur={len(y)/sr:.1f}s bpm={bpm:.1f} (nếu >140 có thể là nhịp đôi: {bpm/2:.1f}) firstBeat={bt[0]:.2f}s")
print("năng lượng mỗi 5s (dB):", seg)
print("climax gợi ý ≈", 5*int(np.argmax(seg)), "s")
PY
