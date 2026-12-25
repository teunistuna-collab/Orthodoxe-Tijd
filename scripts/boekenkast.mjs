// Tekent het hout van de boekenkast (plank, achterwand) het papier van de bladzijde en het leeslint op Boeken.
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
 // Het leeslint: satijn dat licht golft en kantelt, met geweven randen, een schuin geknipt rafelig eind en zijn schaduw
 {const w=72,h=1800,b=Buffer.alloc(w*h*4),gl01=(a,z,v)=>gl(Math.max(0,Math.min(1,(v-a)/(z-a))));
  const golf=y=>{const e=h-y;return Math.sin(e*.0042+.9)*.7+Math.sin(e*.0101+2.2)*.3};
  const lint=(x,y)=>{const g=golf(y),mid=30+g*3.2,half=16.5-1.8*Math.abs(Math.sin((h-y)*.0042+.5)),u=(x-mid)/half;
   const rafel=rnd(Math.round(x),1,81)*9+ruis(x*.3,2,82)*5,eind=h-16-(u*.5+.5)*20-rafel*.7;
   return{u,g,dek:gl01(half+.7,half-.7,Math.abs(x-mid))*gl01(eind+1,eind-1,y),rand:eind-y}};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=lint(x,y),helling=(golf(y+6)-golf(y-6))*14;
   // glans waar de stof naar het licht kantelt, schuin over de breedte
   const glans=Math.exp(-Math.pow((p.u*.6+helling*.9+.15)/.62,2));
   let l=.66+.3*glans-.13*p.u-.06*Math.abs(helling);
   l*=1+.07*Math.sin(y*2.1)+(ruis(x*1.1,y*.05,83)-.5)*.16+(rnd(x,y,84)-.5)*.07;
   const a=Math.abs(p.u);if(a>.86)l*=.72+.2*Math.sin(y*1.3);else if(a>.78)l*=1.12;
   if(p.rand<16)l*=1+(rnd(x,3,85)-.5)*.5*(1-p.rand/16);
   const wit=Math.pow(Math.max(0,glans-.6),2)*110,c=[168*l+wit,22*l+wit*.62,34*l+wit*.6];
   // schaduw rechts onder het lint; verder weg waar het lint hoger ligt
   let sch=0;const af=4+2.5*(p.g+1);for(const[k,m]of[[-3,.2],[-1,.3],[1,.3],[3,.2]])sch+=lint(x-af-k,Math.max(0,y-5)).dek*m;
   const A=p.dek+(1-p.dek)*sch*.5,i=(y*w+x)*4;
   for(let k=0;k<3;k++)b[i+k]=Math.max(0,Math.min(255,(c[k]*p.dek+[24,12,4][k]*(1-p.dek)*sch*.5)/(A||1)));b[i+3]=A*255}
  await sharp(b,{raw:{width:w,height:h,channels:4}}).webp({quality:86,alphaQuality:90}).toFile(uit+'/leeslint.webp')}
})()
