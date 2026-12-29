/* Oyunun kuralları. Çizim ve ekran bilmez; tarayıcıda ve testte aynı kod çalışır. Uzunluk birimi: 360x640 sahne. */
const Motor=(()=>{
const DT=1/120;
const TUR={hanim:{v:75},kaplumba:{v:45},at:{v:120},kedi:{v:80,kose:.5},sovalye:{v:88,yuru:.9,dur:.35},bust:{v:100,yuru:.45,dur:.3},ikizL:{v:75},ikizR:{v:75},golge:{v:62,ters:1},tiko:{v:70}};
const uz=p=>p.slice(1).map((q,i)=>Math.hypot(q[0]-p[i][0],q[1]-p[i][1])),top=a=>a.reduce((x,y)=>x+y,0);
const nokta=(s,d)=>{d=Math.max(0,d);let i=0;while(i<s.seg.length-1&&d>s.seg[i])d-=s.seg[i++];const k=d/s.seg[i],a=s.p[i],b=s.p[i+1];return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,Math.sign(b[0]-a[0])]};
// heykeli bir adım yürüt (tek başına)
function yuru(s,dt){const t=TUR[s.k];s.t+=dt;if(s.bekle>0){s.bekle-=dt;return}
 if(t.yuru&&s.t%(t.yuru+t.dur)>t.yuru)return;
 const hali=s.hali&&s.d>s.hali[0]&&s.d<s.hali[1]?.5:1,o=s.d;s.d+=t.v*hali*dt;
 if(t.kose)for(const c of s.koseler)if(o<c&&s.d>=c){s.d=c+.01;s.bekle=t.kose}}
function heykel(o,f){const p=o.p.map(q=>[...q]),s={k:o.k,p,hali:o.hali,kopru:o.kopru,T:o.T,ters:!!TUR[o.k].ters,d:0,t:0,bekle:0,son:null,dy:0};
 const kur=()=>{s.seg=uz(p);s.koseler=s.seg.slice(0,-1).map((_,i)=>top(s.seg.slice(0,i+1)))};kur();
 for(let i=0;i<Math.round(o.T/DT);i++)yuru(s,DT);
 const v=TUR[o.k].v,tol=Math.min(.45,Math.max(.15,o.T*f)),c=s.d;s.v=v;s.tol=tol;s.a=c-v*tol;s.b=c+v*tol;s.c=c;
 // yolun sonu: hedeften 26 birim sonra
 const on=top(s.seg.slice(0,-1)),L=s.b+26-on,n=p.length,A=p[n-2],B=p[n-1],l=s.seg[n-2];p[n-1]=[A[0]+(B[0]-A[0])/l*L,A[1]+(B[1]-A[1])/l*L];kur();s.P=top(s.seg);s.d=0;s.t=0;s.bekle=0;s.kisa=L<30;return s}
const kur=(oda,no=0)=>({oda,s:oda.h.map(h=>heykel(h,oda.f??Math.max(.1,.18-no*.004))),kay:oda.kay||0,m:(oda.m||[]).map(m=>({...m})),tm:0,hak:oda.hak??oda.par+1,kul:0});
const salla=(m,t)=>Math.cos(t/m.p*Math.PI*2+(m.f||0));
function makine(m,t){const w=salla(m,t);if(m.t=='robot'){const k=(1-w)/2;return{x:m.a[0]+(m.b[0]-m.a[0])*k,y:m.a[1]+(m.b[1]-m.a[1])*k}}
 if(m.t=='balta'){const a=m.aci*w;return{aci:a,x:m.x+Math.sin(a)*m.L,y:m.y+Math.cos(a)*m.L}}return{dy:m.gen*w}}
// çarpma ve düşme
function bak(o){for(const s of o.s){if(s.son=='oturdu')continue;const q=nokta(s,s.d);if(s.d>=s.P)return s.son='dustu';
  for(const m of o.m){const z=makine(m,o.tm);if(m.t=='robot'&&Math.hypot(z.x-q[0],z.y-q[1])<30)return s.son='carpti';if(m.t=='balta'&&Math.hypot(z.x-q[0],z.y-(q[1]-26))<36)return s.son='carpti';
   if(m.t=='kopru'&&o.s[m.s]==s&&s.d>m.g[0]&&s.d<m.g[1]&&Math.abs(z.dy)>16)return s.son='dustu'}}
 if(o.oda.carpis)for(let i=0;i<o.s.length;i++)for(let j=0;j<i;j++){const a=o.s[i],b=o.s[j];if(a.son=='oturdu'&&b.son=='oturdu')continue;const p=nokta(a,a.d),q=nokta(b,b.d);if(Math.hypot(p[0]-q[0],p[1]-q[1])<32)return(a.son=='oturdu'?b:a).son='carpti'}
 return null}
const adim=(o,kapali,dt=DT)=>{for(const s of o.s)if(s.son!='oturdu'&&(s.ters?!kapali&&o.kul>0:kapali))yuru(s,dt);if(!kapali)o.tm+=dt;return bak(o)};
const otur=s=>{s.son='oturdu';s.tam=Math.abs(s.d-s.c)/s.v<Math.max(.05,s.T*.03)},icinde=s=>s.d>=s.a&&s.d<=s.b,bitti=o=>o.s.every(s=>s.son=='oturdu');
// göz kapanınca: Gölge donar, kaidesindeyse oturur
function kapa(o){o.kul++;for(const s of o.s)if(s.ters&&s.son!='oturdu'){if(icinde(s))otur(s);else if(s.d>s.b){s.son='gecti';return'gecti'}}return bitti(o)?'oldu':null}
// göz açılınca: cilalı zeminde kayar, kaidedekiler oturur
function ac(o){for(const s of o.s)if(!s.ters&&s.son!='oturdu'){if(o.kay&&s.d>0){s.kay0=s.d;s.d+=o.kay;if(s.d>=s.P){s.son='dustu';return'dustu'}}if(icinde(s))otur(s)}
 if(bitti(o))return'oldu';const g=o.s.find(s=>s.son!='oturdu'&&!s.ters&&s.d>s.b);if(g){g.son='gecti';return'gecti'}return o.kul>=o.hak?'hak':null}
const kopya=o=>({...o,s:o.s.map(s=>({...s}))});
return{DT,TUR,kur,adim,ac,kapa,icinde,bak,makine,nokta,yuru,kopya}})();
if(typeof module!='undefined')module.exports=Motor;
