#!/usr/bin/env python3
"""Tách người khỏi nền từng khung hình bằng MODNet (Apache-2.0, dùng thương mại được) → WEBP có alpha,
để đặt người ĐÈ lên chữ (chữ nằm sau người). KHÔNG dùng RMBG-1.4 (giấy phép phi thương mại).
Dùng: python3 -I tach-nen.py <modnet.onnx> <thu-muc-frames-jpg> <thu-muc-ra> [y0 y1]
  - Lấy frame: ffmpeg -i hook.mp4 -q:v 2 frames/%04d.jpg   (video đã cắt dọc 1080x1920, 30fps)
  - Model: https://huggingface.co/Xenova/modnet/resolve/main/onnx/model.onnx
  - y0 y1: chỉ lưu dải dọc chứa đầu/vai (mặc định 150 1150) cho nhẹ; trong Remotion đặt Img top=y0.
Cài: pip install onnxruntime pillow numpy
"""
import sys, glob, os, numpy as np, onnxruntime as ort
from PIL import Image
model, src, dst = sys.argv[1:4]
Y0, Y1 = (int(sys.argv[4]), int(sys.argv[5])) if len(sys.argv) > 5 else (150, 1150)
sess = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
inp = sess.get_inputs()[0].name
os.makedirs(dst, exist_ok=True)
files = sorted(glob.glob(os.path.join(src, "*.jpg")))
for i, f in enumerate(files):
    im = Image.open(f).convert("RGB")
    x = np.asarray(im.resize((512, 896), Image.BILINEAR), dtype=np.float32) / 255.0
    x = ((x - 0.5) / 0.5).transpose(2, 0, 1)[None]
    m = sess.run(None, {inp: x})[0][0, 0]
    a = Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).resize(im.size, Image.BILINEAR)
    rgba = im.copy(); rgba.putalpha(a)
    rgba.crop((0, Y0, im.width, Y1)).save(os.path.join(dst, os.path.basename(f)[:-4] + ".webp"), "WEBP", quality=88, method=4)
    if i % 50 == 0: print(i, "/", len(files))
print("xong", len(files))
