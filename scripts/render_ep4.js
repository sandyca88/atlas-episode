// usage: node render_ep4.js  (CHANGE: EP4 script/engine, chapter numbers, keywords) <en|zh> <input.mp4> <clips.json> <output.mp4> [startSec] [durSec]
const {createCanvas,registerFont}=require('canvas'),{spawn}=require('child_process'),fs=require('fs');
const F='/home/claude/render/fonts/';for(const [f,w] of [['inter-latin-400-normal',400],['inter-latin-600-normal',600],['inter-latin-800-normal',800]])registerFont(F+f+'.ttf',{family:'Inter',weight:String(w)});registerFont(F+'bebas-neue-latin-400-normal.ttf',{family:'Bebas Neue'});
const [,,LANG,IN,CLIPS_JSON,OUT,SS='0',DUR]=process.argv,FPS=30,W=1280,H=720,ZH=LANG==='zh';
const cv=createCanvas(W,H),g=cv.getContext('2d'),fx=createCanvas(W,H);  /* fx: scratch canvas for hook zoom */
const SCRIPT=JSON.parse(fs.readFileSync('/home/claude/ep4/ep4_script.json','utf8'));const THREAT={};const PART={"01_exile": 1, "02_frozen": 2, "03_hunter": 3, "04_crack": 4, "05_other": 5, "06_flare": 6, "07_twilight": 7, "08_ice": 8, "09_furnace": 9, "10_awake": 10};
const CLIPS=JSON.parse(fs.readFileSync(CLIPS_JSON,'utf8'));  // [{name,scene,text,dur}]
const KEY_EN=/\d|^(sun|trillions?|oceans?|rogue|planets?|star|stars|galaxy|frozen|ice|core|radioactive|black|hole|tidal|enceladus|cassini|salt|organic|red|dwarfs?|flare|superflare|proxima|ozone|radiation|twilight|dark|europa|water|smokers?|galápagos|life|light|glow|alive|subscribe)/i;
const KEY_ZH=/[0-9]|兆|太陽|海洋|流浪|恆星|銀河|零下|地核|放射性|黑洞|潮汐|土衛二|卡西尼|鹽|有機|紅矮星|閃焰|比鄰|臭氧|輻射|暮光|黑暗|木衛二|黑煙囪|管蟲|生命|發光|訂閱/;
// --- timing: per-clip char-position mapping, concatenated into scenes ---
let t0=0;const scenes={};
CLIPS.forEach(c=>{const d=c.dur,txt=c.text;const weights=[...txt].map(ch=>/[，。！？、,.!?…;:：；]/.test(ch)?(ZH?3:4):(/\s/.test(ch)?(ZH?0:1):(ZH?1:1)));const sum=weights.reduce((a,b)=>a+b,0);let acc=0;const span=Math.max(1,d-0.95);const times=weights.map(w=>{const t=0.55+span*acc/sum;acc+=w;return t;});
  const sc=scenes[c.scene]=scenes[c.scene]||{id:c.scene,start:t0,text:'',times:[],tokens:[],groups:[]};const off=t0-sc.start;
  // tokens for captions
  let toks=[];if(ZH){const raw=[...txt];let cur='',ct=null;raw.forEach((ch,i)=>{if(/\s/.test(ch))return;if(ct===null)ct=times[i];cur+=ch;if(/[，。！？、：；」]/.test(ch)||cur.length>=1){toks.push({w:cur,t:off+ct});cur='';ct=null;}});}
  else{let pos=0;txt.split(/\s+/).forEach(w=>{const i=txt.indexOf(w,pos);toks.push({w,t:off+times[Math.max(0,i)]});pos=i+w.length;});}
  // groups: EN 5 words; ZH phrase split at punctuation, ≤14 chars
  const base=sc.tokens.length;toks.forEach(tk=>{tk.key=ZH?KEY_ZH.test(tk.w):(KEY_EN.test(tk.w.replace(/^[^\w]+/,''))||/\d/.test(tk.w));});
  if(ZH){let st=0;const flush=e=>{const n=e-st+1;if(n<=0)return;const parts=Math.ceil(n/16);const per=Math.ceil(n/parts);for(let p=st;p<=e;p+=per)sc.groups.push([base+p,base+Math.min(e,p+per-1)]);st=e+1;};toks.forEach((tk,j)=>{if(/[，。！？：；]/.test(tk.w)||j===toks.length-1)flush(j);});}
  else{for(let j=0;j<toks.length;j+=5)sc.groups.push([base+j,base+Math.min(toks.length-1,j+4)]);}
  sc.tokens.push(...toks);[...txt].forEach((ch,i)=>{sc.text+=ch;sc.times.push(off+times[i]);});sc.text+=ZH?'':' ';if(!ZH)sc.times.push(off+d);
  t0+=d;});
