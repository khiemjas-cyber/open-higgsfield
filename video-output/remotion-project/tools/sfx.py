import numpy as np, wave, sys, os
SR=48000
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
rng=np.random.default_rng(7)
def svf_bandpass(x, fc, q):
    # state-variable filter with time-varying cutoff (array)
    y=np.zeros_like(x); low=band=0.0
    for i in range(len(x)):
        f=2*np.sin(np.pi*min(fc[i],SR/6)/SR)
        high=x[i]-low-q*band
        band+=f*high; low+=f*band
        y[i]=band
    return y
def write(name, sig):
    sig=sig/ (np.max(np.abs(sig))+1e-9)*0.89
    st=np.stack([sig,sig],1) if sig.ndim==1 else sig
    d=(st*32767).astype(np.int16)
    with wave.open(os.path.join(out,name),'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())
def whoosh(dur, f0, f1, peak=0.55, q=0.9, seed=0, pan=True):
    n=int(dur*SR); t=np.linspace(0,1,n)
    r=np.random.default_rng(seed)
    noise=r.standard_normal(n)
    # envelope rising to peak then decaying
    env=np.where(t<peak,(t/peak)**2.2,np.exp(-(t-peak)/(1-peak)*4.5))
    # cutoff sweep follows envelope
    fc=f0+(f1-f0)*np.where(t<peak,t/peak,1-(t-peak)/(1-peak)*0.7)
    y=svf_bandpass(noise,fc,q)*env
    # airy high layer
    hi=svf_bandpass(r.standard_normal(n),fc*2.5,1.4)*env*0.35
    y=y+hi
    fade=np.minimum(1,np.minimum(t*n/200,(1-t)*n/2000)); y*=fade
    if pan:
        p=np.clip(t/peak*0.5,0,1)*0.8+0.1  # left->right
        return np.stack([y*np.sqrt(1-p),y*np.sqrt(p)],1)
    return y
write('whoosh1.wav',whoosh(0.9,250,3200,0.5,seed=1))
write('whoosh2.wav',whoosh(0.8,300,4200,0.45,seed=2))
write('whoosh3.wav',whoosh(1.0,180,2600,0.55,q=0.7,seed=3))
# riser 2.2s
n=int(2.2*SR); t=np.linspace(0,1,n)
r=np.random.default_rng(11); fc=200+5000*t**2
y=svf_bandpass(r.standard_normal(n),fc,0.6)*(t**2.5)
ph=2*np.pi*np.cumsum(80+400*t**2)/SR
y+=0.25*np.sin(ph)*t**2+0.12*np.sin(2*ph)*t**3
y*=np.minimum(1,(1-t)*n/800); write('riser.wav',y)
# impact / boom 2.5s
n=int(2.5*SR); t=np.arange(n)/SR
f=45+70*np.exp(-t*18); ph=2*np.pi*np.cumsum(f)/SR
sub=np.sin(ph)*np.exp(-t*2.2)
click=svf_bandpass(r.standard_normal(n),np.full(n,2500.0),1.2)*np.exp(-t*60)*0.8
tail=svf_bandpass(r.standard_normal(n),900*np.exp(-t*1.2)+200,0.8)*np.exp(-t*2.8)*0.5
y=sub*1.0+click+tail; y*=np.minimum(1,np.arange(n)/48); write('impact.wav',y)
# soft shimmer swish for subtitle
write('swish.wav',whoosh(0.5,1500,7000,0.35,q=1.2,seed=5))
print('ok')
