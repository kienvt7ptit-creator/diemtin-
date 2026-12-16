import cv2, numpy as np, sys, subprocess
src, mpath, out = sys.argv[1:4]
m=np.load(mpath)
cap=cv2.VideoCapture(src); W=int(cap.get(3)); H=int(cap.get(4))
frames=[]
while True:
    ok,f=cap.read()
    if not ok: break
    frames.append(f)
Y0,Y1,X0,X1=480,880,60,1080          # vùng làm việc quanh mắt
mb=m[Y0:Y1,X0:X1]
md=cv2.dilate(mb,np.ones((9,9),np.uint8))
feather=cv2.GaussianBlur(cv2.dilate(mb,np.ones((15,15),np.uint8)).astype(np.float32),(0,0),4)
feather=np.clip(feather*1.3,0,1)[...,None]
valid=(cv2.dilate(mb,np.ones((21,21),np.uint8))==0).astype(np.uint8)
def dirty(f):
    g=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY); return (g[m>0]<60).mean()>0.25
D=[i for i in range(int(21.4*30),int(25.3*30)) if dirty(frames[i])]
D=sorted(set(D)|set(range(int(21.93*30),D[0])))
D0=[i for i in range(int(21.4*30),int(25.3*30)) if dirty(frames[i])]
cleanpool=[i for i in range(D[0]-22,D[0]-1)]+[i for i in range(D[-1]+2,D[-1]+30)]
cleanpool=[i for i in cleanpool if not dirty(frames[i])]
print("dirty",len(D),D[0]/30,D[-1]/30,"pool",len(cleanpool))
def gray(i): return cv2.cvtColor(frames[i][Y0:Y1,X0:X1],cv2.COLOR_BGR2GRAY).astype(np.float32)
pool={i:gray(i) for i in cleanpool}
crit=(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,60,1e-4)
for i in D:
    tg=gray(i); best=None
    for j,rg in pool.items():
        w=np.eye(2,3,dtype=np.float32)
        try: _,w=cv2.findTransformECC(tg,rg,w,cv2.MOTION_AFFINE,crit,valid,3)
        except cv2.error: continue
        wr=cv2.warpAffine(rg,w,(X1-X0,Y1-Y0),flags=cv2.INTER_LINEAR+cv2.WARP_INVERSE_MAP)
        ring=(cv2.dilate(mb,np.ones((41,41),np.uint8))>0)&(valid>0)
        e=np.mean((wr[ring]-tg[ring])**2)
        if best is None or e<best[0]: best=(e,j,w)
    e,j,w=best
    ref=cv2.warpAffine(frames[j][Y0:Y1,X0:X1].astype(np.float32),w,(X1-X0,Y1-Y0),flags=cv2.INTER_LINEAR+cv2.WARP_INVERSE_MAP)
    cur=frames[i][Y0:Y1,X0:X1].astype(np.float32)
    ring=((cv2.dilate(mb,np.ones((31,31),np.uint8))>0)&(md==0))
    ref+= (cur[ring].mean(0)-ref[ring].mean(0))   # khớp màu
    fe=feather
    if i < D0[0]+12:   # chữ đang bay vào: mặt nạ động
        rg=cv2.cvtColor(np.clip(ref,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)
        dyn=((rg-tg)>30).astype(np.uint8)
        dyn=cv2.morphologyEx(dyn,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
        dyn=cv2.dilate(dyn|mb,np.ones((15,15),np.uint8)).astype(np.float32)
        fe=np.clip(cv2.GaussianBlur(dyn,(0,0),4)*1.3,0,1)[...,None]
    frames[i][Y0:Y1,X0:X1]=np.clip(cur*(1-fe)+ref*fe,0,255).astype(np.uint8)
p=subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","bgr24","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-crf","14","-preset","fast","-pix_fmt","yuv420p",out],stdin=subprocess.PIPE)
for f in frames: p.stdin.write(f.tobytes())
p.stdin.close(); p.wait(); print("done")
