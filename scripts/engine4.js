// ====================================================================
// EP3 "8 Most Terrifying Worlds Beyond Our Solar System" — overlay engine (from engine2.js) — EP4 copy: chapter cards instead of #N + threat bar
// Shared by EN and ZH renders. Scene-level overlays timed by narration cues.
// ====================================================================
module.exports=function(g,W,H,LANG,SCENES){
const AMBER='#FAC775',RED='#F0645A',CYAN='#8FE3FF',TEAL='#5DE0C8',WHITE='#F4F6FA',SOFT='#C9D6E8',MUTED='#9FB3C8',ICE='#CFEFFF';
const ZH=LANG==='zh', CJK='"Noto Sans CJK TC"';
const L=(en,zh)=>ZH?zh:en;
const ease=t=>t<0?0:t>1?1:1-Math.pow(1-t,3),clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const win=(l,a,b,f=0.5)=>clamp(Math.min((l-a)/f,(b-l)/f));
function font(size,weight=600,fam){return `${weight} ${size}px ${fam||(ZH?CJK:'Inter')}`;}
function txt(s,x,y,{size=32,fam,weight=600,color=WHITE,align='left',a=1,shadow=true,base='alphabetic'}={}){if(a<=0||!s)return;g.save();g.globalAlpha*=a;g.font=font(size,weight,fam);g.textAlign=align;g.textBaseline=base;if(shadow){g.shadowColor='rgba(0,0,0,.85)';g.shadowBlur=14;}g.fillStyle=color;g.fillText(s,x,y);g.restore();}
const BIG=ZH?CJK:'"Bebas Neue"', BIGW=ZH?900:400;
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function panel(x,y,w,h,a){if(a<=0)return;g.save();g.globalAlpha*=a;g.fillStyle='rgba(4,14,22,.68)';g.strokeStyle='rgba(143,227,255,.35)';g.lineWidth=1;rr(x,y,w,h,10);g.fill();g.stroke();g.restore();}
function chip(s,x,y,a,col=WHITE,size=20){if(a<=0||!s)return 0;g.save();g.globalAlpha*=a;g.font=font(size,ZH?700:600);const w=g.measureText(s).width+28;g.fillStyle='rgba(4,12,20,.62)';rr(x,y,w,size+18,8);g.fill();g.strokeStyle='rgba(255,255,255,.14)';g.stroke();g.fillStyle=col;g.textBaseline='alphabetic';g.fillText(s,x+14,y+size+(ZH?6:4));g.restore();return w;}
function tag(s,a){txt(s,40,52,{size:16,weight:800,color:AMBER,a});}
function dim(a,v=0.45){if(a<=0)return;g.save();g.fillStyle=`rgba(0,0,0,${v*a})`;g.fillRect(0,0,W,H);g.restore();}
function punch(s,l,t0,t1,col=WHITE,y=H/2,size=110){const a=win(l,t0,t1,0.25);if(a<=0)return;const k=ease((l-t0)/0.3),sc=1.25-0.25*k;g.save();g.translate(W/2,y);g.scale(sc,sc);txt(s,0,0,{size:ZH?size*0.72:size,fam:BIG,weight:BIGW,color:col,align:'center',a,base:'middle'});g.restore();}
function glowDot(x,y,r,col,a=1){g.save();g.globalAlpha*=a;g.fillStyle=col;g.shadowColor=col;g.shadowBlur=r*2.5;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.restore();}
function counter(v,l,t0,dur=1.2){return Math.round(v*ease((l-t0)/dur)).toLocaleString('en-US');}
function titleCard(sc,l,until,col=AMBER){until=Math.max(until,4.2);const a=win(l,0,until+0.6,0.4);if(a<=0)return;dim(a);const k=ease((l-0.25)/0.35),s=1.6-0.6*k;
  txt(L('PART '+sc.part,'第 '+sc.part+' 章'),112,300,{size:22,weight:800,color:col,a:a*k});g.save();g.globalAlpha=a*k;g.fillStyle=col;g.fillRect(112,316,60*k,3);g.restore();
  g.save();g.translate(110,400);g.scale(s,s);txt(L(sc.title_en,sc.title_zh),0,0,{size:ZH?84:110,fam:BIG,weight:BIGW,a:a*ease((l-0.35)/0.35)});g.restore();}
function teaser(next,l,D,col=WHITE){const n=ease((l-(D-1.9))/0.6);if(n<=0)return;dim(n,0.55);txt(L('NEXT','下一個'),W/2,H/2-40,{size:20,weight:800,color:MUTED,align:'center',a:n});txt(next,W/2,H/2+30,{size:ZH?54:72,fam:BIG,weight:BIGW,color:col,align:'center',a:n});}
function depthHUD(label,meters,a){if(a<=0)return;const x=W-118,y=70,h=300;panel(x-22,y-40,118,h+84,a);txt(L('DEPTH','深度'),x+37,y-14,{size:13,weight:800,color:MUTED,align:'center',a});
  g.save();g.globalAlpha*=a;const grd=g.createLinearGradient(0,y,0,y+h);grd.addColorStop(0,'#2b8fb0');grd.addColorStop(1,'#04101a');g.fillStyle=grd;rr(x+27,y,20,h,4);g.fill();
  const my=y+h*clamp(meters/11000);g.fillStyle=AMBER;g.beginPath();g.moveTo(x+20,my);g.lineTo(x+8,my-7);g.lineTo(x+8,my+7);g.fill();g.restore();
  txt(label,x+37,y+h+30,{size:15,weight:800,color:AMBER,align:'center',a});}
function bars(rows,x,y,w,l,t0,a,unitMax){rows.forEach(([n,v,col,lab],i)=>{const k=ease((l-t0-i*0.5)/0.7);if(k<=0)return;const yy=y+i*46;txt(n,x,yy+20,{size:19,weight:i===rows.length-1?800:500,color:col,a:a*clamp(k*3)});
  g.save();g.globalAlpha=a;g.fillStyle=col;rr(x+210,yy+3,Math.max(4,(w-230)*Math.min(1,v/unitMax)*k),24,5);g.fill();g.restore();txt(lab,x+220+(w-230)*Math.min(1,v/unitMax)*k,yy+22,{size:15,weight:700,color:SOFT,a:a*clamp(k*2)});});}

// CHANGE (EP3): distance-from-Earth HUD replaces the ocean depth HUD
function distHUD(name,ly,a){if(a<=0)return;const x=W-330,y=40;panel(x,y,290,96,a);txt(L('DISTANCE FROM EARTH','距離地球'),x+18,y+28,{size:13,weight:800,color:MUTED,a});
  txt(name,x+18,y+58,{size:20,weight:800,color:WHITE,a});txt(ly,x+272,y+84,{size:22,weight:800,color:AMBER,align:'right',a});}
function ovLine(s,D,c,sc,cueEnd,col){titleCard(sc,s,cueEnd,col);}

// ---------- scene overlays (EP4) ----------
const OV={
'00_hook':(s,D,c)=>{ // CHANGE (hook v2): word-by-word slams, trillion counter, cinematic bars
  const slam=(t,a0,a1,col,size,y=H/2)=>{const a=win(s,a0,a1,0.12);if(a<=0)return;const k=ease((s-a0)/0.18),sc2=1.9-0.9*k;g.save();g.translate(W/2,y);g.scale(sc2,sc2);txt(t,0,0,{size,fam:BIG,weight:BIGW,color:col,align:'center',a:a*clamp((s-a0)/0.06),base:'middle'});g.restore();};
  const q=[[/no sun/,/沒有太陽/,L('NO SUN.','沒有太陽'),WHITE],[/No sunrise/,/沒有日出/,L('NO SUNRISE.','沒有日出'),SOFT],[/No day/,/沒有白天/,L('NO DAY.','沒有白天'),SOFT],[/Not one/,/不是一顆/,L('NOT ONE —','不是一顆'),WHITE]];
  const ts=q.map(([a,b])=>c(a,b));q.forEach(([a,b,t,col],i)=>slam(t,ts[i]-0.08,(i<3?ts[i+1]:c(/trillions/,/好幾兆/))-0.1,col,ZH?120:150));
  const tt=c(/trillions/,/好幾兆/),te=c(/And some/,/而其中/)-0.1,at=win(s,tt-0.1,te,0.12);
  if(at>0){dim(at,0.35);const v=Math.round(Math.pow(10,12*ease((s-tt)/1.1)));txt(v.toLocaleString('en-US'),W/2,H/2-20,{size:ZH?120:130,fam:'"Bebas Neue"',weight:400,color:AMBER,align:'center',a:at,base:'middle'});txt(L('TRILLIONS OF WORLDS WITH NO SUN','好幾兆顆沒有太陽的星球'),W/2,H/2+70,{size:26,weight:800,color:SOFT,align:'center',a:at*ease((s-tt-0.6)/0.3)});}
  slam(L('HIDDEN OCEANS','藏起來的海洋'),c(/carrying oceans/,/一整片海洋/)-0.1,c(/with something/,/還有東西/)-0.1,CYAN,ZH?110:130);
  slam(L('…SOMETHING IS ALIVE','……有東西活著'),c(/with something/,/還有東西/)-0.05,D+0.4,CYAN,ZH?104:112);
  // cinematic letterbox during the hook
  g.fillStyle='#000';g.fillRect(0,0,W,58);g.fillRect(0,H-58,W,58);
  txt(L('VOID ATLAS · CLASSIFIED FILE 04','VOID ATLAS · 機密檔案 04'),40,36,{size:16,weight:800,color:'rgba(255,255,255,.7)',a:1,shadow:false});
  txt('● REC',W-40,36,{size:16,weight:800,color:RED,align:'right',a:Math.floor(s*3)%2?1:0.35,shadow:false});},
'00_title':(s,D)=>{const k=ease((s-0.1)/0.25),sc2=2.2-1.2*k;dim(1,0.45);
  g.save();g.translate(W/2,H/2-50);g.scale(sc2,sc2);txt(L('SOMETHING COULD BE ALIVE','可能有東西活著'),0,0,{size:ZH?100:104,fam:BIG,weight:BIGW,align:'center',a:clamp(s/0.12),base:'middle'});g.restore();
  const r=ease((s-0.1)/0.7);if(r>0&&r<1){g.save();g.globalAlpha=1-r;g.strokeStyle=CYAN;g.lineWidth=5*(1-r)+1;g.beginPath();g.arc(W/2,H/2-50,60+520*r,0,7);g.stroke();g.restore();}
  txt(L('ON A PLANET WITH NO SUN','在一顆沒有太陽的星球上'),W/2,H/2+50,{size:ZH?44:44,fam:BIG,weight:BIGW,color:CYAN,align:'center',a:ease((s-0.6)/0.4),base:'middle'});
  txt('VOID ATLAS · EP4',W/2,H/2+120,{size:20,weight:800,color:MUTED,align:'center',a:ease((s-1.2)/0.4)});
  const out=clamp((s-(D-0.35))/0.35);if(out>0){g.fillStyle=`rgba(0,0,0,${out})`;g.fillRect(0,0,W,H);}},
'01_exile':(s,D,c,sc)=>{titleCard(sc,s,c(/Our story/,/故事從/)-0.3,AMBER);
  chip(L('EP3 → EP4: could anything live there?','接續 EP3：那些地方會有生命嗎？'),40,80,win(s,c(/harder question/,/更難的問題/)-0.2,c(/Our story/,/故事從/)),SOFT);
  chip(L('4 billion years ago · a system with two stars','四十億年前 · 一個有兩顆太陽的星系'),40,80,win(s,c(/four billion/,/四十億年前/)-0.2,c(/sling/,/彈弓/)-0.3),AMBER);
  punch(L('EXILED','被放逐'),s,c(/never comes back/,/再也回不了家/)-0.3,D+0.3,RED,H/2,150);},
'02_frozen':(s,D,c,sc)=>{titleCard(sc,s,c(/And it is not rare/,/而且它一點/)-0.2,CYAN);
  const t2=c(/twenty rogue/,/二十顆/);const a2=win(s,t2-0.3,c(/Without a sun/,/沒有太陽/)-0.2);if(a2>0){dim(a2,0.5);txt('20 : 1',W/2,H/2-10,{size:170,fam:'"Bebas Neue"',weight:400,color:WHITE,align:'center',a:a2,base:'middle'});txt(L('rogue planets for every star (2023 estimate)','每一顆恆星，約有 20 顆流浪行星（2023 年估計）'),W/2,H/2+90,{size:24,weight:800,color:SOFT,align:'center',a:a2});}
  punch(L('BELOW −200 °C','零下 200 °C 以下'),s,c(/minus two hundred/,/零下兩百/)-0.3,c(/But deep inside/,/但在它/)-0.1,CYAN,H/2,ZH?120:130);
  chip(L('warm core · heated by radioactive rock','地核仍是熱的 · 來自放射性元素'),40,80,win(s,c(/radioactive/,/放射性/)-0.4,c(/Under the right/,/只要上面/)),AMBER);
  punch(L('A HIDDEN OCEAN?','一片藏起來的海？'),s,c(/ocean liquid/,/保持液態/)-0.5,D+0.3,CYAN,H/2,ZH?110:120);},
'03_hunter':(s,D,c,sc)=>{titleCard(sc,s,c(/In 2022/,/2022/)-0.3,RED);
  const a=win(s,c(/seven times/,/七倍/)-0.3,c(/Now imagine/,/現在想像/)-0.2);if(a>0){const x=W-370,y=40;panel(x,y,330,120,a);txt(L('REAL · CONFIRMED 2022','真實 · 2022 年證實'),x+18,y+28,{size:13,weight:800,color:RED,a});txt('OGLE-2011-BLG-0462',x+18,y+60,{size:19,weight:800,color:WHITE,a});txt(L('~7 solar masses · ~5,000 ly','約 7 倍太陽質量 · 約 5,000 光年'),x+18,y+94,{size:18,weight:600,color:AMBER,a});}
  punch(L('INVISIBLE','看不見'),s,c(/No glow/,/沒有光/)-0.3,c(/You'd only/,/你只能/)-0.1,WHITE,H/2,150);
  chip(L('SCENARIO · imagine…','情境模擬 · 想像一下'),40,80,win(s,c(/Now imagine/,/現在想像/)-0.2,D-0.5),AMBER);
  punch(L('SQUEEZED','被狠狠擠壓'),s,c(/squeezes/,/擠壓/)-0.3,D+0.3,RED,H/2,140);},
'04_crack':(s,D,c,sc)=>{titleCard(sc,s,c(/And this part/,/而這一段/)-0.2,CYAN);
  chip(L("REAL · Saturn's moon Enceladus",'真實 · 土星的衛星「土衛二」'),40,80,win(s,c(/Enceladus/,/土衛二/)-0.3,c(/Cassini/,/卡西尼/)-0.2),RED);
  chip(L('Cassini flew through the plumes: salt + organic molecules','卡西尼號穿過噴泉：鹽 + 有機分子'),40,80,win(s,c(/Cassini/,/卡西尼/)-0.2,c(/Proof/,/這證明/)),AMBER);
  punch(L('AN OCEAN UNDER THE ICE','冰層底下，有一片海'),s,c(/Proof/,/這證明/)-0.2,D+0.3,CYAN,H/2,ZH?100:96);},
'05_other':(s,D,c,sc)=>{titleCard(sc,s,c(/Let's check/,/我們來看看/)-0.2,AMBER);
  chip(L('most stars in the galaxy = red dwarfs','銀河系大部分恆星 = 紅矮星'),40,80,win(s,c(/red dwarfs/,/紅矮星/)-0.3,c(/always faces/,/永遠只有一面/)-0.3),SOFT);
  const a=win(s,c(/always faces/,/永遠只有一面/)-0.2,c(/split in two/,/切成兩半/)-0.3);if(a>0){chip(L('ETERNAL DAY','永恆白天'),40,80,a,AMBER,24);chip(L('ETERNAL NIGHT','永恆黑夜'),W-250,80,a*ease((s-c(/eternal night/,/永遠是黑夜/))/0.4),CYAN,24);}
  punch(L('HALF BURNING · HALF FROZEN','一半燃燒 · 一半冰封'),s,c(/split in two/,/切成兩半/)-0.2,D+0.3,RED,H/2,ZH?100:90);},
'06_flare':(s,D,c,sc)=>{titleCard(sc,s,c(/In March 2016/,/2016/)-0.3,RED);
  chip(L('March 2016 · Proxima Centauri, our nearest star','2016 年 3 月 · 比鄰星，離我們最近的恆星'),40,80,win(s,c(/March 2016/,/2016/)-0.2,c(/sixty-eight/,/六十八/)-0.3),SOFT);
  const t6=c(/sixty-eight/,/六十八/);const a6=win(s,t6-0.3,c(/naked eye/,/肉眼/)+1.2);if(a6>0){dim(a6,0.5);txt('×'+counter(68,s,t6,1.0),W/2,H/2-10,{size:170,fam:'"Bebas Neue"',weight:400,color:RED,align:'center',a:a6,base:'middle'});txt(L('brighter in minutes — visible to the naked eye','幾分鐘內變亮 — 肉眼看得到'),W/2,H/2+90,{size:24,weight:800,color:SOFT,align:'center',a:a6});}
  chip(L('≥ 5 superflares every year','每年至少 5 次超級閃焰'),40,80,win(s,c(/five times/,/五次/)-0.3,c(/For its planet/,/對它的行星/)),AMBER);
  punch(L('OZONE STRIPPED','臭氧層被剝掉'),s,c(/ozone/,/臭氧/)-0.5,D+0.3,RED,H/2,ZH?110:120);},
'07_twilight':(s,D,c,sc)=>{titleCard(sc,s,c(/A red sun/,/一顆紅色/)-0.3,AMBER);
  chip(L('the only safe strip: between day and night','唯一的安全地帶：白天與黑夜之間'),40,80,win(s,c(/twilight zone/,/暮光地帶/)-0.2,c(/A red sun/,/一顆紅色/)+1.5),AMBER);
  punch(L('ONE FLARE FROM THE END','只差一次閃焰'),s,c(/one flare/,/一次閃焰/)-0.5,c(/Which brings/,/於是/)-0.1,RED,H/2,ZH?110:100);
  punch(L('BACK TO THE DARK','回到黑暗'),s,c(/maybe/,/因為也許/)-0.6,D+0.3,CYAN,H/2,130);},
'08_ice':(s,D,c,sc)=>{titleCard(sc,s,c(/Through kilometers/,/穿過好幾公里/)-0.2,CYAN);
  chip(L("REAL · Jupiter's moon Europa",'真實 · 木星的衛星「木衛二」'),40,80,win(s,c(/Europa/,/木衛二/)-0.3,c(/twice/,/兩倍/)-0.3),RED);
  punch(L("2× EARTH'S OCEANS",'地球海洋的 2 倍'),s,c(/twice/,/兩倍/)-0.3,c(/Ocean worlds/,/像這樣/)-0.1,CYAN,H/2,ZH?120:120);
  chip(L('ice-covered oceans may be the most common habitable places','冰下海洋，可能是宇宙最常見的可居住地'),40,80,win(s,c(/Ocean worlds/,/像這樣/)-0.2,D),SOFT);},
'09_furnace':(s,D,c,sc)=>{titleCard(sc,s,c(/Black smokers/,/黑煙囪/)-0.3,AMBER);
  punch('> 300 °C',s,c(/three hundred/,/三百度/)-0.3,c(/In 1977/,/1977/)-0.1,RED,H/2,170);
  chip(L('REAL · 1977 · Galápagos Rift · submersible Alvin','真實 · 1977 · 加拉巴哥裂谷 · 阿爾文號潛艇'),40,80,win(s,c(/1977/,/1977/)-0.2,c(/Giant tube/,/巨大的管蟲/)),RED);
  chip(L('giant tube worms · clams · crabs','巨大管蟲 · 蛤蜊 · 螃蟹'),40,80,win(s,c(/Giant tube/,/巨大的管蟲/)-0.2,c(/never needed/,/不需要太陽/)-0.2),AMBER);
  punch(L('LIFE WITHOUT THE SUN','不需要太陽的生命'),s,c(/never needed/,/不需要太陽/)-0.4,c(/Many scientists/,/很多科學家/)+0.4,CYAN,H/2,ZH?110:100);
  chip(L('where life on Earth may have begun','地球生命可能的起點'),40,80,win(s,c(/Many scientists/,/很多科學家/)-0.2,D),SOFT);},
'10_awake':(s,D,c,sc)=>{titleCard(sc,s,c(/In Earth's deep/,/在地球的深海/)-0.3,CYAN);
  const t3=c(/three out of/,/每四種/);const a3=win(s,t3-0.3,c(/So picture/,/所以想像/)-0.1);if(a3>0){dim(a3,0.45);txt(L('3 OUT OF 4','4 種有 3 種'),W/2,H/2-10,{size:150,fam:ZH?BIG:'"Bebas Neue"',weight:ZH?BIGW:400,color:CYAN,align:'center',a:a3,base:'middle'});txt(L('deep-sea animals make their own light','深海動物會自己發光'),W/2,H/2+90,{size:24,weight:800,color:SOFT,align:'center',a:a3});}
  punch(L('A GALAXY OF LIVING LIGHT','一整片活著的銀河'),s,c(/galaxy of living/,/活著的銀河/)-0.8,D+0.3,CYAN,H/2,ZH?100:90);},
'11_ark':(s,D,c)=>{punch(L('IT MAY NOT NEED ONE','它也許根本不需要'),s,c(/may not need/,/也許根本不需要/)-0.5,c(/If this gave/,/如果這集/)-0.1,CYAN,H/2,ZH?100:110);
  const b=win(s,c(/subscribe/,/訂閱/)-0.6,D+2);if(b>0){dim(b,0.55);const k=ease((s-c(/subscribe/,/訂閱/)+0.4)/0.4);g.save();g.globalAlpha=b*k;g.fillStyle='#E0302B';rr(W/2-160,H/2-60,320,80,14);g.fill();g.restore();txt(L('SUBSCRIBE','訂閱'),W/2,H/2-6,{size:ZH?40:48,fam:BIG,weight:BIGW,align:'center',a:b*k,shadow:false});
    txt(L('Next time, we go even deeper.','下一集，我們會潛得更深。'),W/2,H/2+80,{size:26,weight:400,color:SOFT,align:'center',a:b*ease((s-c(/Next time/,/下一集/)+0.2)/0.4)});txt(L('Thanks for watching · Void Atlas','感謝收看 · Void Atlas'),W/2,H/2+130,{size:22,weight:600,color:MUTED,align:'center',a:b*ease((s-D+2.2)/0.4)});}},
};
// ---------- captions ----------
function captions(sc,s){const T=sc.tokens;let k=-1;for(let j=0;j<T.length;j++){if(s>=T[j].t)k=j;else break;}if(k<0)return;
  const G=sc.groups,gi=G.findIndex(gr=>k>=gr[0]&&k<=gr[1]);if(gi<0)return;const [a0,a1]=G[gi];if(s>T[a1].t+1.4)return;
  g.save();g.font=font(ZH?38:36,800);const parts=[];for(let j=a0;j<=a1;j++)parts.push(T[j]);const sp=ZH?0:g.measureText(' ').width;const ws=parts.map(p=>g.measureText(p.w).width);const tw=ws.reduce((x,y)=>x+y,0)+sp*(parts.length-1);let x=W/2-tw/2;const y=H-56;
  g.fillStyle='rgba(0,0,0,.5)';rr(x-18,y-44,tw+36,60,10);g.fill();
  parts.forEach((p,j)=>{const idx=a0+j,on=idx<=k,key=p.key;g.fillStyle=key?AMBER:WHITE;g.globalAlpha=on?1:0.35;g.shadowColor='rgba(0,0,0,.9)';g.shadowBlur=10;g.fillText(p.w,x,y);if(idx===k&&!ZH){g.globalAlpha=1;g.fillRect(x,y+8,ws[j],3);}x+=ws[j]+sp;});g.restore();}
return {OV,captions,ease,clamp};
};
