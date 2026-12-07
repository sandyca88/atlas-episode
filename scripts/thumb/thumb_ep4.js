// EP4 thumbnails (1280x720), same layout as EP1–EP3: hook text top-left, hero right, 3 mini cards bottom-left
const {createCanvas,loadImage,registerFont}=require('/home/claude/render/node_modules/canvas');const fs=require('fs');
registerFont('/home/claude/render/fonts/bebas-neue-latin-400-normal.ttf',{family:'Bebas Neue'});
const W=1280,H=720,CJK='"Noto Sans CJK TC"',AMBER='#FAC775',CYAN='#7FE3FF',I='/mnt/user-data/uploads/ep4/images/';
function cover(g,im,x,y,w,h){const r=Math.max(w/im.width,h/im.height),sw=w/r,sh=h/r;g.drawImage(im,(im.width-sw)/2,(im.height-sh)/2,sw,sh,x,y,w,h);}
function txt(g,s,x,y,col,font,stroke){g.font=font;g.lineJoin='round';g.lineWidth=stroke;g.strokeStyle='rgba(0,0,0,.85)';g.strokeText(s,x,y);g.shadowColor='rgba(0,0,0,.7)';g.shadowBlur=24;g.fillStyle=col;g.fillText(s,x,y);g.shadowBlur=0;}
(async()=>{const hero=await loadImage('/home/claude/ep4/thumb/hero10.jpg')  /* CHANGE: EXIF-free copy */,life=await loadImage(I+'09_bioluminescent_abyss_life.jpg');
 const minis=[[await loadImage(I+'02_rogue_blackhole_flyby.jpg')],[await loadImage(I+'05_red_dwarf_superflare.jpg')],[await loadImage(I+'08_abyssal_hydrothermal_vents.jpg')]];
 for(const L of ['en','zh']){const c=createCanvas(W,H),g=c.getContext('2d');
  g.fillStyle='#000';g.fillRect(0,0,W,H);const hs=H*1.35/hero.height,hw=hero.width*hs,hh=hero.height*hs;g.drawImage(hero,780-0.3*hw,370-0.54*hh,hw,hh);  // CHANGE: whole planet visible, centred right
  const gr=g.createLinearGradient(0,0,W*0.72,0);gr.addColorStop(0,'rgba(0,0,0,.88)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);
  // glowing "life" porthole bottom-right
  const cx=1080,cy=520,R=150;g.save();g.beginPath();g.arc(cx,cy,R,0,7);g.clip();cover(g,life,cx-R*1.6,cy-R,R*3.2,R*2);g.restore();g.strokeStyle=CYAN;g.lineWidth=6;g.shadowColor=CYAN;g.shadowBlur=30;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();g.shadowBlur=0;
  if(L==='en'){txt(g,'NO SUN.',56,200,'#FFFFFF','190px "Bebas Neue"',14);txt(g,'BUT ALIVE?',56,370,CYAN,'180px "Bebas Neue"',14);}
  else{txt(g,'沒有太陽',58,200,'#FFFFFF',`900 140px ${CJK}`,14);txt(g,'卻有生命？',58,360,CYAN,`900 130px ${CJK}`,16);}
  minis.forEach(([im],i)=>{const x=40+i*150,y=H-170,w=130,h=130;g.save();g.beginPath();g.roundRect(x,y,w,h,12);g.clip();cover(g,im,x,y,w,h);g.restore();g.strokeStyle='#FFFFFF';g.lineWidth=4;g.beginPath();g.roundRect(x,y,w,h,12);g.stroke();});
  fs.writeFileSync(L==='en'?'EP4_Thumbnail_EN_no_sun.jpg':'EP4_封面_ZH_沒有太陽.jpg',c.toBuffer('image/jpeg',{quality:0.92}));}
 console.log('ok');})();
