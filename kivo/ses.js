/* Ses: hazır örnekler + dünya müzikleri. Atlama notaları o dünyanın tonunda yükselir. */
const Ses=(()=>{let ac=null,ana,mus,suz,B={},acik=true,muzAcik=true,calan=null,istek='',ton=1;const M={},ham={};
for(const k in SESLER){const b=atob(SESLER[k]),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);ham[k]=a.buffer}
function ac_(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});ana=ac.createGain();const s=ac.createDynamicsCompressor();s.threshold.value=-13;s.ratio.value=5;s.release.value=.15;ana.connect(s).connect(ac.destination);
  mus=ac.createGain();mus.gain.value=0;suz=ac.createBiquadFilter();suz.type='lowpass';suz.frequency.value=18000;mus.connect(suz).connect(s);for(const k in ham)ac.decodeAudioData(ham[k]).then(b=>B[k]=kirp(b)).catch(()=>{});if(istek){const a=istek;istek='';muzik(a)}boguk(false)}
 if(ac.state!='running')ac.resume()}catch(e){}}
function cal(ad,v=1,hiz=1,g=0){if(!ac||!acik||!B[ad])return;const s=ac.createBufferSource(),k=ac.createGain();s.buffer=B[ad];s.playbackRate.value=hiz;k.gain.value=v;s.connect(k).connect(ana);s.start(ac.currentTime+g,s.buffer.bas||0)}
/* kodlayıcının başa eklediği sessizlik atlanır: dokunma sesi gecikmesin */
function kirp(b){const d=b.getChannelData(0);let m=0,i=0;for(const x of d)m=Math.max(m,Math.abs(x));while(i<d.length&&Math.abs(d[i])<m*.04)i++;b.bas=Math.max(0,i/b.sampleRate-.002);return b}
const TON={fener:1.1225,saat:.8409,bahce:.7492,buz:1.2599,kor:1,gok:.6674},MIN={saat:1,buz:1},BUY=[0,4,7,12,16],KUC=[0,3,7,12,15];let dizi=BUY;
const nota=(i,v=1)=>cal('atla',v,ton*2**(dizi[Math.min(i,4)]/12));
async function muzik(ad){if(TON[ad]){ton=TON[ad];dizi=MIN[ad]?KUC:BUY}if(ad==istek)return;istek=ad;if(!ac)return;try{if(!M[ad]){for(const k in M)if(k!=calan?.ad)delete M[k];M[ad]=await ac.decodeAudioData(await(await fetch('muzik/'+ad+'.mp3')).arrayBuffer())}}catch(e){return}
 if(istek!=ad||calan?.ad==ad)return;const n=ac.currentTime;if(calan){calan.g.gain.setTargetAtTime(0,n,.3);calan.s.stop(n+2)}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=M[ad];const u=MUZIK_UZ[ad];if(u){s.loop=true;s.loopStart=.08;s.loopEnd=.08+u}g.gain.value=0;g.gain.setTargetAtTime(ad=='final'?1.35:1,n,.4);s.connect(g).connect(mus);s.start();calan={ad,s,g}}
let bk=false;function boguk(b){bk=b;if(!ac)return;mus.gain.setTargetAtTime(acik&&muzAcik?(b?.2:.4):0,ac.currentTime,.12);suz.frequency.setTargetAtTime(b?650:18000,ac.currentTime,.1)}
const uyku=u=>{try{ac&&(u?ac.suspend():ac.resume())}catch(e){}};return{get ton(){return ton},get kucuk(){return dizi==KUC},uyku,ac:ac_,cal,nota,muzik,boguk,get dolu(){return Object.keys(B).length},set acik(v){acik=v;boguk(bk)},set muzAcik(v){muzAcik=v;boguk(bk)}}})();
