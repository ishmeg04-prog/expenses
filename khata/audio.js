// Звук хати: ефекти й фонова музика. Усе синтезується на льоту, усі мелодії тут власні.
function createAudioKit(){
 let A=null,sfx,mus,echo,noiseB,mode=0,want='',cur='',step=0,next=0,timer=0; // mode: 0 усе, 1 без музики, 2 тиша
 function init(){if(A){if(A.state=='suspended')A.resume().catch(()=>{});return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  build(A,A.destination);timer=setInterval(tick,50);setMode(mode)}
 function build(ctx,out){A=ctx;const comp=A.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=5;comp.connect(out);
  sfx=A.createGain();sfx.gain.value=.75;const lp=A.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;sfx.connect(lp).connect(comp);
  mus=A.createGain();mus.gain.value=.42;mus.connect(comp);echo=A.createDelay(1);echo.delayTime.value=.28;const fb=A.createGain();fb.gain.value=.32;const el=A.createBiquadFilter();el.type='lowpass';el.frequency.value=2200;echo.connect(el).connect(fb).connect(echo);el.connect(mus);
  noiseB=A.createBuffer(1,A.sampleRate,A.sampleRate);const d=noiseB.getChannelData(0);let s=1;for(let i=0;i<d.length;i++){s=(s*16807)%2147483647;d[i]=s/1073741823-1}}
 const env=(v,t,a,d)=>{const g=A.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);return g};
 const osc=(type,f,t,d,g,f2)=>{const o=A.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d*.9);o.connect(g);o.start(t);o.stop(t+d+.05);return o};
 const noise=(t,d,v,type,f,q,out)=>{const s=A.createBufferSource();s.buffer=noiseB;const b=A.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q||1;const g=env(v,t,.002,d);s.connect(b).connect(g).connect(out);s.start(t,Math.random()*.5,d+.05)};
 const on=()=>A&&mode<2;
 function tone(f,d=.12,type='triangle',v=.12,at=0,f2){if(!on())return;const t=A.currentTime+at,g=env(v*(type=='sawtooth'||type=='square'?.55:.9),t,.006,d);g.connect(sfx);osc(type,f,t,d+.02,g,f2)}
 function hiss(d,v,type,f,q,at=0){if(on())noise(A.currentTime+at,d,v,type,f,q,sfx)}
 function voice(f,d,v=.2){if(!on())return;const t=A.currentTime,o=A.createOscillator(),g=A.createGain(),lf=A.createOscillator(),lg=A.createGain();o.type='sawtooth';o.frequency.value=f/2;lf.frequency.value=5.2;lg.gain.value=f*.005;lf.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.setValueAtTime(v,t+Math.max(.06,d-.08));g.gain.exponentialRampToValueAtTime(.001,t+d+.14);for(const[q,k]of[[700,1],[1120,.6],[2600,.18]]){const b=A.createBiquadFilter(),bg=A.createGain();b.type='bandpass';b.frequency.value=q;b.Q.value=7;bg.gain.value=k*2.2;o.connect(b).connect(bg).connect(g)}g.connect(sfx);g.connect(echo);o.start(t);lf.start(t);o.stop(t+d+.2);lf.stop(t+d+.2)}
 const S={
  tap(){tone(520,.05,'sine',.06)},ok(){tone(660,.09,'triangle',.1);tone(990,.14,'triangle',.09,.07)},no(){tone(210,.12,'triangle',.12);tone(160,.16,'triangle',.12,.09)},
  coin(){tone(1240,.06,'triangle',.07);tone(1660,.2,'triangle',.07,.06)},hammer(){hiss(.05,.3,'bandpass',1500,2);tone(190,.08,'triangle',.22,0,90)},
  bark(n=2){for(let i=0;i<n;i++){const a=i*.17;tone(330,.1,'sawtooth',.16,a,170);hiss(.08,.16,'bandpass',900,1.4,a)}},
  babble(){voice(110+Math.random()*130,.11,.16)},
  meow(){if(!on())return;const t=A.currentTime,o=A.createOscillator(),b=A.createBiquadFilter(),g=env(.2,t,.07,.5);o.type='sawtooth';o.frequency.setValueAtTime(430,t);o.frequency.linearRampToValueAtTime(690,t+.16);o.frequency.linearRampToValueAtTime(390,t+.52);b.type='bandpass';b.Q.value=3;b.frequency.setValueAtTime(800,t);b.frequency.linearRampToValueAtTime(1900,t+.2);b.frequency.linearRampToValueAtTime(700,t+.52);o.connect(b).connect(g).connect(sfx);o.start(t);o.stop(t+.65)},
  clink(){for(const[f,a]of[[2350,0],[3120,.015],[2600,.13]])tone(f,.35,'sine',.045,a)},pour(){for(let i=0;i<7;i++)tone(300+i*45,.05,'sine',.05,i*.055,420+i*50)},
  jingle(){[523,659,784,1047].forEach((f,i)=>tone(f,.3,'triangle',.1,i*.1))},lose(){[392,349,311,262].forEach((f,i)=>tone(f,.28,'triangle',.11,i*.15))},
  siren(){for(let i=0;i<2;i++){tone(250,1.7,'sine',.13,i*3.3,480);tone(480,1.5,'sine',.13,i*3.3+1.65,250)}},
  moped(d=2){if(!on())return;const t=A.currentTime,g=env(.09,t,.3,d),b=A.createBiquadFilter(),o=A.createOscillator(),l=A.createOscillator(),lg=A.createGain();b.type='lowpass';b.frequency.value=520;o.type='sawtooth';o.frequency.setValueAtTime(78,t);o.frequency.linearRampToValueAtTime(96,t+d);l.frequency.value=24;lg.gain.value=16;l.connect(lg).connect(o.frequency);o.connect(b).connect(g).connect(sfx);o.start(t);l.start(t);o.stop(t+d+.4);l.stop(t+d+.4)},
  boom(){hiss(1.1,.6,'lowpass',420,.7);tone(85,.9,'sine',.5,0,28)},shot(k){k?(hiss(.07,.2,'bandpass',1800,.8),tone(170,.06,'triangle',.12,0,70)):tone(420,.1,'triangle',.12,0,180)},
  card(){hiss(.05,.13,'highpass',2600,1)},zap(){hiss(.1,.16,'highpass',3200,2);tone(1400,.07,'square',.05,0,300)},horn(){tone(370,.32,'sawtooth',.13);tone(466,.32,'sawtooth',.13);tone(370,.5,'sawtooth',.13,.42);tone(466,.5,'sawtooth',.13,.42)},wipe(){hiss(.09,.06,'bandpass',1200,1)}};

 /* ---- музика: крок = 1/16. Гармонія по такту, мелодія в ступенях від A3 ---- */
 const N=s=>220*2**(s/12);
 const TR={
  // «Ранок на ґанку»: тепла, перебори бандури
  day:{bpm:100,ch:[[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]],mel:[12,,,,10,,12,,15,,,,,,,,8,,,,7,,8,,12,,,,,,,,10,,,,12,,10,,7,,,,3,,,,5,,,,7,,2,,5,,,,,,,,],drum:'k...h...k.k.h...',v:1},
  // «Лампа й кіт»: спокійний вечір
  eve:{bpm:78,ch:[[-4,0,3,7],[3,7,10,14],[0,3,7,10],[-2,2,5,10]],mel:[15,,,,,,14,,12,,,,,,,,10,,,,,,12,,7,,,,,,,,12,,,,,,10,,7,,,,5,,,,2,,,,,,5,,7,,,,,,,,],drum:'k.....h.s..k..h.',v:.9},
  // «Гопак-техно»: гулянка
  party:{bpm:136,ch:[[-5,-2,2],[-5,-2,2],[0,3,7],[2,6,9]],mel:[7,,10,9,7,,5,,7,,,,2,,,,7,,10,9,7,,5,,7,,10,,14,,,,12,,15,14,12,,10,,12,,,,7,,,,9,,12,9,6,,9,,14,,12,,9,,,,],drum:'k.h.k.h.k.h.k.hh',v:1,acc:1},
  // «Бусік»: фолк-фонк для тривог, ТЦК і покеру
  bus:{bpm:128,ch:[[-3,0,4],[-3,0,4],[-7,-3,0],[-5,-1,2]],mel:[9,,,9,12,,9,,7,,9,,4,,,,9,,,9,12,,14,,16,,14,,12,,,,17,,,16,14,,12,,14,,12,,9,,,,11,,,11,14,,11,,7,,11,,14,,,,],drum:'k..k..s.k.k...s.',v:.95,bell:1}};
 function note(k,s,t){const T=TR[k],bar=(s>>4)%4,q=s&15,c=T.ch[bar],six=60/T.bpm/4,loop=(s>>6)%4,V=T.v,d=T.drum[q];
  if(loop||s>15){if(d=='k'){const g=env(.75*V,t,.002,.2);g.connect(mus);osc('sine',130,t,.22,g,42)}if(d=='s'||T.acc&&(q==4||q==12))noise(t,.13,.3*V,'bandpass',1900,.8,mus);if(d=='h')noise(t,.035,.13*V,'highpass',7000,1,mus)}
  // бас
  const B=T.acc?q%4==2:T.bell?'x..x..x...x..x..'[q]=='x':q==0||q==6||q==10;if(B){const f=N(c[0]-12)/(T.bell?2:1),g=env((T.bell?.6:.42)*V,t,.006,six*(T.bell?3.4:2.4)),l=A.createBiquadFilter();l.type='lowpass';l.frequency.value=T.bell?260:520;l.connect(g).connect(mus);osc(T.bell?'sawtooth':'triangle',f,t,six*4,l,T.bell&&q==10?f*.75:0);if(T.bell){const g2=env(.4*V,t,.005,six*3);g2.connect(mus);osc('sine',f,t,six*4,g2)}}
  // перебори / акорди
  if(T.acc){if(q%4==2)for(const n of c){const g=env(.07*V,t,.01,six*1.3);g.connect(mus);osc('sawtooth',N(n+12),t,six*2,g)}}
  else if(!T.bell){const ar=[0,,1,2,,1,,2,0,,2,1,,2,1,,][q];if(ar!=null){const f=N(c[ar%c.length]+12),g=env(.16*V,t,.003,.5);g.connect(mus);g.connect(echo);osc('triangle',f,t,.6,g);const g2=env(.035*V,t,.002,.12);g2.connect(mus);osc('square',f*2,t,.15,g2)}}
  else if(q==0)for(const n of c){const g=env(.045*V,t,.12,six*14);g.connect(mus);osc('sawtooth',N(n),t,six*16,g)}
  // мелодія: вступає не одразу, щоб не набридала
  const play=T.bell||T.acc?loop!=0:loop==1||loop==2,m=T.mel[s&63];if(play&&m!=null){const f=N(m+12*(T.bell?1:loop==2?1:0)),len=six*(T.bell?1.6:3.2);if(T.bell){const b=A.createBiquadFilter(),g=env(.2*V,t,.002,len);b.type='bandpass';b.frequency.value=1500;b.Q.value=.9;b.connect(g);g.connect(mus);g.connect(echo);osc('square',f,t,len,b);osc('square',f*1.48,t,len,b)}else{const g=env((T.acc?.14:.13)*V,t,.03,len);g.connect(mus);g.connect(echo);osc(T.acc?'square':'sine',f,t,len+.1,g);if(!T.acc){const g2=env(.03*V,t,.04,len);g2.connect(mus);osc('triangle',f*2,t,len,g2)}}}}
 function tick(){if(!A||A.state!='running')return;if(mode>0||!want||document.hidden){cur='';return}
  if(cur!=want){cur=want;step=0;next=A.currentTime+.08}if(next<A.currentTime)next=A.currentTime+.05;while(next<A.currentTime+.18){note(cur,step++,next);next+=60/TR[cur].bpm/4}}
 function setMode(m){mode=m;if(A&&mus){mus.gain.setTargetAtTime(m?0:.42,A.currentTime,.05);sfx.gain.setTargetAtTime(m>1?0:.75,A.currentTime,.02)}}
 // для перевірки гучності: рендер треку без колонок
 async function probe(k,sec=20){const keep=[A,sfx,mus,echo,noiseB],o=new OfflineAudioContext(1,44100*sec,44100);build(o,o.destination);const six=60/TR[k].bpm/4;for(let s=0;s*six<sec;s++)note(k,s,s*six+.02);const b=await o.startRendering();[A,sfx,mus,echo,noiseB]=keep;const d=b.getChannelData(0);let p=0,r=0;for(const x of d){p=Math.max(p,Math.abs(x));r+=x*x}return{peak:p,rms:Math.sqrt(r/d.length)}}
 return{init,tone,voice,hiss,sfx:S,music:k=>want=k,setMode,probe,get mode(){return mode},get now(){return cur},tracks:Object.keys(TR)}}
