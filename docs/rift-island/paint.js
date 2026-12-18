// all coordinates are map pixels; drawn at 1x then doubled
const R=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const E=(g,c,cx,cy,rx,ry)=>{for(let y=-ry;y<=ry;y++){const h=Math.round(rx*Math.sqrt(1-(y/(ry+.5))**2));R(g,c,cx-h,cy+y,h*2,1)}};
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const layer=(fn)=>{const c=document.createElement('canvas');c.width=576;c.height=560;const g=c.getContext('2d');fn(g);
  const d=g.getImageData(0,0,576,560),a=d.data,out=new ImageData(new Uint8ClampedArray(a),576,560);
  for(let y=1;y<559;y++)for(let x=1;x<575;x++){const i=(y*576+x)*4;if(a[i+3]<40&&(a[i-1]>200||a[i+7]>200||a[i-576*4+3]>200||a[i+576*4+3]>200)){out.data.set([27,18,38,255],i)}}
  g.putImageData(out,0,0);return c};
const shadow=(g,cx,cy,rx,ry)=>E(g,'rgba(14,8,34,.42)',cx+10,cy,rx,ry);
// a round stone drum, lit from the left
const drum=(g,cx,top,bot,rx,pal)=>{for(let x=-rx;x<rx;x++){const t=(x+rx)/(2*rx),c=pal[t<.14?1:t<.45?0:t<.72?1:t<.9?2:3],sag=Math.round(5*Math.sqrt(1-(x/rx)**2));R(g,c,cx+x,top,1,bot-top+sag);for(let y=top+6;y<bot+sag;y+=7)R(g,'rgba(40,28,70,.25)',cx+x,y)}
  for(let y=top+6,r=0;y<bot;y+=7,r++)for(let x=-rx+4+(r%2)*6;x<rx-3;x+=12)R(g,'rgba(40,28,70,.3)',cx+x,y-6,1,6)};
const STONE=['#e4deef','#c6bfd8','#978fb0','#6f678c'];
const arch=(g,cx,base,w,h,fill)=>{E(g,fill,cx,base-h+w/2,w/2,w/2);R(g,fill,cx-w/2,base-h+w/2,w,h-w/2)};

