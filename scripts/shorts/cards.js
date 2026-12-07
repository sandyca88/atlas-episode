// Shorts overlays: top title block (transparent PNG) + end card (full 1080x1920 PNG) per Short
const {createCanvas,registerFont}=require('/home/claude/render/node_modules/canvas');const fs=require('fs');
const F='/home/claude/render/fonts/';registerFont(F+'bebas-neue-latin-400-normal.ttf',{family:'Bebas Neue'});
registerFont(F+'inter-latin-600-normal.ttf',{family:'Inter',weight:'600'});registerFont(F+'inter-latin-800-normal.ttf',{family:'Inter',weight:'800'});
const W=1080,H=1920,AMBER='#FAC775',CJK='"Noto Sans CJK TC"';
const plan=JSON.parse(fs.readFileSync('plan.json'));fs.mkdirSync('png',{recursive:true});
function fit(g,txt,font,max,size){let s=size;do{g.font=font.replace('$',s);s-=4;}while(g.measureText(txt).width>max&&s>20);return s+4;}
function shadowText(g,t,x,y,fill){g.lineJoin='round';g.lineWidth=10;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y);}
plan.forEach((p,i)=>{const id=`${p.ep}_${p.lang}_${p.num}`;const zh=p.lang==='zh';
 // ---- top block (sits above the 16:9 video, which is placed at y=700) ----
 {const c=createCanvas(W,700),g=c.getContext('2d');g.textBaseline='alphabetic';
  g.font=zh?`700 34px ${CJK}`:'600 30px Inter';g.fillStyle=AMBER;g.textAlign='left';
  const lab=zh?p.series:p.series.split('').join(String.fromCharCode(8202));g.fillText(lab,64,250);
  g.fillStyle=AMBER;g.fillRect(64,272,120,5);
  g.font='210px "Bebas Neue"';const numTxt='#'+p.num;shadowText(g,numTxt,58,470,'#FFFFFF');const nw=g.measureText(numTxt).width;
  if(zh){const s=fit(g,p.name,`900 $px ${CJK}`,W-nw-150,110);g.font=`900 ${s}px ${CJK}`;shadowText(g,p.name,58+nw+30,450,AMBER);}
  else{const s=fit(g,p.name,'$px "Bebas Neue"',W-nw-150,130);g.font=`${s}px "Bebas Neue"`;
       const words=p.name.split(' ');if(g.measureText(p.name).width>W-nw-150||s<100){g.font='104px "Bebas Neue"';shadowText(g,words.slice(0,Math.ceil(words.length/2)).join(' '),58+nw+30,385,AMBER);shadowText(g,words.slice(Math.ceil(words.length/2)).join(' '),58+nw+30,475,AMBER);}
       else shadowText(g,p.name,58+nw+30,460,AMBER);}
  const sub=p.sub;const s2=fit(g,sub,zh?`700 $px ${CJK}`:'600 $px Inter',W-140,zh?46:40);g.font=zh?`700 ${s2}px ${CJK}`:`600 ${s2}px Inter`;shadowText(g,sub,64,560,'#E8ECF4');
  fs.writeFileSync(`png/${id}_top.png`,c.toBuffer('image/png'));}
 // ---- end card ----
 {const c=createCanvas(W,H),g=c.getContext('2d');g.fillStyle='rgba(4,8,16,.82)';g.fillRect(0,0,W,H);g.textAlign='center';
  const l1=zh?'完整倒數 #8 → #1':'THE FULL COUNTDOWN';const l2=zh?'看完整版 ↓':(p.num===1?'SEE ALL 8 ↓':`WHAT'S #${p.num-1}? ↓`);
  const l3=zh?'點下方「相關影片」':'Tap the related video below';
  g.font=zh?`900 92px ${CJK}`:'150px "Bebas Neue"';shadowText(g,l1,W/2,820,'#FFFFFF');
  g.font=zh?`900 120px ${CJK}`:'190px "Bebas Neue"';shadowText(g,l2,W/2,1010,AMBER);
  g.font=zh?`700 46px ${CJK}`:'600 44px Inter';shadowText(g,l3,W/2,1110,'#C9D2E0');
  fs.writeFileSync(`png/${id}_end.png`,c.toBuffer('image/png'));}
});console.log('cards',plan.length);
