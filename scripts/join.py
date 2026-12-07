# EP4: normalize clips, insert a 3.6 s title plate after the hook, concat; write clips_<L>.json for render_ep4.js
import json,subprocess,sys,os
L=sys.argv[1];J=json.load(open(f'/home/claude/ep4/jobs_{L}.json'))
os.makedirs(f'n_{L}',exist_ok=True);lst=[];C=[]
VF='fps=30,scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,setsar=1'
def norm(src,dst,extra=[]):
    if not os.path.exists(dst):
        subprocess.run(['ffmpeg','-v','error','-y',*extra,'-i',src,'-vf',VF,'-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-ac','2',dst],check=True)
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',dst]))
def add(dst,name,scene,text,d):lst.append(f"file '{os.path.abspath(dst)}'");C.append(dict(name=name,scene=scene,text=text,dur=d))
for j in J:
    dst=f'n_{L}/{j["name"]}.mp4';d=norm(f'/home/claude/ep4/clips/ep4{L}_{j["name"]}.mp4',dst);add(dst,j['name'],j['scene'],j['text'],d)
    if j['name']==[x for x in J if x['scene']=='00_hook'][-1]['name']:
        # CHANGE (EP4): title plate = dark rogue-planet shot, muted, 3.6 s
        tp=f'n_{L}/00_title.mp4'
        if not os.path.exists(tp):
            subprocess.run(['ffmpeg','-v','error','-y','-ss','2','-t','3.6','-i','/home/claude/ep4/clips/ep4en_11_ark_c02.mp4','-f','lavfi','-t','3.6','-i','anullsrc=r=48000:cl=stereo','-map','0:v','-map','1:a','-vf',VF+',eq=brightness=-0.1','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest',tp],check=True)
        add(tp,'00_title','00_title','',float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',tp])))
open(f'list_{L}.txt','w').write('\n'.join(lst));json.dump(C,open(f'clips_{L}.json','w'),ensure_ascii=False)
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'list_{L}.txt','-c','copy',f'joined_{L}.mp4'],check=True)
t=0;st={}
for c in C: st.setdefault(c['scene'],round(t,1));t+=c['dur']
print(L,len(C),round(t,1),st)
