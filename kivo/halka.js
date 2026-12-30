/* Halkalar, dikenler ve parıltılar: bölüm kurulurken bir kez çizilir, oyun sırasında yalnız hazır resim basılır. */
const Cizim=(()=>{
const DUN=[ // halka rengi, parlaklık, diken renkleri (açık, orta, koyu), kadran, perçin
 {ad:'fener',r:[[214,158,82],[44,150,158]],par:.9,d:['#ff8f8a','#e0263f','#6d0a26'],k:'8,40,58',isik:'#ffd36b',civ:'#fff0c0'},
 {ad:'saat',r:[[226,150,70],[190,98,58]],par:1.1,d:['#ff9db4','#d81f55','#5c0830'],k:'48,16,24',isik:'#ffc65c',civ:'#ffe6b0'},
 {ad:'bahce',r:[[120,178,84],[176,132,82]],par:.35,d:['#ff9ae0','#d7259a','#5c0a4c'],k:'8,44,34',isik:'#ffe27a',civ:'#ffd0ec'},
 {ad:'buz',r:[[160,214,244],[128,160,236]],par:1.5,d:['#ff9ecb','#e0246f','#5a0b45'],k:'16,28,82',isik:'#c8f4ff',civ:'#ffffff'},
 {ad:'kor',r:[[120,92,104],[168,86,60]],par:.6,d:['#ffe08a','#ff5a1f','#8a1606'],k:'34,12,22',isik:'#ffb04a',civ:'#ffb35a'},
 {ad:'gok',r:[[168,140,236],[226,170,110]],par:1.2,d:['#ff9df0','#e02fc0','#560a62'],k:'26,14,64',isik:'#ffe9a0',civ:'#fff6c8'}];
const BEN={altin:['#fff6b8','#ffc21f','#a35a00'],buz:['#ffffff','#7fe3ff','#1a6fa8'],gul:['#ffe3ef','#ff7fb2','#a01f5c'],yildiz:['#f3e6ff','#b48cff','#4d2a9c'],ates:['#fff3a0','#ff7a1f','#a11a00']};
const KIM=['#ff9a1f','#7fdcff','#74e04a','#ff8fc0','#a88cff','#ff5a36','#fff2dc','#ffd83a'];
const tuval=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const koyu=(h,k)=>{const n=parseInt(h.slice(1),16),f=x=>Math.max(0,Math.min(255,Math.round(k<0?x*(1+k):x+(255-x)*k)));return`rgb(${f(n>>16)},${f(n>>8&255)},${f(n&255)})`};
const uc=c=>[koyu(c,.6),c,koyu(c,-.62)];
/* simit biçimli halka: her piksel için yüzey yönü hesaplanır, ışık sol üstten gelir */
function halkalar(B,S,w){const D=DUN[w],n=Math.ceil(400*S),c=tuval(n,n),x=c.getContext('2d'),m=n/2;
 let g=x.createRadialGradient(m,m,0,m,m,184*S);g.addColorStop(0,`rgba(${D.k},.86)`);g.addColorStop(.82,`rgba(${D.k},.74)`);g.addColorStop(1,`rgba(${D.k},.5)`);x.fillStyle=g;x.beginPath();x.arc(m,m,181*S,0,7);x.fill();
 x.strokeStyle='rgba(255,255,255,.14)';x.lineWidth=1.2*S;x.stroke();
 x.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<72;i++){const a=i*Math.PI/36,R=177*S;x.beginPath();x.arc(m+Math.cos(a)*R,m+Math.sin(a)*R,(i%6?.7:1.6)*S,0,7);x.fill()}
 const Y=6.2;for(const R of B.r){x.strokeStyle='rgba(0,0,0,.34)';x.lineWidth=11*S;x.beginPath();x.arc(m,m+5*S,R*S,0,7);x.stroke()}
 const im=x.getImageData(0,0,n,n),d=im.data,L=[-.48,-.62,.62],H=[-.27,-.35,.9];
 B.r.forEach((R,ix)=>{const C=D.r[ix%2],r0=(R-Y-1)*S,r1=(R+Y+1)*S,cz=w==4;for(let py=Math.max(0,Math.floor(m-r1));py<=Math.min(n-1,m+r1);py++){const dy=py+.5-m,dd=r1*r1-dy*dy;if(dd<0)continue;const xm=Math.sqrt(dd);for(let px=Math.max(0,Math.floor(m-xm));px<=Math.min(n-1,m+xm);px++){const dx=px+.5-m,q=Math.sqrt(dx*dx+dy*dy);if(q<r0){px=Math.max(px,Math.floor(m+Math.sqrt(Math.max(0,r0*r0-dy*dy)))-1);if(px+.5-m<=dx)continue;continue}if(q>r1)continue;
  const u=(q/S-R)/Y,al=Math.min(1,Math.max(0,(Y+.5-Math.abs(q/S-R))*S));if(al<=0)continue;const s=Math.max(-1,Math.min(1,u)),nz=Math.sqrt(1-s*s),nx=dx/q*s,ny=dy/q*s;let df=Math.max(0,nx*L[0]+ny*L[1]+nz*L[2]);const sp=Math.pow(Math.max(0,nx*H[0]+ny*H[1]+nz*H[2]),26)*D.par,an=Math.atan2(dy,dx);
  let k=.34+.86*df;const oy=Math.abs(s);if(oy>.5&&oy<.62)k*=.72;                                   // ince oyuk
  if(w==2)k*=.9+.16*Math.sin(an*R*.35+s*4);if(cz)k*=.86+.2*Math.sin(an*17+Math.sin(an*41)*2)*Math.sin(an*7+s*2);if(w==1)k*=.96+.06*Math.sin(an*R*1.6);
  const rim=Math.pow(1-nz,2.2)*.5,z=sp*210,i=(py*n+px)*4;let r=C[0]*k+z+rim*110,gg=C[1]*k+z*.96+rim*140,b=C[2]*k+z*.86+rim*200;
  if(cz){const y=Math.pow(Math.max(0,Math.sin(an*9+ix*2+s*1.5)*Math.sin(an*23+s*3)),6);r+=y*230;gg+=y*92;b+=y*10}
  const o=1-al;d[i]=d[i]*o+r*al;d[i+1]=d[i+1]*o+gg*al;d[i+2]=d[i+2]*o+b*al;d[i+3]=Math.max(d[i+3],al*255)}}});
 x.putImageData(im,0,0);return c}
/* yönlü kristal diken: taban aşağıda, uç yukarıda; 34x34 birimlik karede taban (17,27) */
function diken(R,S,bicim){const c=tuval(34*S,34*S),x=c.getContext('2d');x.scale(S,S);x.translate(17,27);x.lineJoin='round';
 const P=(p,f)=>{x.fillStyle=f;x.beginPath();p.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.fill()};
 x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.ellipse(1,5,11,4,0,0,7);x.fill();
 const dis=[[-11,2],[-6,-8],[0,-20],[6,-8],[11,2],[6,6],[-6,6]];x.strokeStyle=bicim=='ben'?'#fff':'rgba(20,0,14,.75)';x.lineWidth=bicim=='ben'?3:2.4;x.beginPath();dis.forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();x.stroke();
 let g=x.createLinearGradient(-10,0,2,0);g.addColorStop(0,R[1]);g.addColorStop(1,R[0]);P([[-11,2],[-6,-8],[0,-20],[-1,6],[-6,6]],g);g=x.createLinearGradient(0,-14,10,6);g.addColorStop(0,R[1]);g.addColorStop(1,R[2]);P([[0,-20],[6,-8],[11,2],[6,6],[-1,6]],g);
 P([[-11,2],[-6,-8],[-5,6]],koyu2(R[1],.12));P([[11,2],[6,-8],[5,6]],R[2]);x.globalAlpha=.85;P([[0,-20],[-3,-8],[-2.4,0],[-.6,-6]],'#fff');x.globalAlpha=1;return c}
const koyu2=(c,k)=>c[0]=='#'?koyu(c,k):c;
/* tomurcuğun kapalı yuvası */
function yuva(R,S,acik){const c=tuval(44*S,44*S),x=c.getContext('2d');x.scale(S,S);x.translate(22,22);x.lineJoin='round';const yap=(y,g)=>{x.beginPath();x.moveTo(0,5);x.bezierCurveTo(y*7,7,y*14,3,y*19,-9);x.bezierCurveTo(y*12,-8,y*6,-5,0,-2);x.closePath();x.strokeStyle='#f3ffd0';x.lineWidth=2.6;x.stroke();x.fillStyle=g;x.fill()};
 if(acik){yap(-1,'#8fe04a');yap(1,'#4fae3a');return c}
 x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.arc(1,3,10.5,0,7);x.fill();const g=x.createRadialGradient(-4,-5,1,0,0,12);g.addColorStop(0,'#efffb8');g.addColorStop(.55,'#8fdc4e');g.addColorStop(1,'#3f9a3a');x.fillStyle=g;x.strokeStyle='#f6ffe0';x.lineWidth=2.4;x.beginPath();x.arc(0,0,9.6,0,7);x.fill();x.stroke();x.strokeStyle='rgba(30,90,40,.75)';x.lineWidth=1.8;x.lineCap='round';x.beginPath();x.moveTo(-5,1);x.quadraticCurveTo(-3,4,-1,1);x.moveTo(1,1);x.quadraticCurveTo(3,4,5,1);x.stroke();return c}
/* geniş kalkan: halkanın eğriliğiyle dikenli yay */
function kalkan(D,Rr,S){const a=26/Rr,w=2*((Rr+20)*Math.sin(Math.min(1.5,a+8/Rr))+8),h=48,c=tuval(w*S,h*S),x=c.getContext('2d');x.scale(S,S);x.translate(w/2,24+Rr);const yy=(r,l,f)=>{x.strokeStyle=f;x.lineWidth=l;x.lineCap='round';x.beginPath();x.arc(0,0,r,-Math.PI/2-a,-Math.PI/2+a);x.stroke()};
 yy(Rr+3,17,'rgba(20,0,14,.8)');const n=5;for(let i=0;i<n;i++){const q=-a+2*a*i/(n-1);x.save();x.rotate(q);x.translate(0,-Rr-8);const g=x.createLinearGradient(-5,0,5,0);g.addColorStop(0,D[0]);g.addColorStop(.5,D[1]);g.addColorStop(1,D[2]);x.fillStyle=g;x.strokeStyle='rgba(20,0,14,.75)';x.lineWidth=1.6;x.beginPath();x.moveTo(-6,3);x.lineTo(0,-10);x.lineTo(6,3);x.closePath();x.stroke();x.fill();x.restore()}
 yy(Rr+2,13,D[2]);yy(Rr+3.4,9,D[1]);yy(Rr+6,2.4,D[0]);return{c,w,h}}
function isilti(renk,r,S){const c=tuval(2*r*S,2*r*S),x=c.getContext('2d'),g=x.createRadialGradient(r*S,r*S,0,r*S,r*S,r*S);g.addColorStop(0,renk);g.addColorStop(.3,renk.replace(/[\d.]+\)$/,'.42)'));g.addColorStop(1,renk.replace(/[\d.]+\)$/,'0)'));x.fillStyle=g;x.fillRect(0,0,c.width,c.height);return c}
function yildizcik(S){const c=tuval(26*S,26*S),x=c.getContext('2d');x.scale(S,S);x.translate(13,13);x.fillStyle='#fff8c0';x.strokeStyle='#ff9f1a';x.lineWidth=2;x.lineJoin='round';x.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,r=i%2?3.6:10;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.stroke();x.fill();return c}
function percin(D,S){const c=tuval(8*S,8*S),x=c.getContext('2d');x.scale(S,S);const g=x.createRadialGradient(3,3,.4,4,4,3);g.addColorStop(0,'#fff');g.addColorStop(.4,D.civ);g.addColorStop(1,'rgba(40,20,10,.9)');x.fillStyle=g;x.beginPath();x.arc(4,4,2.7,0,7);x.fill();return c}
return{DUN,BEN,KIM,uc,tuval,halkalar,diken,yuva,kalkan,isilti,yildizcik,percin}})();
