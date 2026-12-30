/* Zincir: tohumdan kurulan halkalar + oyuncuların dikenleri. Bağlantı kodu bütün zinciri taşır, sunucu gerekmez. */
const Zincir=(()=>{const M=typeof Motor!='undefined'?Motor:require('./motor.js'),AD=1024,IZ=M.TUR/AD;
function kur(sd){const u=M.tohum(sd),R=(a,b)=>a+u()*(b-a),r=M.YOL[4],yon=u()<.5?1:-1,ks=u()<.3?1:u()<.4?2:0,per=[60,66,72][u()*3|0];
 const h=r.map((q,i)=>{const oz=i%2==(sd&1)&&ks;let hz=R(.62,1)*(1+i*.24);return{w:Math.round(hz*695.35)*2*(i%2?-yon:yon),k:oz?ks:0,p:oz==1?per:oz?Math.round(R(170,260)):0,f:oz==1?0:u()*200|0,d:[]}});
 const B={r,h,s:1440,z:null};[3,3,2,1].forEach((n,i)=>{for(let q=0,c=0;q<n&&c<50;c++){const a=(u()*AD|0)*IZ;if(M.konur(B,i,a))continue;h[i].d.push({a,t:0,f:0,g:0,b:0});q++}});return B}
const H='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',TB=24;
/* her oyuncu dikeni halkasını hızlandırır; halka başına yer sınırlı, dolunca zincir tamamlanır */
const YER=[9,8,7,4],HIZLAN=34,ARALIK=44;
function ekle(B,n,d){const h=B.h[n];h.d.push(d);h.w0=h.w0||h.w;const m=h.d.filter(x=>x.b).length;h.w=Math.floor(h.w0*(100+HIZLAN*m)/200)*2}
const fitil=n=>1440-40*n;   // zincir uzadıkça fitil kısalır: 12 sn -> 5,7 sn
/* komşuya yapışık diken yeni bir engel sayılmaz: zincirde aralık daha geniştir */
const konur=(B,n,a)=>B.h[n].d.length>=YER[n]?3:B.h[n].d.some(d=>Math.abs(M.fark(d.a,a))*6.283185307*B.r[n]/M.TUR<ARALIK)?1:M.konur(B,n,a);
const dolu=B=>B.h.every((h,n)=>{if(h.d.length>=YER[n])return true;for(let i=0;i<128;i++)if(!konur(B,n,i*M.TUR/128))return false;return true});
function yazici(){let s='',v=0,n=0;return{y(x,b){for(let i=b-1;i>=0;i--){v=v*2+(Math.floor(x/2**i)&1);if(++n==6){s+=H[v];v=n=0}}},son(){while(n)this.y(0,1);return s}}}
function okur(s){let i=0;return b=>{let x=0;while(b--){const c=H.indexOf(s[i/6|0]);if(c<0)throw Error('kisa');x=x*2+(c>>(5-i%6)&1);i++}return x}}
const ozet=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return(h^h>>>15)>>>0&262143};
/* z:{sd,n,d:[{h,a,kim,dur}],dok:[...]} ; d: yalnız oyuncuların dikenleri, sonuncusu en yeni */
function kod(z){const w=yazici();w.y(1,3);w.y(z.sd,TB);w.y(Math.min(z.n,1023),10);w.y(z.d.length,6);for(const d of z.d){w.y(d.h,2);w.y(Math.round(d.a/IZ)&1023,10);w.y(d.kim,3);w.y(Math.min(d.dur,63),6)}w.y(z.dok.length,3);z.dok.forEach(t=>w.y(t,11));const s=w.son(),o=yazici();o.y(ozet(s),18);return s+o.son()}
function bolum(z){const B=kur(z.sd);z.d.forEach((d,i)=>ekle(B,d.h,{a:d.a,t:0,f:0,g:0,b:i+1,kim:d.kim}));B.s=fitil(z.d.length);return B}
/* bozuk ya da kanıtsız bağlantıyı kabul etmez: son oyuncunun dokunuşları baştan oynatılır */
function coz(s){try{if(!/^[\w-]{12,260}$/.test(s))return null;const g=s.slice(0,-3);if(okur(s.slice(-3))(18)!=ozet(g))return null;const r=okur(g);if(r(3)!=1)return null;const z={sd:r(TB),n:r(10),d:[],dok:[]};let m=r(6);const B=kur(z.sd);while(m--){const d={h:r(2),a:r(10)*IZ,kim:r(3),dur:r(6)};if(konur(B,d.h,d.a))return null;ekle(B,d.h,{...d,t:0,b:1});z.d.push(d)}m=r(3);while(m--)z.dok.push(r(11));if(z.n<z.d.length)return null;if(!M.oynat(bolum(z),z.dok).bitti)return null;return z}catch(e){return null}}
return{fitil,YER,ekle,konur,dolu,kur,kod,coz,bolum,IZ,AD,yuvar:a=>M.mod(Math.round(a/IZ)*IZ)}})();
if(typeof module!='undefined')module.exports=Zincir;
