# Compose each vertical Short: blurred bg + 16:9 video + title block + progress bar + 2s end card
import json,subprocess,sys,os
plan=json.load(open('plan.json'));os.makedirs('out',exist_ok=True)
only=sys.argv[1:]
for p in plan:
    id=f"{p['ep']}_{p['lang']}_{p['num']}"
    if only and id not in only: continue
    D=round(p['dur'],3);E=2.0;T=D+E;out=f"out/{id}.mp4"
    fc=(f"[0:v]fps=30,split[a][b];"
        f"[a]scale=-2:480,crop=270:480,boxblur=12:2,scale=1080:1920,eq=brightness=-0.18:saturation=1.2[bg];"
        f"[b]scale=1080:608[fg];[bg][fg]overlay=0:700[ov0];"
        f"[3:v]format=rgba[bar];[ov0][bar]overlay=x='-W+W*t/{D}':y=1308:eval=frame[v1];"
        f"[1:v]format=rgba,fade=in:st=0.15:d=0.4:alpha=1[top];[v1][top]overlay=0:0:shortest=1,tpad=stop_mode=clone:stop_duration={E}[v2];"
        f"[2:v]format=rgba,fade=in:st={D}:d=0.3:alpha=1[end];[v2][end]overlay=0:0:enable='gte(t,{D})'[v];"
        f"[0:a]afade=t=out:st={D-0.5}:d=0.5,apad=whole_dur={T}[aud]")
    cmd=['ffmpeg','-v','error','-y','-ss',str(p['start']),'-t',str(D),'-i',p['src'],
         '-loop','1','-t',str(D),'-i',f"png/{id}_top.png",'-loop','1','-t',str(T),'-i',f"png/{id}_end.png",'-f','lavfi','-t',str(D),'-i','color=c=0xFAC775:s=1080x8:r=30',
         '-filter_complex',fc,'-map','[v]','-map','[aud]','-t',str(T),'-c:v','libx264','-preset','veryfast','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',out]
    subprocess.run(cmd,check=True);print(id,T)
