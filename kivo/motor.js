/* Kivo oyun motoru: yalnız tam sayı, saniyede 120 sabit adım. Aynı dokunuşlar her cihazda aynı sonucu verir.
   Bölüm: {r:[yarıçap...], h:[{w,k,p,f,d:[{a,t,f,g,b}]}], s:fitil(adım), z:[halka,açı]|null}
   Açı birimi: tam tur = 2^20. Halka türü k: 0 düz, 1 saat gibi tık tık, 2 gidip gelen, 3 bir yavaş bir hızlı.
   Diken türü t: 0 sabit, 1 tomurcuk (açılıp kapanır), 2 gezgin (halkada yürür), 3 geniş kalkan. b: sahibi (0 = bölümün kendisi) */
const Motor=(()=>{
const TUR=1<<20,YARI=TUR/2,HZ=120,ALT=TUR/4;           // ekranda "aşağı" = çeyrek tur (canvas açısı saat yönünde)
const RAD=TUR/(2*Math.PI),mod=a=>((a%TUR)+TUR)%TUR,fark=(a,b)=>{const d=mod(a-b);return d>YARI?d-TUR:d};
const YOL={1:[110],2:[152,88],3:[160,112,64],4:[164,126,88,50]};
const BAS=196,HIZ=7,ON=13,ARKA=4,DIKEN=12,KALKAN=34,ZERRE=15,BEKLE=13;   // HIZ: çeyrek birim/adım x4 -> 420 birim/sn
const yay=(b,R)=>Math.round(b*TUR/(6.283185307*R));     // birim uzunluk -> açı
const donus=(h,t)=>{t+=h.f|0;const p=h.p|0;
 if(h.k==1){const n=Math.floor(t/p),u=Math.min(t-n*p,14);return n*h.w*p+Math.floor(h.w*p*u/14)}
 if(h.k==2){const u=t%(2*p);return h.w*(u<p?u:2*p-u)}
 if(h.k==3){const n=Math.floor(t/(2*p)),u=t-n*2*p;return n*p*4*h.w/2+(u<p?Math.floor(u*h.w/2):Math.floor(p*h.w/2)+Math.floor((u-p)*h.w*3/2))}
 return h.w*t};
const TP=168,TA=96;                                     // tomurcuk: 168 adımda bir, 96 adım açık
const tomur=(d,t)=>{const u=(t+(d.f|0))%TP;return u<TA?1:u>TP-30?(u-TP+30)/60:u<TA+10?.5-(u-TA)/20:0};   // çizim için açıklık; 1 = tehlikeli
const acik=(d,t)=>d.t!=1||(t+(d.f|0))%TP<TA;
const kayma=(d,t)=>{if(d.t!=2)return 0;const p=150,u=(t+(d.f|0))%(2*p);return Math.floor((d.g|0)*(u<p?u:2*p-u)/p)};
const dikenAci=(h,d,t)=>d.a+kayma(d,t)+donus(h,t);
const enD=(d,R)=>yay(d.t==3?KALKAN:DIKEN,R);
/* i. halkadan t anında geçiş başlarsa ne olur: her adımda konum ve açı karşılaştırılır */
function yeni(B){return{B,t:0,i:0,y:BAS*4,hedef:BAS*4,sira:0,olu:null,bitti:false,zerre:false,dok:[],gec:[]}}
const dur=(B,i)=>i>=B.r.length?0:(B.r[i-1]-BEKLE)*4;
function dokun(o){if(o.olu||o.bitti)return false;if(o.y==o.hedef){o.i++;o.hedef=dur(o.B,o.i);o.dok.push(o.t);return true}if(!o.sira&&o.i<o.B.r.length){o.sira=1;o.dok.push(o.t);return true}return false}
function adim(o,sinirsiz){if(o.olu||o.bitti)return;const B=o.B;o.t++;
 if(o.y==o.hedef&&o.sira){o.sira=0;o.i++;o.hedef=dur(B,o.i)}
 if(o.y>o.hedef){o.y=Math.max(o.hedef,o.y-HIZ*2);const n=o.i-1,R=B.r[n],y=o.y;
  if(y<=(R+ON)*4&&y>=(R-ARKA)*4){const h=B.h[n];
   for(let k=0;k<h.d.length;k++){const d=h.d[k];if(acik(d,o.t)&&Math.abs(fark(dikenAci(h,d,o.t),ALT))<enD(d,R)){o.olu={n,k,t:o.t};return}}
   if(B.z&&B.z[0]==n&&!o.zerre&&Math.abs(fark(B.z[1]+donus(h,o.t),ALT))<yay(ZERRE,R))o.zerre=true}
  if(o.y==o.hedef){o.gec.push(o.t);if(o.y==0)o.bitti=true}}
 if(!o.bitti&&!sinirsiz&&o.t>=B.s)o.olu={n:-1,k:-1,t:o.t}}
/* dokunuş listesini baştan oynatır: sunucu ve bağlantı doğrulaması bunu kullanır */
function oynat(B,dok){const o=yeni(B);let k=0;while(!o.olu&&!o.bitti&&o.t<=B.s){while(k<dok.length&&dok[k]==o.t){if(!dokun(o))return o;k++}adim(o)}return o}
/* n. halkaya t anında dokunmak güvenli mi (konum bekleme noktasında varsayılır) */
function guvenli(B,n,t){let y=n?(B.r[n-1]-BEKLE)*4:BAS*4,son=dur(B,n+1),R=B.r[n],h=B.h[n];while(y>son){t++;y=Math.max(son,y-HIZ*2);if(y<=(R+ON)*4&&y>=(R-ARKA)*4)for(const d of h.d)if(acik(d,t)&&Math.abs(fark(dikenAci(h,d,t),ALT))<enD(d,R))return 0}return t}
const zerreVar=(B,t)=>{const n=B.z[0];let y=n?(B.r[n-1]-BEKLE)*4:BAS*4,R=B.r[n];while(y>dur(B,n+1)){t++;y=Math.max(dur(B,n+1),y-HIZ*2);if(y<=(R+ON)*4&&y>=(R-ARKA)*4&&Math.abs(fark(B.z[1]+donus(B.h[n],t),ALT))<yay(ZERRE,R))return true}return false};
/* yeni diken konabilir mi: komşuya uzaklık ve halkada kalan boşluk (birim) */
const ARA=30,BOS=66;
function konur(B,n,a){const R=B.r[n],D=B.h[n].d;for(const d of D)if(Math.abs(fark(d.a,a))*6.283185307*R/TUR<ARA+(d.t==3?KALKAN-DIKEN:0))return 1;
 const s=[...D.map(d=>mod(d.a)),mod(a)].sort((x,y)=>x-y);let g=0;s.forEach((x,i)=>g=Math.max(g,i+1<s.length?s[i+1]-x:TUR-x+s[0]));return g*6.283185307*R/TUR>=BOS?0:2}
const dolu=B=>{for(let n=0;n<B.r.length;n++)for(let i=0;i<64;i++)if(!konur(B,n,i*TUR/64))return false;return true};
const tohum=s=>()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
return{TUR,ALT,HZ,RAD,YOL,BAS,TP,TA,BEKLE,DIKEN,KALKAN,mod,fark,yay,donus,tomur,acik,kayma,dikenAci,yeni,dokun,adim,oynat,guvenli,zerreVar,konur,dolu,dur,tohum}})();
if(typeof module!='undefined')module.exports=Motor;
