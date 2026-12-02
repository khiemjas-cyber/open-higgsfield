import numpy as np, wave, sys, os
SR=48000; out=sys.argv[1]; r=np.random.default_rng(3)
def write(name,sig,peak=0.89):
    sig=sig/(np.max(np.abs(sig))+1e-9)*peak
    st=np.stack([sig,sig],1) if sig.ndim==1 else sig
    with wave.open(os.path.join(out,name),'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes())
def lp(x,a):
    y=np.zeros_like(x); s=0.0
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
# clock tick: two short resonant clicks
n=int(0.12*SR); t=np.arange(n)/SR
tick=(np.sin(2*np.pi*3200*t)+0.5*np.sin(2*np.pi*5100*t))*np.exp(-t*120)
write('tick.wav',tick,0.6)
# typewriter-ish key click
n=int(0.08*SR); t=np.arange(n)/SR
k=r.standard_normal(n)*np.exp(-t*180)+0.6*np.sin(2*np.pi*1800*t)*np.exp(-t*90)
write('key.wav',k-lp(k,0.2),0.5)
# pop (bubble) for stickers
n=int(0.18*SR); t=np.arange(n)/SR
f=900*np.exp(-t*18)+320; ph=2*np.pi*np.cumsum(f)/SR
write('pop.wav',np.sin(ph)*np.exp(-t*22)*np.minimum(1,t*SR/30),0.7)
# warm pad drone ~8.5s: Fmaj7-ish detuned saws, lowpassed, slow swell
n=int(8.5*SR); t=np.arange(n)/SR
notes=[174.61,220.0,261.63,329.63]
pad=np.zeros(n)
for fq in notes:
    for d in (-0.15,0.0,0.15):
        ph=(fq*(1+d/100)*t)%1.0; pad+=2*ph-1
pad=lp(pad,0.035); pad=lp(pad,0.05)
env=np.minimum(1,t/2.0)*np.minimum(1,np.maximum(0,(8.5-t)/0.8))
stereo=np.stack([pad*env*(1+0.1*np.sin(t*1.3)),pad*env*(1+0.1*np.cos(t*1.1))],1)
write('pad.wav',stereo,0.5)
# riser 3s (noise sweep + rising tone)
n=int(3*SR); t=np.linspace(0,1,n)
noise=r.standard_normal(n); y=np.zeros(n); lo=band=0.0
fc=300+7000*t**2.2
for i in range(n):
    f=2*np.sin(np.pi*fc[i]/SR); hi=noise[i]-lo-0.7*band; band+=f*hi; lo+=f*band; y[i]=band
ph=2*np.pi*np.cumsum(110+660*t**2)/SR
y=y*t**2.4+0.3*np.sin(ph)*t**2+0.15*np.sign(np.sin(ph*0.5))*t**3
y*=np.minimum(1,(1-t)*n/600); write('riser3.wav',y)
# record scratch / rewind-ish "zip" for chapter
write('zip.wav',np.sin(2*np.pi*np.cumsum(2000*np.exp(-np.linspace(0,1,int(.25*SR))*5)+200)/SR)*np.exp(-np.linspace(0,6,int(.25*SR))),0.5)
print('ok')
