# EP4 SFX: soft booms on hook B-roll cuts, big boom on the title plate, whoosh on each chapter card
import json,subprocess,sys
L=sys.argv[1];C=json.load(open(f'clips_{L}.json'));t=0;st={}
for c in C: st.setdefault(c['scene'],t);t+=c['dur']
total=t;ev=[('boom',float(x),0.5) for x in open(f'cuts_{L}.txt').read().split(',')]
ev+=[('whoosh',st['00_title']-0.4,0.8),('boom',st['00_title']+0.08,1.1)]
ev+=[('whoosh',v+0.15,0.55) for k,v in st.items() if k[:2] not in ('00','11')]
inp=[];flt=[]
for i,(n,tt,vol) in enumerate(ev):
    inp+=['-i',f'/home/claude/render/{n}.wav'];ms=int(max(0,tt)*1000);flt.append(f'[{i}:a]adelay={ms}|{ms},volume={vol}[e{i}]')
hs=st['00_title'];inp+=['-f','lavfi','-i',f'anoisesrc=color=brown:amplitude=0.45:d={hs:.2f},lowpass=f=140,afade=t=in:d=0.4,afade=t=out:st={hs-0.3:.2f}:d=0.3','-f','lavfi','-i',f"aevalsrc='0.22*sin(2*PI*(140*t+120*t*t))*(t/2.0)':d=2.0:s=48000"]
n=len(ev);flt+=[f'[{n}:a]volume=0.9[e{n}]',f'[{n+1}:a]adelay={int((hs-2.0)*1000)}|{int((hs-2.0)*1000)}[e{n+1}]'];ev+=[0,0]
f=';'.join(flt)+';'+''.join(f'[e{i}]' for i in range(len(ev)))+f'amix=inputs={len(ev)}:normalize=0,apad,atrim=0:{total:.2f}[o]'
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',f,'-map','[o]','-ar','48000','-ac','2',f'sfx_{L}.wav'],check=True);print(L,len(ev),round(total,1))
