import cv2, numpy as np, sys
cap=cv2.VideoCapture(sys.argv[1]); fps=30
cap.set(cv2.CAP_PROP_POS_FRAMES, int(21.5*fps))
F=[]
for i in range(int(4.2*fps)):
    ok,f=cap.read(); F.append(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY))
F=np.array(F); idx=lambda t:int((t-21.5)*fps)
mid=F[idx(22.6):idx(24.8)]
clean=np.concatenate([F[idx(25.05):idx(25.6)],F[idx(21.5):idx(21.65)]])
m1=(mid.max(0)<60)&(clean.min(0)>65)
m2=(mid.max(0)<30)
band=np.zeros_like(m2); band[628:755,165:915]=1
m=((m1|m2)&band).astype(np.uint8)
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
np.save(sys.argv[2],m); ys,xs=np.nonzero(m); print(xs.min(),xs.max(),ys.min(),ys.max())
