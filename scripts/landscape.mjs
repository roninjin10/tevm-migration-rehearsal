// Original pixel landscape for the Meadow Co-op scene. No image inputs.
import {deflateSync, crc32} from 'node:zlib'
import {writeFileSync} from 'node:fs'
const W=454,H=110,scan=W*3+1, data=Buffer.alloc(scan*H)
let seed=274
function random(n=1){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(n*seed/2**32)}
function dot(x,y,c){
  x=Math.round(x); y=Math.round(y)
  if(x<0||x>=W||y<0||y>=H)return
  data.writeUIntBE(parseInt(c,16),y*scan+1+x*3,3)
}
function rect(x,y,w,h,c){for(let i=0;i<w;i++)for(let j=0;j<h;j++)dot(x+i,y+j,c)}
function line(x,y,u,v,c){
  const l=Math.max(Math.abs(u-x),Math.abs(v-y))
  for(let i=0;i<=l;i++)dot(x+(u-x)*i/l,y+(v-y)*i/l,c)
}
function oval(x,y,w,h,c){
  for(let j=-h;j<=h;j++) {
    const span=Math.round(w*Math.sqrt(1-(j/h)**2))
    rect(x-span,y+j,span*2+1,1,c)
  }
}
function tint(a,b,t){
  return [0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
}
for(let y=0;y<H;y++)rect(0,y,W,1,tint('b4bafe','ffdfc3',Math.min(1,y/55)))
oval(175,38,22,22,'ffe0bf')
oval(175,38,19,19,'fff4c4')
function cloud(x,y,k){
  const pile=[[-17,0,8,2],[-10,-3,8,4],[0,-5,9,7],[8,-3,7,5],[15,-1,6,3],[20,0,7,2]]
  for(const [u,v,w,h] of pile) oval(x+u*k,y+v*k,Math.round(w*k),Math.round(h*k),'ffede9')
  for(const [u,v,w,h] of pile)oval(x+u*k,y+v*k-1,Math.round(w*k),Math.round(h*k*.63),'fff8ed')
  rect(x-35*k,y+3,30*k,1,'ffe9e6');rect(x+18*k,y+4,17*k,1,'ffe9e6')
}
cloud(86,23,1.5);cloud(143,33,.7);cloud(236,17,.65);cloud(314,31,1.05);cloud(427,20,1.45)
rect(353,13,12,1,'ffece8');rect(359,11,7,1,'ffece8')
for (const [x,y] of [[125,16],[136,13],[146,18],[280,21],[287,18],[371,30]]){
  line(x-2,y-1,x,y+1,'65619b');line(x,y+1,x+2,y-1,'65619b')
}
function mountains(points,front,left,snow){
  for(let j=1;j<points.length;j++){
    const [x0,y0]=points[j-1], [x1,y1]=points[j]
    for(let i=x0;i<x1;i++){
      const y=Math.round(y0+(i-x0)*(y1-y0)/(x1-x0))+random(2)
      rect(i,y,1,80,front)
      if(y0>y1){
        const d=x1-i
        rect(i,y,1,d*.72+random(3)+1,left)
        if(snow&&y1<36&&d<8)rect(i,y,1,random(3)+2,'fff2ed')
      } else if(snow&&y0<36&&i-x0<6)rect(i,y,1,random(3)+1,'e4d7f1')
    }
  }
}
mountains([[0,42],[78,49],[104,33],[116,37],[124,32],[166,58],[190,45],[199,48],[224,32],[240,46],[282,24],[290,31],[300,26],[330,48],[350,42],[380,55],[408,32],[433,41],[454,34]],'a197e3','b7aff1',true)
mountains([[0,48],[90,61],[134,46],[153,53],[188,61],[221,48],[250,57],[271,45],[286,50],[305,44],[339,54],[364,48],[392,57],[420,46],[454,34]],'7a7ac6','888cdb')
for(let x=0;x<W;x++){
  const y=Math.round(61+4*Math.cos(x/26)+3*Math.sin(x/17))
  rect(x,y,1,H-y,'6169b2')
  rect(x,y-random(4),1,6,'626ab0')
  const l=Math.round(65+3*Math.sin(x/28))
  rect(x,l,1,29,'77bcca')
  if(random(6)==0)rect(x,l+random(5),random(14),1,'b2e2dd')
}
function field(f,c1,c2,c3){
  for(let x=0;x<W;x++){
    const y=Math.round(f(x))
    rect(x,y,1,H-y,c2)
    rect(x,y,1,3+random(2),c1)
    if(random(3)==1)rect(x,y+random(7)+4,random(6),1,c3)
  }
}
field(x=>68+7*Math.sin(x/33+2.8)+2*Math.sin(x/20),'addb8c','8dcd92','68b493')
function fir(x,y,h,dark,lit){
  rect(x-1,y-h*.8,2,h*.8,'534674')
  for(let i=0;i<h*.86;i++){
    const n=Math.ceil(i*.23-(i%Math.ceil(h/5))*.21)
    rect(x-n,y-h+i,n*2+1,2,dark)
    rect(x-n,y-h+i,n*.94+random(2),1,lit)
  }
}
for(let x=0;x<W;x+=random(6)+2){
  if(x>176&&x<202)continue
  const y=Math.round(75+5*Math.sin(x/36))
  fir(x,y,5+random(9),'438592','59a695')
}
field(x=>75+4*Math.sin(x/46+4)+2*Math.sin(x/21+2),'d1df7c','acd574','86c677')
function tree(x,y,w){
  rect(x-1,y-w*2,3,w*2,'654661')
  const leaves=['285776','2c807f','45a581','8ac973']
  for(const [u,v,r] of [[0,0,1],[.55,.1,.66],[-.62,.12,.72],[-.3,-.63,.7],[.32,-.52,.65]]){
    const xx=x+Math.round(w*u),yy=y-w*1.45+Math.round(w*v)
    oval(xx,yy,Math.round(w*r),Math.round(w*r*.85),leaves[0])
    oval(xx-1,yy-w*.22,Math.round(w*r),Math.round(w*r*.7),leaves[1])
    oval(xx-w*.22,yy-w*.42,Math.round(w*r*.84),Math.round(w*r*.53),leaves[2])
    oval(xx-w*.33,yy-w*.63,Math.round(w*r*.6),Math.max(1,Math.round(w*r*.25)),leaves[3])
  }
}
for (const [x,y,w] of [[101,79,13],[122,81,8],[148,81,5],[219,75,6],[258,72,8],[296,78,12],[309,72,10],[374,73,12],[391,73,8],[404,71,13],[447,73,10]])tree(x,y,w)
function mill(x,y){
  const ink='564974'
  for(let i=0;i<27;i++){
    const w=5+Math.floor(i/6)
    rect(x-w,y-26+i,w*2,1,ink)
    rect(x-w+1,y-26+i,w*2-2,1,'dc9c81')
    rect(x-w+1,y-26+i,w+1,1,'fff0bd')
  }
  rect(x-4,y-6,4,7,ink);rect(x-3,y-17,2,4,ink)
  for(let i=0;i<=9;i++){
    rect(x-i,y-34+i,i*2+1,1,ink)
    if(i>1)rect(x-i+2,y-34+i,i*1.2,1,'d25b59')
  }
  for(let j=0;j<4;j++){
    const a=Math.PI*.5*j+.58
    for(let t=2;t<=23;t++){
      for(let n=0;n<=(t<8?0:4);n++){
        const u=Math.round(x+t*Math.cos(a)-n*Math.sin(a))
        const v=Math.round(y-26+t*Math.sin(a)+n*Math.cos(a))
        rect(u,v,2,2,n==0||t===8||t===23||n===4?'604466':'fff2cb')
      }
    }
    line(x,y-26,x+24*Math.cos(a),y-26+24*Math.sin(a),ink)
  }
  rect(x-2,y-28,6,6,ink);rect(x-1,y-27,3,3,'ffd288')
}
mill(240,73)
function house(x,y,s){
  const ink='583e67', sun='fff1ca'
  rect(x-15*s,y-19*s,45*s,20*s,ink)
  rect(x-14*s,y-18*s,27*s,18*s,sun)
  rect(x+13*s,y-18*s,16*s,18*s,'e5a178')
  rect(x+13*s,y-34*s,5*s,11*s,ink)
  rect(x+14*s,y-34*s,3*s,11*s,'cb6558')
  rect(x+12*s,y-35*s,7*s,2*s,ink)
  for(let i=0;i<18*s;i++){
    const d=Math.round(i*1.05)
    rect(x-d,y-35*s+i,19*s+2*d,1,ink)
    if(i>1)rect(x-d+3,y-35*s+i,17*s+2*d-3,1,i>14*s?'ae455a':i%4==2?'e56051':'f37854')
    rect(x-d+2,y-35*s+i,2*d-4,1,ink)
    if(i>3)rect(x-d+4,y-35*s+i,2*d-8,1,sun)
  }
  rect(x+15*s,y-18*s,20*s,2*s,ink)
  rect(x-4*s,y-11*s,8*s,12*s,ink);rect(x-3*s,y-10*s,5*s,10*s,'af5352')
  for(const [u,v] of [[-10,-11],[7,-11],[17,-11],[24,-11],[-2,-23]]){
    rect(x+u*s,y+v*s,4*s,6*s,ink)
    rect(x+u*s,y+(v+1)*s,2*s,3*s,'7490b1')
    rect(x+(u-1)*s,y+(v+6)*s,6*s,1,'bd6755')
  }
}
house(283,74,.55);house(378,73,.65);house(334,77,1)
field(x=>84+8*Math.cos(x/39+1)+3*Math.sin(x/23),'9ecb6d','75b773','55a479')
for(let y=77;y<=110;y++){
  const dy=y-77
  const k=dy<12?334-dy*2:dy<19?310+(dy-12)*3:331-(dy-19)*4.5
  rect(k-4-dy*.45,y,7+dy*1.1,1,'e5ad74')
  rect(k-3-dy*.43,y,6+dy,1,'ffdc90')
  if(random(2))rect(k+random(6),y,random(6),1,'ffc37b')
}
function fence(x,y,n,dy){
  for(let i=0;i<n;i++){
    const a=x+i*10,b=y+dy*i
    for(const d of [2,5]){
      line(a,b-d,a+10,b+dy-d,'865461');line(a,b-d-1,a+10,b+dy-d-1,'f1bc83')
    }
    rect(a-1,b-7,3,9,'795063');rect(a-1,b-7,2,7,'d89363');rect(a-1,b-7,2,1,'ffe0a0')
  }
}
fence(193,90,10,-1);fence(355,84,8,1)
for(let x=0;x<420;x++){
  const u=random(W),v=random(27)+83
  if(u>273&&u<351)continue
  rect(u,v,2+random(3),1,['4d9e7b','97cd66','bbda7c','5ca470'][random(4)])
  if(random(8)==0)rect(u,v-1,2,2,['fff2b1','ff9072','ffc465'][random(3)])
}
for(const [x,y,h] of [[103,101,44],[125,108,55],[138,102,37],[413,91,38],[429,99,56],[444,90,67],[460,100,48]]){
  fir(x,y,h,'234667','336674')
}
for(const [x,y,w] of [[400,105,11],[420,111,13],[449,110,15],[108,114,15],[155,113,10],[167,118,11]])tree(x,y,w)
for(let x=0;x<W;x++){
  if(x>237&&x<361)continue
  const y=Math.round(111+6*Math.sin(x/14)-Math.max(0,x-370)*.23)
  rect(x,y-random(3),1,H-y+5,'285978')
  if(random(3)===0)rect(x,y-3,2,2,['7cc688','ec9477','94cf62','f6de84','58af93'][random(5)])
}
const int=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
const chunk=(key,raw)=>{const b=Buffer.concat([Buffer.from(key),raw]);return Buffer.concat([int(raw.length),b,int(crc32(b))])}
const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([int(W),int(H),Buffer.from([8,2,0,0,0])])),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))])
writeFileSync('public/meadow.png',png)
