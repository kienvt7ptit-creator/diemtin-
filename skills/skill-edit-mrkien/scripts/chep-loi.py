#!/usr/bin/env python3
"""Chép lời tiếng Việt kèm mốc từng từ (cho chữ bật theo lời, phụ đề, cắt khoảng lặng).
Dùng: python3 -I chep-loi.py <video|audio> <thu-muc-model-faster-whisper> [out.json]
Model: tải 4 file config.json, tokenizer.json, vocabulary.txt, model.bin từ
https://huggingface.co/Systran/faster-whisper-medium/resolve/main/<file>  (cần mở mạng huggingface.co, us.aws.cdn.hf.co)
Cài: pip install faster-whisper librosa
"""
import sys, json, subprocess, tempfile, os, librosa
from faster_whisper import WhisperModel
src, model = sys.argv[1], sys.argv[2]
out = sys.argv[3] if len(sys.argv) > 3 else None
with tempfile.TemporaryDirectory() as d:
    wav = os.path.join(d, "a.wav")
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", src, "-vn", "-ac", "1", "-ar", "16000", wav], check=True)
    y, _ = librosa.load(wav, sr=16000)  # truyền mảng numpy: tránh lỗi av.open(metadata_errors)
m = WhisperModel(model, device="cpu", compute_type="int8")
segs, _ = m.transcribe(y, language="vi", word_timestamps=True, beam_size=5)
words = []
for s in segs:
    print(f"[{s.start:.2f}-{s.end:.2f}] {s.text.strip()}")
    words += [[w.word.strip(), round(w.start, 2), round(w.end, 2)] for w in s.words]
if out:
    json.dump(words, open(out, "w"), ensure_ascii=False)
    print("đã ghi", out)