const total=t0;Object.values(scenes).forEach(sc=>{const meta=SCRIPT.find(x=>x.id===sc.id);Object.assign(sc,meta||{},{threat:5,part:PART[sc.id]||0});sc.dur=CLIPS.filter(c=>c.scene===sc.id).reduce((a,c)=>a+c.dur,0);});
function cueFor(sc){return (reEn,reZh,f=999)=>{const re=ZH?reZh:reEn;const m=sc.text.search(re);return m<0?f:sc.times[m];};}
const E=require('/home/claude/ep4/build/engine4.js')(g,W,H,LANG,scenes);
const CUTS=(process.env.CUTS||'').split(',').filter(Boolean).map(Number);
const order=Object.values(scenes).sort((a,b)=>a.start-b.start);
if(process.env.BGIMG){const {Image}=require('canvas');const im=new Image();im.src=fs.readFileSync(process.env.BGIMG);global.__BG=im;}
if(process.env.STILLS){const ts=process.env.STILLS.split(',').map(Number);const {createCanvas:cc}=require('canvas');const sheet=cc(1280,Math.ceil(ts.length/3)*240),sg=sheet.getContext('2d');ts.forEach((t,i)=>{frame(null,t);sg.drawImage(cv,(i%3)*427,Math.floor(i/3)*240,427,240);if(!process.env.NOLABEL){sg.fillStyle='#ff0';sg.font='14px Inter';sg.fillText(t.toFixed(1)+'s',(i%3)*427+6,Math.floor(i/3)*240+16);}});fs.writeFileSync(OUT,sheet.toBuffer('image/jpeg'));console.log('stills',OUT);process.exit(0);}
const ss=+SS,dur=DUR?+DUR:total-ss,N=Math.round(dur*FPS);
const dec=spawn('ffmpeg',['-v','error','-ss',String(ss),'-t',String(dur),'-i',IN,'-vf',`fps=${FPS},scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}`,'-f','rawvideo','-pix_fmt','rgba','-']);
const enc=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s',`${W}x${H}`,'-r',String(FPS),'-i','-','-ss',String(ss),'-t',String(dur),'-i',IN,'-map','0:v','-map','1:a?','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-ar','48000','-ac','2','-movflags','+faststart',OUT],{stdio:['pipe','inherit','inherit']});
const FS=W*H*4;let buf=Buffer.alloc(0),f=0;const img=g.createImageData(W,H);
function frame(raw,tt){const t=tt!==undefined?tt:ss+f/FPS;let sc=order[0];for(const x of order)if(t>=x.start)sc=x;const s=t-sc.start;if(raw){img.data.set(raw);g.putImageData(img,0,0);
    /* CHANGE (hook v2): punch-zoom, shake and RGB-glitch on each hook cut */ const ease=E.ease;
    if(sc.id==='00_hook'||sc.id==='00_title'){let l=99;for(const ct of [0,...CUTS])if(t>=ct)l=Math.min(l,t-ct);if(sc.id==='00_title')l=Math.min(l,s);
      const z=1.2-0.17*ease(l/0.3)+0.02*l,sh=l<0.25?(1-l/0.25)*16:0;fx.getContext('2d').drawImage(cv,0,0);g.save();g.translate(W/2+(Math.random()-.5)*sh,H/2+(Math.random()-.5)*sh);g.scale(z,z);g.drawImage(fx,-W/2,-H/2);g.restore();
      if(l<0.14){for(let k2=0;k2<7;k2++){const y=Math.random()*H,h=6+Math.random()*28,dx=(Math.random()-.5)*70;g.drawImage(cv,0,y,W,h,dx,y,W,h);}g.save();g.globalCompositeOperation='screen';g.globalAlpha=0.3*(1-l/0.14);g.fillStyle='#ff2040';g.fillRect(0,0,W,H);g.restore();}}}else if(global.__BG){g.drawImage(global.__BG,0,0,W,H);}else{g.fillStyle='#0b1d28';g.fillRect(0,0,W,H);}
  const vg=g.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,W,H);
  const fn=E.OV[sc.id];try{if(fn)fn(s,sc.dur,cueFor(sc),sc);}catch(e){if(f%300===0)console.error(sc.id,e.message);}E.captions(sc,s);
  // CHANGE (EP3 hook): impact flash at scene starts + intro B-roll cuts (CUTS env = comma list of global seconds)
  {let fl=sc.id!=='00_hook'?1-s/0.35:0; /* CHANGE (EP4): no flash on the hook */for(const ct of CUTS){const d=t-ct;if(d>=0&&d<0.16)fl=Math.max(fl,0.55*(1-d/0.16));  /* CHANGE (hook v2): shorter, softer cut flash */}if(fl>0){g.fillStyle=`rgba(255,255,255,${0.5*fl})`;g.fillRect(0,0,W,H);}}if(t<0.6){g.fillStyle=`rgba(0,0,0,${1-t/0.6})`;g.fillRect(0,0,W,H);}
  const b=cv.toBuffer('raw');for(let i=0;i<b.length;i+=4){const x=b[i];b[i]=b[i+2];b[i+2]=x;}return b;}
dec.stdout.on('data',ch=>{buf=Buffer.concat([buf,ch]);while(buf.length>=FS){const raw=buf.subarray(0,FS);buf=buf.subarray(FS);const out=frame(raw);f++;if(!enc.stdin.write(out)){dec.stdout.pause();enc.stdin.once('drain',()=>dec.stdout.resume());}if(f%600===0)process.stderr.write(`frame ${f}/${N}\n`);}});
dec.on('close',()=>enc.stdin.end());enc.on('close',c=>console.log('done',OUT,'frames',f,'code',c));
