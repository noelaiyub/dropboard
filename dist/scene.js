/* A low-resolution landscape drawn on a fixed pixel grid. */
(()=>{
let paint;
function drawScene(){
 const canvas=document.getElementById("scene"),ctx=canvas.getContext("2d"),H=132;
 const W=canvas.width=Math.ceil(canvas.clientWidth*H/canvas.clientHeight);
 canvas.height=H;
 let seed=345;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const range=(a,b)=>Math.floor(rand()*(b-a+1))+a;
 const small=canvas.clientWidth<760;
 const X=Math.floor(W/2+Math.min(W,540)*.305);
 const hero=canvas.parentElement
 // Each ramp runs from the foreground pines to the brightest waterfall pixels.
 // Ethereum keeps the original hand-picked shades.
 const base='110d2b 180e41 231544 261456 271448 291954 2a1451 301963 392567 3c286e 492175 562f89 5c367f 602e91 7d3f9c 8037aa 8038ac 995294 9b4fd9 a950c4 cc5aed 7944dc 993ddb d081ff fa6ee9 f46adb f786f3 ff80cc ff88d4 f894c7 ffbee9 ffc4e1 fff3ff 1a74ba 2253be 2272ca 268cdb 3460b8 3566d7 723cc7 c073ff ffbcee ac8fee90 ffd0fe aaffff77 fff4a9'.split(' ')
 const palettes=[
  base,
  // BTC • terracotta, ember and peach
  '1c101e 30121f 371827 451b2a 401729 522032 431827 60232d 732b39 782e3a 84303a 9c3d37 994338 983536 c35438 bb4631 c54c30 e77c46 e46734 d66536 ff9034 e56129 ff7728 ffd083 ffa231 ff993f ffbc64 ff936c ffab67 ffaf69 ffe1ab ffdf9c fff8dd a13936 b7482b cf5e29 f7812e cb5a31 e37539 b64420 ff9235 ffdb8d ffb98590 ffe4bb fff3cf77 fff4c2',
  // BNB • smoky bronze and luminous gold
  '14111b 261b20 2e2221 38271b 35231f 41301f 3b2918 523816 5c401e 634621 74501b 805b20 8b651c 905d1b a87924 a87018 b77b18 cd962b d49719 c99024 f8b919 d89413 f7ab0f ffe381 ffc522 ffcc31 ffdf61 ffd260 ffdb51 ffe27b fff7b1 fff2a2 fffde2 9a6219 b67a1c d89120 eeb52e ca8717 e8a621 b77711 ffc52d fff49a ffe39790 fff4be fffeb177 fffbdc',
  // SOL • midnight indigo, aqua and violet
  '080f25 121444 0c203c 261c60 172455 123653 102746 182c5c 16496a 235579 373088 196681 234884 4536a2 218e99 5641cd 6945cf 277b9b 8760ef 269ea3 b376ff 00cdaf 11dfba 85ffe0 66cbff 16ebb9 72ffdf 42efdf 57ffde 49ffd8 b3fff2 afffe6 edffff 296ec6 258da7 2685d4 26cce5 259da9 1faba6 7748d6 bd74ff 82ffeb 74ffe990 b5faff b2fffa77 b6fff6'
 ].map((row,i)=>i?row.split(' '):row)
 const skies=['ec539c 732fa7 251342 271146 682f83','ff9844 a23832 341a29 471829 943825','ffdf64 946318 2d2118 423017 86591b','43ffd0 17678f 151a3c 34206c 15677d'].map(row=>row.split(' ').map(hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16))))
 const buffer=()=>document.createElement('canvas')
 let colors={}
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=colors[c]||c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 function gem(x,y){
  for(let j=0;j<=36;j++){
   let w=Math.round(j*.61);
   let h=Math.round(j*.61);
   for(let i=-w;i<=w;i++){
    let edge=Math.abs(i),z=j-edge*.51;
    let col=i<0?(j<25+edge*.5?'#d297ff':'#763cd6'):(j<25+edge*.5?'#9147f3':'#46138e');
    if(edge>=h-1||i===0||j===Math.round(25+edge*.5))col=i<0?'#ffe7fd':'#d772ff';
    if(edge===w)col='#f7b5ff';
    rect(x+i,y+j,1,1,col)
   }
  }
  for(let i=-22;i<=22;i++){
   let a=Math.abs(i),t=36+Math.round((22-a)*.53);
   rect(x+i,y+36,1,t-35,i<0?'#9c5aff':'#4a1a8d');
   rect(x+i,y+t,1,1,'#f496ff');
   let b=39+Math.round((22-a)*.54);
   rect(x+i,y+b,1,Math.round(69-a*1.35)-b+1,i<0?'#ff9ddc':'#ae4fef');
   rect(x+i,y+b,1,1,i<0?'#fff0fb':'#ffb4ff');
   rect(x+i,y+Math.round(69-a*1.35),1,2,'#ffafff')
  }
 }
 function landscape(ramp){
 seed=345
 colors=Object.fromEntries(base.map((hex,i)=>['#'+hex,'#'+ramp[i]]))
 ctx.clearRect(0,0,W,H)
 for(let k=0;k<180;k++){let x=range(0,W),y=range(0,72);rect(x,y,1,1,k%3?'#ac8fee90':'#ffd0fe')}
 function cloud(x,y,s,alpha){
  ctx.globalAlpha=alpha*.28;
  for(let [a,b,d,h] of [[-38,-1,80,2],[-27,-4,57,4],[-24,-7,19,3],[-20,-9,11,3],[-14,-12,24,12],[-11,-15,17,3],[-7,-17,10,2],[8,-8,15,6],[11,-10,7,2],[23,-6,9,5],[32,-3,4,3],[-46,3,26,1],[8,4,23,1],[45,0,6,1]])rect(x+a*s,y+b*s,d*s,h*s,'#ff80cc');
  ctx.globalAlpha=1
 }
 cloud(X-89,34,.78,.89);cloud(X+92,29,1.23,.88);cloud(X-136,68,1.31,.87);
 cloud(X-57,63,.48,.88);cloud(X+51,53,.6,.82);cloud(X+153,68,2,.89);cloud(X-190,9,.82,.55);
 cloud(4,54,.8,.52);cloud(X-257,91,.75,.6);
 function pine(x,y,h,c,lit){
  let w=.21*h;
  rect(x,y-h,1,h,c);
  for(let j=1;j<h-1;j++){
   let l=Math.round(w*(.25+.75*j/h)*(.65+((j%Math.ceil(h/4))/Math.ceil(h/4))*.65));
   if(j<3)l=0;
   rect(x-l,y-h+j,2*l+1,1,c);
   if(lit&&rand()<.8)rect(x-l,y-h+j,Math.floor(l*.8),1,lit)
  }
 }
 for(let [k,y,c] of [[0,74,'#7d3f9c'],[1,88,'#562f89'],[2,99,'#392567'],[3,113,'#291954']]){
  let noise=0;
  for(let x=0;x<W;x++){
   let u=x-X;
   noise=.87*noise+(rand()-.5)*2.7;
   let h=Math.floor(y+Math.sin(u/21+k*3)*7+Math.sin(u/9+k)*3+noise+Math.max(0,(-u-70)*.29)-Math.max(0,(u-62)*.49));
   h=Math.max(h,43+5*k);
   if(x<66)h=Math.min(h,Math.floor(92+9*k+x*.64+Math.sin(x*.21)*3+noise));
   rect(x,h,1,H,c);
   if(k>0&&rand()<.43)pine(x,h+4,range(4,k*5+3),c);
  }
 }
 for(let y=110;y<H;y++)rect(0,y,W,1,y<115?'#995294':'#5c367f');
 for(let k=0;k<130;k++)rect(range(X-185,X+168),range(110,132),range(2,22),1,rand()>.45?'#f894c7':'#3c286e');
 for(let i=0;i<145;i++){
  let x=X+55+i,y=Math.round(130-i*.45+Math.sin(i/8)*3);
  rect(x,y,1,H,'#231544');if(rand()<.4)pine(x,y+2,range(9,30),'#231544');
  if(i>20){rect(x,y+13,1,H,'#110d2b');if(rand()<.21)pine(x,y+18,range(14,39),'#110d2b','#271448')}
 }

 function island(cx,cy,r,main){
  let n=0;
  for(let i=-r;i<=r;i++){
   let x=cx+i;
   let d=1-Math.abs(i/r);
   if(rand()<.22)n=range(-4,5);
   let h=Math.round((d*.52+.18)*r+n*r/38+Math.sin(i*.49)*r*.06);
   let a=Math.floor(Math.sin(i*.24)*1.5+cy);
   let cols=i<0?['#602e91','#8038ac','#9b4fd9','#cc5aed']:['#180e41','#261456','#492175','#8037aa'];
   if(i%4===0||i===-r)seed+=3;
   rect(x,a,1,h,cols[Math.abs(Math.floor(i/4))%3]);
   rect(x,a,1,h*(.27+.21*Math.cos(i*.41)),cols[3]);
   rect(x,a+1,1,range(1,4),'#301963');
   rect(x,a-2,1,3,'#7944dc');rect(x,a-3,1,2,'#f46adb');
   if(rand()>.45)rect(x,a-range(4,5),1,2,'#ff88d4');
   if(main&&rand()<.2)rect(x,a+range(2,7),1,range(1,5),'#1a74ba');
  }
  rect(cx-r+4,cy-4,2*r-10,2,'#ffbee9');
  if(main){
   for(let [x,y] of [[-33,18],[-28,26],[-23,15],[-17,9],[19,14],[26,22],[32,13],[36,8]])pine(cx+x,cy-3,y,'#2a1451','#a950c4');
   for(let i=-30;i<=30;i++)rect(cx+i,cy-4-range(0,1),1,2,rand()>.48?'#f786f3':'#ffc4e1');
   rect(cx-12,cy-4,22,1,'#268cdb');rect(cx-8,cy-5,15,2,'#2272ca');
   for(let [x,w] of [[-21,7],[13,4],[20,2]]){
    for(let i=0;i<w;i++){
     rect(cx+x+i,cy-3,1,H-cy+4,['#993ddb','#d081ff','#fff3ff','#fa6ee9'][i%4]);
     rect(cx+x+i,cy-2,1,range(2,32),'#aaffff77')
    }
   }
  }
 }
 island(X-87,82,13,false);pine(X-89,79,10,'#3566d7');island(X+69,57,11,false);pine(X+71,54,11,'#2253be');
 island(X,86,42,true);
 function sparkle(x,y,n,c){
   for(let i=1;i<n+1;i++){let a=Math.floor(n/i*.52);rect(x-a,y-i,2*a+1,1,c);rect(x-a,y+i,2*a+1,1,c)}
   rect(x-n,y,2*n+1,1,c)
 }
 for(let [x,y,r] of [[-30,20,4],[33,34,4],[-47,46,2],[16,11,2],[48,21,2],[-61,13,2],[-26,53,2],[53,65,2],[-105,53,3],[-162,37,2]])sparkle(X+x,y,r,r===4?'#fff4a9':'white');
 function cube(x,y,r){
  for(let i=-r;i<r;i++){
   let j=Math.floor(Math.abs(i)*.5);
   rect(x+i,y+j,1,r,'#ffbcee');rect(x+i,y+r-j,1,r,i<0?'#c073ff':'#723cc7');
  }
 }
 cube(X-59,35,6);cube(X+44,46,5);cube(X-60,92,4);cube(X+55,86,3);
 for(let [x,y] of [[-136,50],[-129,46],[-117,51],[81,36],[89,32]]){
  rect(X+x,y,2,1,'#3460b8');rect(X+x+2,y+1,2,1,'#3460b8');rect(X+x+4,y,2,1,'#3460b8')
 }
 const layer=buffer();layer.width=W;layer.height=H;layer.getContext('2d').drawImage(canvas,0,0)
 return layer
 }
 const layers=palettes.map(landscape)
 colors={}
 function bitcoin(x){
  const glyph=[
   '   # #     ','   # #     ',' ########  ','  ##   ### ','  ##    ## ',
   '  ##   ### ','  #######  ','  ##   ### ','  ##    ###','  ##    ###',
   '  ##   ### ',' ########  ','   # #     ','   # #     ']
  for(let j=-29;j<=32;j++)for(let i=-29;i<=29;i++){
   const r=Math.hypot(i,j),v=i+j
   if(r>29){
    if(Math.hypot(i,j-3)<=29)rect(x+i,39+j,1,1,i%4===0?'#ff996b':'#9e3965')
    continue
   }
   const u=Math.floor((i*.97+j*.245)/3+5.6),t=Math.floor((j*.97-i*.245)/3+7)
   let c=r>28?'#fff4bc':r>25?(v<0?'#ffdf79':'#ffa13d'):r>24?'#ac4628':r>23?'#ffde7a':v<-14?'#ffb544':v<12?'#ff901d':'#f16b24'
   if(r<23&&glyph[t]?.[u]==='#')c=v<4?'#fffde3':'#ffe9a4'
   else if(r<23&&glyph[t-1]?.[u]==='#')c='#cb5526'
   rect(x+i,39+j,1,1,c)
  }
 }
 function binance(x){
  for(let depth=3;depth>=0;depth--)for(let j=-31;j<=31;j++)for(let i=-31;i<=31;i++){
   const a=Math.abs(i),b=Math.abs(j),d=a+b
   if(d<=8||(d>=20&&d<=31&&(b>=10||a-b>=20))){
    const edge=d===31||d===20||d===8||b===10||a-b===20
    rect(x+i,39+j+depth,1,1,depth?'#bc672d':edge?'#fff7ae':j<0?(i<0?'#ffed79':'#ffce26'):(i<0?'#ffcc21':'#ffa81e'))
   }
  }
 }
 function solana(x){
  for(let k=0;k<3;k++){
   const colors=[['#9affdc','#23f4ac','#18ccb9','#087c89'],['#9fffff','#47dfee','#7794ff','#5746b1'],['#f9bcff','#ce69ff','#9645fa','#5f279b']][k]
   for(let j=0;j<13;j++){
    const left=x-30+(k===1?j:12-j),y=15+k*18+j
    rect(left,y+3,49,1,colors[3])
    rect(left,y,49,1,j===0?colors[0]:colors[2])
    rect(left,y,30-j,1,j===0?colors[0]:colors[1])
    rect(left,y,1,1,colors[0])
   }
  }
 }
 const library=[[x=>gem(x,5),'#bf58ff88'],[bitcoin,'#ff904b99'],[binance,'#ffcd467d'],[solana,'#4ce2dc80']]
 const sprites=library.map(([draw,color])=>{
  const tile=buffer();tile.width=100;tile.height=90
  ctx.clearRect(0,0,W,H)
  const halo=ctx.createRadialGradient(50,40,10,50,40,48)
  halo.addColorStop(0,color);halo.addColorStop(1,color.slice(0,7)+'00')
  rect(0,0,100,90,halo);draw(50)
  tile.getContext('2d').drawImage(canvas,0,0)
  return tile
 })
 paint=(from,to=from,t=0)=>{
  ctx.clearRect(0,0,W,H);ctx.drawImage(layers[from],0,0)
  if(t){ctx.globalAlpha=t;ctx.drawImage(layers[to],0,0);ctx.globalAlpha=1}
  skies[from].forEach((rgb,k)=>{
   const mix=rgb.map((v,j)=>Math.round(v+(skies[to][k][j]-v)*t))
   hero.style.setProperty('--sky'+k,'rgb('+mix.join(',')+')')
  })
  function show(i,dx,opacity){
   ctx.globalAlpha=opacity;ctx.drawImage(sprites[i],X-50+Math.round(dx),0)
  }
  show(from,-46*t,Math.max(0,1-t*1.85))
  if(t)show(to,46*(1-t),Math.max(0,1-(1-t)*1.85))
  ctx.globalAlpha=1
 }
 paint(index)
}
const bar=document.createElement('div')
bar.className='art-controls';bar.setAttribute('role','group');bar.setAttribute('aria-label','Island artwork')
document.querySelector('.hero').append(bar)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let index=0,paused=reduced.matches,visible=true,timer,frame
const dots=['Ethereum','Bitcoin','Binance','Solana'].map((name,i)=>{
 const b=document.createElement('button');b.type='button';b.title=name;b.setAttribute('aria-label','Show '+name)
 b.onclick=()=>{index=i;restart()};bar.append(b);return b
})
const toggle=document.createElement('button');toggle.type='button';bar.append(toggle)
toggle.onclick=()=>{paused=!paused;restart()}
function restart(){
 clearTimeout(timer);cancelAnimationFrame(frame);paint(index)
 dots.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
 toggle.title=(paused?'Play':'Pause')+' artwork';toggle.setAttribute('aria-label',toggle.title)
 toggle.className=paused?'play-art':'pause-art'
 if(!paused&&visible&&!document.hidden)timer=setTimeout(advance,6100)
}
function advance(){
 const next=(index+1)%dots.length,start=performance.now()
 function slide(now){
  const t=Math.min(1,(now-start)/1150)
  if(t>=1||reduced.matches){index=next;restart();return}
  paint(index,next,t*t*(3-2*t));frame=requestAnimationFrame(slide)
 }
 frame=requestAnimationFrame(slide)
}
drawScene();restart()
window.addEventListener('resize',()=>{drawScene();restart()})
document.addEventListener('visibilitychange',restart)
reduced.addEventListener('change',()=>{paused=reduced.matches;restart()})
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;restart()}).observe(bar.parentNode)
})()