function hourglass(g){
  const cx=288,base=182;
  // three round steps
  [[58,0],[50,-6],[43,-12]].forEach(([r,d])=>{E(g,'#6f678c',cx,base+d+4,r,11);E(g,'#c6bfd8',cx,base+d,r,11);E(g,'#e4deef',cx,base+d-1,r-3,9)});
  drum(g,cx,base-44,base-14,34,STONE);
  E(g,'#e4deef',cx,base-44,38,9);E(g,'#b5add0',cx,base-45,32,7);
  // door, warm light inside
  arch(g,cx,base-7,22,32,'#3a2a55');arch(g,cx,base-8,17,28,'#ffb85a');arch(g,cx,base-8,11,23,'#ffe3a0');R(g,'#7a4a2a',cx-1,base-30,2,23);
  for(const dx of[-24,22]){R(g,'#2a2048',cx+dx-1,base-33,6,11);R(g,'#ffd27a',cx+dx,base-32,4,9)}
  // the glass: two bulbs and the falling sand
  const top=base-132,mid=base-90,bot=base-48;
  for(let y=top;y<=bot;y++){const t=Math.abs(y-mid)/(mid-top),w=Math.round(3+23*Math.sin(Math.min(1,t*1.15)*Math.PI/2)*(t>.9?1-(t-.9)*2:1));
    R(g,'#2f5f8a',cx-w,y,w*2,1);R(g,'#4f93b8',cx-w+2,y,Math.max(1,w*2-6),1);R(g,'#bdf3ff',cx-w+3,y,2,1);R(g,'#1e3c66',cx+w-3,y,3,1);
    if(y>mid-22&&y<mid-1){R(g,'#e39a2e',cx-w+4,y,w*2-8,1);R(g,'#ffd75e',cx-w+4,y,w-2,1)}
    const h=y-(bot-20);if(h>0){const sw=Math.min(w-3,Math.round(h*1.5));R(g,'#e39a2e',cx-sw,y,sw*2,1);R(g,'#ffd75e',cx-sw,y,sw,1)}}
  R(g,'#fff3b8',cx-1,mid-2,2,30);for(let i=0;i<26;i++)R(g,'#ffe79a',cx-9+rnd()*18,mid+6+rnd()*18);
  // brass frame: two bowed pillars and two collars
  for(const s of[-1,1])for(let y=top-4;y<base-44;y++){const t=(y-top)/(bot-top),x=cx+s*Math.round(33+4*Math.sin(t*Math.PI))-2;R(g,'#8a6226',x,y,5,1);R(g,'#f0c86a',x+(s<0?1:0),y,2,1)}
  for(const y of[top-6,bot]){E(g,'#8a6226',cx,y+4,39,7);E(g,'#d9a845',cx,y+1,39,7);E(g,'#ffe08a',cx,y,33,4)}
  R(g,'#d9a845',cx-10,mid-2,20,4);R(g,'#fff0b0',cx-10,mid-2,20,1);
  // cap dome and crescent
  for(let y=0;y<20;y++){const w=Math.round(30*Math.sqrt(1-((19-y)/20)**2));R(g,'#2b3a78',cx-w,top-26+y,w*2,1);R(g,'#4a63b0',cx-w+2,top-26+y,w*.7,1);R(g,'#1c2450',cx+w*.55,top-26+y,w*.45,1)}
  R(g,'#d9a845',cx-32,top-7,64,3);R(g,'#d9a845',cx-1,top-36,3,11);E(g,'#ffe08a',cx,top-42,6,6);E(g,'rgba(0,0,0,0)',cx,top-42,1,1);
  g.save();g.globalCompositeOperation='destination-out';E(g,'#000',cx+3,top-44,5,5);g.restore();
}
function arena(g){
  const cx=126,base=188;
  E(g,'#6f678c',cx,base+4,60,17);E(g,'#c6bfd8',cx,base,60,17);E(g,'#978fb0',cx,base-2,52,13);
  // back wall of the rotunda, curved, with tall windows
  drum(g,cx,base-50,base-4,46,['#b9b0d2','#978fb0','#77709a','#554f78']);
  for(const dx of[-33,-22,22,33]){arch(g,cx+dx,base-14,7,26,'#2a1d4a');arch(g,cx+dx,base-15,4,22,'#a46bff')}
  // the way down
  arch(g,cx,base+2,34,46,'#e4deef');arch(g,cx,base+2,28,42,'#0a0616');
  ['#8d7fb8','#665896','#453a70','#2c2350'].forEach((c,i)=>{R(g,c,cx-13+i*2,base-2-i*6,26-i*4,4);R(g,'rgba(255,255,255,.25)',cx-13+i*2,base-2-i*6,26-i*4,1)});
  E(g,'#c98aff',cx,base-25,4,6);E(g,'#f2e2ff',cx,base-25,2,3);
  // columns
  for(const dx of[-50,-18,18,50]){const h=Math.abs(dx)>30?54:64,y=base+(Math.abs(dx)>30?-2:4);E(g,'#978fb0',cx+dx,y,7,3);R(g,'#c6bfd8',cx+dx-4,y-h,9,h);R(g,'#eee9f7',cx+dx-4,y-h,3,h);R(g,'#77709a',cx+dx+3,y-h,2,h);R(g,'#eee9f7',cx+dx-6,y-h-4,13,4);R(g,'#978fb0',cx+dx-6,y-h,13,2)}
  // ring beam, and a great tilted brass orrery ring floating above
  R(g,'#e4deef',cx-56,base-66,112,5);R(g,'#77709a',cx-56,base-61,112,3);
  for(let a=0;a<6.29;a+=.012){const x=cx+40*Math.cos(a),y=base-84+11*Math.sin(a)+9*Math.cos(a);R(g,Math.sin(a)>0?'#f0c86a':'#8a6226',x,y,3,3)}
  for(let y=-15;y<=15;y++){const w=Math.round(9*(1-Math.abs(y)/16));R(g,'#8a4fe0',cx-w,base-84+y,w*2,1);R(g,'#d9b4ff',cx-w,base-84+y,w,1)}
  for(const dx of[-58,54]){R(g,'#4a4460',cx+dx+1,base-6,4,16);R(g,'#d9a845',cx+dx-2,base-9,10,3);E(g,'#a46bff',cx+dx+3,base-15,4,6);E(g,'#f2e2ff',cx+dx+3,base-13,2,3)}
}
function tree(g){
  const cx=450,base=192;
  // roots and trunk
  for(let y=base-70;y<=base;y++){const t=(y-(base-70))/70,w=Math.round(14+4*Math.sin(t*5)+20*t**4),s=Math.round(4*Math.sin(t*3.5));
    R(g,'#5a3a4e',cx+s-w,y,w*2,1);R(g,'#8a5e66',cx+s-w+2,y,w*.6,1);R(g,'#3a2438',cx+s+w*.45,y,w*.55,1)}
  for(const[dx,len]of[[-34,16],[-22,22],[20,24],[36,14]]){for(let i=0;i<len;i++){const x=cx+dx*(.5+.5*i/len)+(dx<0?-i*.3:i*.3);R(g,'#5a3a4e',x,base-6+i*.4,6-i/5,4)}}
  for(let i=0;i<22;i++)R(g,'#3a2438',cx-12+rnd()*24,base-66+rnd()*56,1,4+rnd()*7);
  // library door and round windows
  arch(g,cx,base+1,22,30,'#c99a52');arch(g,cx,base+1,18,27,'#3a2038');arch(g,cx,base,13,23,'#ffcf74');
  for(const[x,y,r]of[[-8,-46,5],[9,-58,4]]){E(g,'#c99a52',cx+x,base+y,r+1,r+1);E(g,'#ffdf8a',cx+x,base+y,r-1,r-1);R(g,'#7a4a2a',cx+x-r,base+y,r*2,1);R(g,'#7a4a2a',cx+x,base+y-r,1,r*2)}
  // canopy: dark underneath, lighter on top
  const clumps=[[-42,-76,26,18],[40,-78,28,19],[-18,-84,30,20],[18,-88,30,20],[-32,-98,26,18],[30,-102,26,18],[0,-108,32,22],[-2,-90,30,18]];
  for(const[x,y,rx,ry]of clumps)E(g,'#3b2f6e',cx+x,base+y+5,rx,ry);
  for(const[x,y,rx,ry]of clumps){E(g,'#5b4aa0',cx+x,base+y,rx-2,ry-3);E(g,'#7d6cc4',cx+x-4,base+y-4,rx-9,ry-8)}
  for(let i=0;i<520;i++){const[x,y,rx,ry]=clumps[i%8],a=rnd()*6.28,d=Math.sqrt(rnd()),px=cx+x+Math.cos(a)*rx*d,py=base+y+Math.sin(a)*ry*d;R(g,py<base+y-4?(rnd()<.3?'#d9f6ff':'#9fb0ee'):(rnd()<.5?'#6f5cb4':'#46387e'),px,py,2,2)}
  // hanging lanterns and pages
  for(const[x,y,l]of[[-52,-64,16],[-30,-66,26],[30,-66,22],[52,-68,14]]){R(g,'#2a1d3a',cx+x+2,base+y,1,l);R(g,'#d9a845',cx+x,base+y+l,5,2);R(g,'#ffdf8a',cx+x,base+y+l+2,5,6);R(g,'#d9a845',cx+x,base+y+l+8,5,1)}
}
function crystals(g,x,y){for(const[dx,h,w]of[[-7,11,3],[0,20,4],[8,13,3]]){for(let i=0;i<h;i++){const ww=i<5?Math.ceil(w*i/5):w;R(g,'#6a3fb0',x+dx-ww,y-h+i,ww*2,1);R(g,'#c98aff',x+dx-ww,y-h+i,ww,1)}R(g,'#f2e2ff',x+dx-1,y-h+3,1,h-6)}E(g,'#4a4460',x,y,15,3)}
function pool(g,cx,cy){E(g,'#c6bfd8',cx,cy,34,13);E(g,'#6f678c',cx,cy,31,11);E(g,'#24407a',cx,cy+1,29,9);E(g,'#3a67a8',cx-4,cy+2,20,5);for(let i=0;i<14;i++)R(g,i%3?'#9fd8ff':'#fff',cx-24+rnd()*48,cy-5+rnd()*11,i%4?1:3,1)}
function rock(g,x,y,r){for(let i=0;i<r*1.6;i++){const w=r*(1-i/(r*1.6));R(g,i<3?'#4e8a50':i%5?'#4a4368':'#383256',x-w,y+i,w*2,1)}crystals(g,x,y)}
