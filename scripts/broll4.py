# EP4 hook: fast B-roll cuts inside the narrated hook (like EP3 intro), muted B-roll video over hook audio
import json,subprocess,sys
from cues import cue
L=sys.argv[1];C=json.load(open(f'clips_{L}.json'))
hook_end=sum(c['dur'] for c in C if c['scene']=='00_hook')
P=[(r'No sunrise',r'沒有日出','02_frozen_c01',1.0),(r'No day',r'沒有白天','07_twilight_c01',1.5),(r'Not one',r'不是一顆','03_hunter_c03',1.0),
   (r'trillions',r'好幾兆','02_frozen_c02',1.0),(r'And some',r'而其中','04_crack_c01',1.5),(r'carrying oceans',r'一整片海洋','08_ice_c01',1.0),(r'with something',r'還有東西','10_awake_c01',1.0)]  # CHANGE (hook v2): 7 fast cuts
T=[cue(L,'00_hook',a,b)-0.15 for a,b,_,_ in P]+[hook_end]
inp=['-i',f'joined_{L}.mp4'];f=[];last='0:v'
for i,(a,b,clip,off) in enumerate(P):
    t0,t1=T[i],T[i+1];d=t1-t0
    inp+=['-i',f'n_{L}/{clip}.mp4']
    f.append(f'[{i+1}:v]trim=start={off}:duration={d+0.1:.2f},setpts=PTS-STARTPTS+{t0:.2f}/TB[b{i}]')
    f.append(f"[{last}][b{i}]overlay=eof_action=pass:enable='between(t,{t0:.2f},{t1:.2f})'[o{i}]");last=f'o{i}'
subprocess.run(['ffmpeg','-v','error','-y',*inp,'-filter_complex',';'.join(f),'-map',f'[{last}]','-map','0:a','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','copy',f'joined2_{L}.mp4'],check=True)
open(f'cuts_{L}.txt','w').write(','.join(f'{t:.2f}' for t in T[:-1]));print(L,[round(t,2) for t in T])
