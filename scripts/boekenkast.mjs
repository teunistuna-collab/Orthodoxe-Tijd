// Tekent het hout van de boekenkast (plank, achterwand) en het papier van de bladzijde op Boeken.
// Gebruik: node scripts/boekenkast.mjs
import sharp from 'sharp';
const uit = 'public/images/boeken';
const rnd=(x,y,s)=>{let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1274126177);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const mod=(a,n)=>((a%n)+n)%n,gl=t=>t*t*(3-2*t);
const ruis=(x,y,s,px=1e6,py=1e6)=>{const X=Math.floor(x),Y=Math.floor(y),a=gl(x-X),b=gl(y-Y),r=(i,j)=>rnd(mod(X+i,px),mod(Y+j,py),s);return(r(0,0)*(1-a)+r(1,0)*a)*(1-b)+(r(0,1)*(1-a)+r(1,1)*a)*b};
const K=[[34,15,7],[72,37,18],[112,64,33],[150,94,52]];
const kleur=t=>{t=Math.max(0,Math.min(.999,t))*3;const i=t|0,f=t-i;return K[i].map((c,n)=>c+(K[i+1][n]-c)*f)};
// l = langs de nerf, d = dwars; L = lengte waarna het patroon herhaalt
function hout(l,d,s,L){const n=(fl,fd,k)=>ruis(l*fl,d*fd,s+k,Math.max(1,Math.round(L*fl)));
 const w=n(4/L,.012,1)*70+n(12/L,.03,2)*16;
 const ring=Math.pow(.5+.5*Math.sin((d+w)*.17),2.2);
 const band=n(3/L,.02,3),vezel=n(40/L,.9,4),fijn=n(120/L,1.7,5),por=n(60/L,1.1,6);
 let v=.40+.26*(band-.5)-.24*ring+.22*(vezel-.5)+.13*(fijn-.5);
 if(por>.8)v-=(por-.8)*1.1;return v}
async function maak(naam,w,h,f,q=82){const b=Buffer.alloc(w*h*3);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=f(x,y),i=(y*w+x)*3;for(let k=0;k<3;k++)b[i+k]=Math.max(0,Math.min(255,c[k]))}await sharp(b,{raw:{width:w,height:h,channels:3}}).webp({quality:q}).toFile(uit+'/'+naam)}
(async()=>{
 const W=1200,T=44,H=128; // bovenkant van de plank (verkort gezien) en de voorkant
 await maak('kast-plank.webp',W,H,(x,y)=>{
  if(y<T){const v=hout(x,y*3.2,11,W)+.02;const licht=.42+.75*Math.pow(y/T,1.3);return kleur(v).map(c=>c*licht)}
  const u=y-T,h=H-T;let v=hout(x,u*1.15+300,23,W)+.1,m=1.02-.42*Math.pow(u/h,1.5);
  const deuk=ruis(x*.05,7,91,60);
  if(u<5+deuk*2)m=1.55-u*.07;if(u>h-6)m*=.55;
  return kleur(v).map((c,k)=>c*m+(u<4?[22,14,6][k]:0))});
 const P=200; // breedte van een plank in de achterwand
 await maak('kast-wand.webp',800,1000,(x,y)=>{const i=Math.floor(x/P),u=x-i*P;let v=hout(y,u+i*733,41+i*9,1000)-.02+(rnd(i,3,5)-.5)*.1,m=.62;
  if(u<3)m=.16;else if(u<6)m=.85;else if(u>P-5)m=.42;return kleur(v).map(c=>c*m)},76);
 await maak('bladzijde.webp',640,960,(x,y)=>{const a=ruis(x*.008,y*.008,61),b=ruis(x*.05,y*.05,62),c=ruis(x*.55,y*.35,63),d=rnd(x,y,64),vz=ruis(x*.9+ruis(y*.03,1,66)*30,y*.09,65);
  let l=1+(a-.5)*.03+(b-.5)*.015+(c-.5)*.03+(d-.5)*.022-(vz>.9?(vz-.9)*.35:0);const vlek=ruis(x*.02,y*.02,67)>.86?.988:1;
  return[243*l*vlek,233*l*vlek,209*l*vlek]},86);
})()
