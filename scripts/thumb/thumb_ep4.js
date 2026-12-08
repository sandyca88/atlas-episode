// EP4 thumbnails (1280x720), same layout as EP1–EP3: hook text top-left, hero right, 3 mini cards bottom-left
const {createCanvas,loadImage,registerFont}=require('/home/claude/render/node_modules/canvas');const fs=require('fs');
registerFont('/home/claude/render/fonts/bebas-neue-latin-400-normal.ttf',{family:'Bebas Neue'});
const W=1280,H=720,CJK='"Noto Sans CJK TC"',AMBER='#FAC775',CYAN='#7FE3FF',I='/mnt/user-data/uploads/ep4/images/';
function cover(g,im,x,y,w,h){const r=Math.max(w/im.width,h/im.height),sw=w/r,sh=h/r;g.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h);}
function txt(g,s,x,y,col,font,stroke){g.font=font;g.lineJoin='round';g.lineWidth=stroke;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(s,x,y);g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=24;g.fillStyle=col;g.fillText(s,x,y);g.shadowBlur=0;}
(async()=>{const hero=await loadImage('/home/claude/ep4/thumb/hero10.jpg')  /* CHANGE: EXIF-free copy */,life=await loadImage(I+'09_bioluminescent_abyss_life.jpg');
 const minis=[['#1',await loadImage(I+'00_intro_rogue_exile.jpg')],['#3',await loadImage(I+'02_rogue_blackhole_flyby.jpg')],['#6',await loadImage(I+'05_red_dwarf_superflare.jpg')]];  // CHANGE v2: numbered minis
 for(const L of ['en','zh']){const c=createCanvas(W,H),g=c.getContext('2d');
  // CHANGE v2: hero = the glowing life under the ice (Part 10), same layout as EP1–EP3
  cover(g,life,200,-30,W*1.12,H*1.12);
  const gr=g.createLinearGradient(0,0,W*0.7,0);gr.addColorStop(0,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(L==='en'){txt(g,'#10 COULD BE',56,200,'#FFFFFF','170px "Bebas Neue"',14);txt(g,'ALIVE',56,370,AMBER,'200px "Bebas Neue"',14);}
  else{txt(g,'第10階段',58,190,'#FFFFFF',`900 118px ${CJK}`,14);txt(g,'可能有生命',58,350,AMBER,`900 140px ${CJK}`,16);}
  minis.forEach(([n,im],i)=>{const x=40+i*150,y=H-170,w=130,h=130;g.save();g.beginPath();g.roundRect(x,y,w,h,12);g.clip();cover(g,im,x,y,w,h);g.restore();g.strokeStyle='#FFFFFF';g.lineWidth=4;g.beginPath();g.roundRect(x,y,w,h,12);g.stroke();g.font='46px "Bebas Neue"';g.lineWidth=6;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(n,x+12,y+48);g.fillStyle=AMBER;g.fillText(n,x+12,y+48);});
  fs.writeFileSync(L==='en'?'EP4_Thumbnail_EN_could_be_alive.jpg':'EP4_封面_ZH_可能有生命.jpg',c.toBuffer('image/jpeg',{quality:0.92}));}
 console.log('ok');})();
