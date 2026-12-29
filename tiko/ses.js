/* Ses: hazır örnekler (sesler.js) + salon müzikleri (muzik/*.mp3). Göz kapanınca müzik boğulur. */
const Ses=(()=>{let ac=null,ana,mus,suz,B={},acik=true,muzAcik=true,calan=null,dongu=null,istek='';const M={},ham={};
for(const k in SESLER){const b=atob(SESLER[k]),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);ham[k]=a.buffer}
function ac_(){try{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});ana=ac.createGain();const s=ac.createDynamicsCompressor();s.threshold.value=-14;s.ratio.value=5;s.release.value=.15;ana.connect(s).connect(ac.destination);
  mus=ac.createGain();mus.gain.value=0;suz=ac.createBiquadFilter();suz.type='lowpass';suz.frequency.value=18000;mus.connect(suz).connect(s);for(const k in ham)ac.decodeAudioData(ham[k]).then(b=>B[k]=b).catch(()=>{});if(istek){const a=istek;istek='';muzik(a)}}
 if(ac.state!='running')ac.resume()}catch(e){}}
// x: sahnedeki yeri (0-360), sağ sol kulak dağılımı için
function cal(ad,v=1,x=180,hiz=1,g=0){if(!ac||!acik||!B[ad])return;const s=ac.createBufferSource(),k=ac.createGain();s.buffer=B[ad];s.playbackRate.value=hiz;k.gain.value=v;s.connect(k);if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-.7,Math.min(.7,(x-180)/220));k.connect(p).connect(ana)}else k.connect(ana);s.start(ac.currentTime+g)}
const adim=(k,x,v=1)=>{if(k.startsWith('ikiz'))k='ikiz';cal(k+(Math.random()*3|0),v,x,.95+Math.random()*.1)};
// robotun mırıltısı: tek döngü, sesi ve yeri ayarlanır
function robot(v,x=180){if(!ac||!B.robot)return;if(!dongu){if(!v)return;const s=ac.createBufferSource(),g=ac.createGain(),p=ac.createStereoPanner?.();s.buffer=B.robot;s.loop=true;g.gain.value=0;s.connect(g);p?g.connect(p).connect(ana):g.connect(ana);s.start();dongu={g,p}}dongu.g.gain.setTargetAtTime(acik?v:0,ac.currentTime,.05);if(dongu.p)dongu.p.pan.value=(x-180)/260}
async function muzik(ad){if(ad==istek)return;istek=ad;if(!ac)return;try{if(!M[ad]){for(const k in M)if(k!=calan?.ad)delete M[k];M[ad]=await ac.decodeAudioData(await(await fetch('muzik/'+ad+'.mp3')).arrayBuffer())}}catch(e){return}
 if(istek!=ad||calan?.ad==ad)return;const n=ac.currentTime;if(calan){calan.g.gain.setTargetAtTime(0,n,.25);calan.s.stop(n+1.5)}const s=ac.createBufferSource(),g=ac.createGain();s.buffer=M[ad];const u=MUZIK_UZ[ad];if(u){s.loop=true;s.loopStart=.08;s.loopEnd=.08+u}g.gain.value=0;g.gain.setTargetAtTime(1,n,.4);s.connect(g).connect(mus);s.start();calan={ad,s,g}}
let eski='';function ayar(kapali,sus){if(!ac)return;const v=acik&&muzAcik&&!sus?.42:0,h=v+'|'+kapali;if(h==eski)return;eski=h;mus.gain.setTargetAtTime(kapali?v*.55:v,ac.currentTime,.06);suz.frequency.setTargetAtTime(kapali?380:18000,ac.currentTime,kapali?.03:.07)}
const uyku=u=>{try{ac&&(u?ac.suspend():ac.resume())}catch(e){}};return{uyku,ac:ac_,cal,adim,robot,muzik,ayar,set acik(v){acik=v;eski=''},set muzAcik(v){muzAcik=v;eski=''}}})();
