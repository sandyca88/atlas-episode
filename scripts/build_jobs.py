# Build EP4 clip jobs (copied from ep3) (EN + ZH): <=15 s clips, max 2 clips chained per shot
import json, re
S = json.load(open('ep4_script.json'))
PUNCT = r'[\s，。！？、：；「」…\.\,\!\?\:\;\"“”—-]'
def zlen(t): return len(re.sub(PUNCT,'',t))
def split_en(t, MAXW=30):
    out=[]
    for s in re.split(r'(?<=[.!?])\s+(?=[A-Z"])', t):
        if len(s.split())<=MAXW: out.append(s); continue
        cur=''
        for p in re.split(r'(?<=,)\s+', s):
            if cur and len((cur+' '+p).split())>MAXW: out.append(cur); cur=p
            else: cur=(cur+' '+p).strip()
        if cur: out.append(cur)
    return out
def split_zh(t, MAXC=50):
    out=[]
    for s in re.findall(r'[^。！？]+(?:……)?[。！？]?', t.replace('……','…')):
        s=s.replace('…','……').strip()
        if not s: continue
        if zlen(s)<=MAXC: out.append(s); continue
        cur=''
        for p in re.findall(r'[^，]+，?', s):
            if cur and zlen(cur+p)>MAXC: out.append(cur); cur=p
            else: cur+=p
        if cur: out.append(cur)
    return out
def pack(sents, size, MAX):
    total=sum(size(s) for s in sents); k=max(1,-(-total//MAX)); target=total/k; chunks=[]; cur=[]
    for s in sents:
        cw=sum(size(x) for x in cur)
        if cur and (cw+size(s)>MAX or (cw>=target*0.85 and len(chunks)<k-1)): chunks.append(cur); cur=[s]
        else: cur.append(s)
    if cur: chunks.append(cur)
    return chunks
def jobs_for(lang):
    jobs=[]
    for sc in S:
        if lang=='en':
            chunks=[' '.join(c) for c in pack(split_en(sc['en']), lambda s: len(s.split()), 30)]
        else:
            chunks=[''.join(c) for c in pack(split_zh(sc['zh']), zlen, 50)]
        for c,txt in enumerate(chunks):
            n = len(txt.split()) if lang=='en' else zlen(txt)
            dur = round(min(15.0, max(5.0, (n/2.35 if lang=='en' else n/4.2) + 0.9)), 1)
            chained = (c%2==1); move = sc['moves'][(c//2)%len(sc['moves'])]
            lead = (f"Animate this exact input image. The input image shows: {sc['desc']}. The first frame is the input image; keep its composition, subject, colors and scale consistent. One continuous shot: no cuts, no scene change, the subject never turns into a different object. "
                    if not chained else
                    "This clip continues the previous shot from the input frame: same subject, lighting and colors, and the same camera movement continues smoothly. One continuous shot: no cuts, no scene change, the subject never turns into a different object. ")
            if lang=='en':
                voice=(f"Audio: an off-screen male documentary narrator voiceover. Voice: {sc['tone']} The same deep, calm, authoritative English narrator voice in every clip, steady measured pace of about 140 words per minute, no hype, no shouting. The narrator starts speaking right away and says exactly: \"{txt}\"")
            else:
                voice=(f"Audio: an off-screen male documentary narrator voiceover speaking Mandarin Chinese with a standard Taiwan Mandarin accent (no English). Voice: {sc['tone']} The same deep, calm, authoritative Mandarin narrator voice in every clip, steady measured pace of about 4 Chinese characters per second, no hype, no shouting. The narrator starts speaking right away and says exactly, in Mandarin Chinese: 「{txt}」")
            prompt=(f"{lead}Motion: {move} Realistic cinematic space documentary style, cinematic, high detail. No people, no on-screen text, no subtitles, no logos.\n{voice}\nSound design under the voice: {sc['sfx']} No music with vocals.")
            jobs.append(dict(name=f"{sc['id']}_c{c+1:02d}", scene=sc['id'], image=sc['image'], chained=chained, n=n, duration=dur, text=txt, prompt=prompt))
    return jobs
for lang in ('en','zh'):
    J=jobs_for(lang); json.dump(J,open(f'jobs_{lang}.json','w'),ensure_ascii=False,indent=1)
    print(lang, len(J),'clips', round(sum(j['duration'] for j in J)/60,1),'min')
    for j in J[:6]+J[-3:]: print('  ',j['name'],j['n'],j['duration'],'|',j['text'][:50])
