# EP3 hook: compute intro-scene cue times (same char-weight timing as render_ep3.js)
import json,re,sys
def scene_times(L,scene):
    C=json.load(open(f'clips_{L}.json'));ZH=L=='zh';t0=0;text='';times=[];start=None
    for c in C:
        d=c['dur'];txt=c['text']
        if c['scene']==scene:
            if start is None:start=t0
            off=t0-start
            w=[(3 if ZH else 4) if re.match(r'[，。！？、,.!?…;:：；]',ch) else ((0 if ZH else 1) if ch.isspace() else 1) for ch in txt]
            S=sum(w);acc=0;span=max(1,d-0.95)
            for ch,ww in zip(txt,w):
                times.append(off+0.55+span*acc/S);acc+=ww
            text+=txt
            if not ZH:text+=' ';times.append(off+d)
        t0+=d
    return start,text,times
def cue(L,scene,en,zh):
    st,text,times=scene_times(L,scene);m=re.search(zh if L=='zh' else en,text)
    return st+times[m.start()] if m else None
if __name__=='__main__':
    for L in ['en','zh']:
        print(L,[round(cue(L,'00_intro',a,b),2) for a,b in [(r'stranger',r'詭異'),(r'rains glass',r'玻璃雨'),(r'diamond',r'鑽石'),(r'eaten',r'吞噬'),(r'Earth, it',r'原來'),(r'eight most',r'最恐怖的八個')]])
