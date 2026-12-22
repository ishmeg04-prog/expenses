// Екшн-міні-ігри: вилазка до СС, перегони «Ланосів», оборона хати, сніжки. Кожна віддає результат у cb.
function createRaids(G,k){
 const{clamp,rnd,pick,sfx}=G,{R,O,P,L,T,spr,mini,mg,A}=k,F1='700 26px "Handjet",sans-serif',F2='700 34px "Handjet",sans-serif',win=()=>G.sea()=='win';
 const DIR={KeyW:'u',ArrowUp:'u',KeyS:'d',ArrowDown:'d',KeyA:'l',ArrowLeft:'l',KeyD:'r',ArrowRight:'r'},top=(W,s,p)=>{R(8,8,Math.min(W-150,430),62,'#2a1420e0',6);T(s,20,34,'#fff',F1,'left');R(20,48,Math.min(W-174,406),9,'#0006');R(20,48,Math.min(W-174,406)*clamp(p,0,1),9,'#ffd84a')},say=(W,H,s,y=.42)=>{R(W/2-270,H*y-26,540,38,'#2a1420e0',6);T(s,W/2,H*y,'#fff',F1)};

 /* ---------- ВИЛАЗКА ДО СС ---------- */
 function sneak(i,cb){const DUR=48,K={};let p={x:.05,y:.55,f:0,d:0},to=null,got=0,see=0,bark=0,end=0,msg='',ss={x:.8,y:.3,a:Math.PI,k:0};
  const cell=[[.3,.2],[.55,.15],[.82,.16],[.42,.52],[.68,.5],[.9,.55],[.32,.85],[.6,.86],[.86,.88]].sort(()=>Math.random()-.5),wood=cell.slice(0,5).map(q=>({x:q[0]+rnd(-.04,.04),y:q[1]+rnd(-.04,.04)})),bush=[[.2,.34],[.46,.3],[.7,.3],[.24,.7],[.52,.7],[.76,.72]].map(q=>({x:q[0]+rnd(-.03,.03),y:q[1]+rnd(-.03,.03)})),dog={x:rnd(.44,.6),y:rnd(.38,.62)},way=[[.86,.2],[.86,.8],[.5,.82],[.5,.22]];
  mini({cb,res:()=>({n:0,out:1}),key(e,d){const q=DIR[e.code];if(q){K[q]=d;to=null}},down(x,y){to=[x,y]},ptr(x,y){if(to)to=[x,y]},up(){to=null},
   run(dt,W,H){const o=mg(),t=o.t;o.dbg={p,ss,wood,dog,got,bush};const y0=92,h=H-y0-14,sx=x=>x*W,sy=y=>y0+y*h,as=h/W;
    let dx=(K.r?1:0)-(K.l?1:0),dy=(K.d?1:0)-(K.u?1:0);if(to){dx=to[0]-sx(p.x);dy=to[1]-sy(p.y);if(Math.hypot(dx,dy)<12)dx=dy=0}const m=Math.hypot(dx,dy);
    if(m&&!end){p.x=clamp(p.x+dx/m*dt*.2,.01,.98);p.y=clamp(p.y+dy/m*dt*.2/as,.04,.99);p.f+=dt*8;p.d=Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?0:2}
    const w=way[ss.k%4],wx=w[0]-ss.x,wy=(w[1]-ss.y)*as,wl=Math.hypot(wx,wy);if(wl<.02)ss.k++;else if(!end){ss.x+=wx/wl*dt*.085;ss.y+=wy/wl*dt*.085/as}let ta=Math.atan2(wy,wx)+Math.sin(t*1.5)*.75,da=((ta-ss.a+Math.PI*3)%(Math.PI*2))-Math.PI;ss.a+=da*dt*3;
    const hid=bush.some(b=>Math.hypot(b.x-p.x,(b.y-p.y)*as)<.04),vx=p.x-ss.x,vy=(p.y-ss.y)*as,vd=Math.hypot(vx,vy),va=Math.abs(((Math.atan2(vy,vx)-ss.a+Math.PI*3)%(Math.PI*2))-Math.PI),lit=!hid&&(vd<.24&&va<.36||vd<.05);
    see=clamp(see+(lit?dt*1.35:-dt*.8),0,1);const dd=Math.hypot(dog.x-p.x,(dog.y-p.y)*as);if(dd<.075&&m&&!end){bark+=dt;if(bark>.75){bark=-2;see=Math.max(see,.6);ss.a=Math.atan2((p.y-ss.y)*as,p.x-ss.x);sfx.no();msg='Гав! СС обернувся'}}else bark=Math.min(bark+dt,Math.max(0,bark-dt*.5));
    for(const q of wood)if(!q.ok&&Math.hypot(q.x-p.x,(q.y-p.y)*as)<.032){q.ok=1;got++;sfx.coin();msg=got<5?'Є дошка':'Усе зібрано, назад!'}
    R(0,0,W,H,win()?'#5a6a9a':'#2f4a3a');for(let i=0;i<70;i++)R((i*173.3)%W,y0+(i*97.7)%h,3,3,win()?'#7a8aba':'#3f5f48');R(0,y0-8,W,8,'#3a2a34');for(let i=0;i<W/22;i++)R(i*22,y0-34,15,30,'#6a4a3a',2);
    R(0,y0,W*.035,h,'#ffd84a30');T('←',W*.018,y0+h/2,'#ffd84a',F2);
    P([[sx(ss.x),sy(ss.y)-34],...[-.36,-.18,0,.18,.36].map(a=>[sx(ss.x+Math.cos(ss.a+a)*.24),sy(ss.y+Math.sin(ss.a+a)*.24/as)])],see>.4?'#ff5a4a70':'#ffe98a60');
    const dr=[];for(const q of wood)if(!q.ok)dr.push([q.y,()=>{const x=sx(q.x),y=sy(q.y);R(x-22,y-8,44,8,'#c98f5c',2);R(x-18,y-16,40,8,'#e0ab74',2);R(x-22,y-8,44,2,'#ffe0b0')}]);
    for(const b of bush)dr.push([b.y+.03,()=>{const x=sx(b.x),y=sy(b.y),c=win()?['#3a5a50','#e8f0ff']:['#2f6a3a','#5aa04a'];O(x,y+12,50,24,'#0003');O(x-24,y-4,30,26,c[0]);O(x+24,y-4,30,26,c[0]);O(x,y-18,34,30,c[0]);O(x-22,y-16,20,12,c[1]);O(x+22,y-15,18,11,c[1]);O(x,y-34,22,12,c[1])}]);dr.push([dog.y,()=>{spr(A.dog(2,bark<0?t*8|0:0,bark<0),sx(dog.x),sy(dog.y),2.4);if(bark>=0)T('хрр',sx(dog.x)+34,sy(dog.y)-44-Math.sin(t*2)*4,'#fff',F1)}]);
    dr.push([ss.y,()=>spr(A.man(18,Math.abs(Math.cos(ss.a))>.7?Math.cos(ss.a)>0?1:3:Math.sin(ss.a)>0?0:2,t*5|0),sx(ss.x),sy(ss.y),2.5)],[p.y,()=>{const c=k.ctx();c.globalAlpha=hid?.55:1;spr(A.man(i,p.d,m?p.f|0:0),sx(p.x),sy(p.y),2.5);c.globalAlpha=1;if(see>.05){R(sx(p.x)-26,sy(p.y)-88,52,8,'#0008');R(sx(p.x)-26,sy(p.y)-88,52*see,8,'#ff4a3a')}}]);dr.sort((a,b)=>a[0]-b[0]).forEach(q=>q[1]());
    top(W,`Дошки: ${got} із 5`,1-t/DUR);if(t<4)say(W,H,'Веди героя пальцем. Збери дошки й утікай ліворуч');else if(t<7)say(W,H,'У кущах не видно. Повз пса краще не ходити');else if(msg&&t%4<1.6)T(msg,W/2,y0+30,'#fff',F1);
    if(end){end-=dt;T(see>=1?'А хто це тут?!':'Світає!',W/2,H*.5,'#fff',F2);if(end<=0)o.end({n:0,out:0})}else if(see>=1){end=1.1;sfx.horn()}else if(p.x<.035&&got)o.end({n:got,out:1});else if(t>DUR){end=1.1;sfx.no()}}})}

 /* ---------- ПЕРЕГОНИ ---------- */
 function race(riv,cb){const LEN=13500,LN=4;let y=.4,ty=.4,ky=0,v=300,d=0,bo=0,inv=0,nx=700,it=[],end=0,pl=0,off=0,msg='',mt=0;const rv=riv.map((q,i)=>({...q,d:60+i*40,l:i?3:0,y:i?.87:.13,v:330,hz:rnd(0,6)}));
  mini({cb,res:()=>({pl:3}),key(e,q){const c=DIR[e.code];if(c=='u')ky=q?-1:0;if(c=='d')ky=q?1:0;this.py=null},ptr(a,b){this.py=b},down(a,b){this.py=b},
   run(dt,W,H){const o=mg(),t=o.t;o.dbg={it,y,a:H*.3,b:H-24};const a=H*.3,b=H-24,lh=(b-a)/LN,go=t>2.2,px=W*.28;if(o.py!=null)ty=clamp((o.py-a)/(b-a),.09,.94);if(ky)ty=clamp(ty+ky*dt*1.2,.09,.94);y+=clamp(ty-y,-dt*1.35,dt*1.35);inv-=dt;bo-=dt;mt-=dt;
    if(go&&!end){const mx=bo>0?760:480;v+=clamp(mx-v,-900*dt,230*dt);d+=v*dt;for(const q of rv){q.hz-=dt;if(q.hz<0){q.hz=rnd(3,6.5);q.slow=.7;q.l=Math.random()*4|0}q.slow-=dt;const w=(q.slow>0?q.s*.72:q.s)+clamp((d-q.d)*.05,-34,42);q.v+=clamp(w-q.v,-500*dt,200*dt);q.d+=q.v*dt;q.y+=clamp((q.l+.5)/4-q.y,-dt*.5,dt*.5)}}else if(!go)v=0;
    off=d;while(nx<d+W*1.4&&nx<LEN-500){const l=Math.random()*4|0,z=Math.random();it.push({x:nx,l,k:z<.2?'nit':z<.55?'hole':z<.8?'drift':'goat',p:rnd(0,6)});if(Math.random()<.4)it.push({x:nx+40,l:(l+1+(Math.random()*2|0))%4,k:'hole',p:0});nx+=rnd(260,430)}
    const wn=win(),nt=G.dark();R(0,0,W,a,nt?'#2a3260':'#8ad0f4');for(let i=0;i<8;i++){const x=((i*190-off*.3)%(W+240)+W+240)%(W+240)-120;spr(A.tree(i%4,G.sea()),x,a+4,1.9)}for(let i=0;i<26;i++){const x=((i*52-off*.62)%(W+80)+W+80)%(W+80)-40;spr(A.man(17+i*5%14,0,t*4+i|0,i%3?'walk':'cheer'),x,a+2,1.3)}
    R(0,a-2,W,H,wn?'#dfe8f8':'#7ab85a');R(0,a,W,b-a,wn?'#a8b4d0':'#8a7a68');for(let l=1;l<4;l++)for(let i=0;i<W/90+2;i++)R(i*90-off%90,a+l*lh-2,40,4,'#ffffff60');
    const fx=px+(LEN-d);if(fx<W+80)for(let i=0;i<10;i++)for(let j=0;j<2;j++)R(fx+j*16,a+i*(b-a)/10,16,(b-a)/10,(i+j)%2?'#fff':'#1a1220');
    const Y=a+y*(b-a);for(const q of it){const x=px+q.x-d;q.sx=x;const qy=a+(q.l+.5)*lh;if(!q.ok&&Math.abs(x-px)<60&&Math.abs(qy-Y)<lh*.55){if(q.k=='nit'){q.ok=1;bo=1.7;sfx.zap();msg='Сало-нітро!';mt=1}else if(inv<=0){q.ok=2;inv=1;v*=.42;bo=0;sfx.boom();msg=q.k=='goat'?'Ме-е-е!':q.k=='hole'?'Яма!':'Замет!';mt=1}}}it=it.filter(q=>q.sx==null||q.sx>-120&&q.ok!=1);
    const dr=[];for(const q of it){const qy=a+(q.l+.5)*lh;dr.push([qy,()=>{const x=q.sx;if(q.k=='hole'){O(x,qy+lh*.12,42,lh*.2,'#3a3a48');O(x,qy+lh*.15,34,lh*.13,'#22222c')}else if(q.k=='drift'){O(x,qy+lh*.2,46,lh*.26,wn?'#fff':'#d8b868');O(x-12,qy+lh*.1,20,lh*.16,wn?'#fff':'#f0d080')}else if(q.k=='goat')spr(A.goat(t*5&1),x,qy+lh*.4,2);else{R(x-22,qy-10,44,24,'#fff4e8',4);R(x-22,qy-1,44,5,'#f0a0a0');R(x-22,qy+8,44,6,'#c8803a',2)}}])}
    for(const q of rv){const x=px+q.d-d,qy=a+q.y*(b-a);dr.push([qy,()=>{if(x>-120&&x<W+120){spr(A.car('car',q.c),x,qy+lh*.42+(t*13&1),2.2);{R(x-34,qy-lh*.98,68,26,'#2a1420d0',5);T(q.n,x,qy-lh*.98+20,'#fff',F1)}}}])}
    dr.push([Y,()=>{if(inv>0&&(t*16|0)%2)return;if(bo>0)for(let i=0;i<3;i++)O(px-66-i*20,Y+lh*.2,14-i*3,8,['#ffd84a','#ff8a2a','#ff4a3a'][i]);spr(A.car('car',G.car()),px,Y+lh*.42+(t*14&1),2.2)}]);dr.sort((q,w)=>q[0]-w[0]).forEach(q=>q[1]());
    const al=[{d,me:1},...rv].sort((q,w)=>w.d-q.d),me=al.findIndex(q=>q.me)+1;top(W,`Місце: ${me} із ${al.length}`,d/LEN);if(mt>0){R(px-90,Y-lh*.95-30,180,42,'#2a1420d0',6);T(msg,px,Y-lh*.95,'#fff',F1)};
    if(!go)T(t<.7?'3':t<1.4?'2':'1',W/2,H*.5,'#fff','700 90px "Handjet",sans-serif');else if(t<5)say(W,H,'Води пальцем угору й униз. Сало дає нітро',.26);
    if(!end&&d>=LEN){end=1.3;pl=me;sfx.jingle()}if(end){end-=dt;T(pl==1?'Перші!':`Фініш, місце ${pl}`,W/2,H*.5,'#fff','700 60px "Handjet",sans-serif');if(end<=0)o.end({pl})}}})}

 /* ---------- ОБОРОНА ХАТИ ---------- */
 function siege(o0,cb){const DUR=38;let E=[],hp=3+o0.f*2,max=hp,tr=o0.t,nx=1.6,sh=[],ko=0,cd=0,end=0,q0=0,msg='',mt=0,seen={};const LY=[.3,.56,.72,.88];
  const hit=e=>{if(!e||cd>0||end||e.x>.99)return;cd=.27;sh.push({x:e.sx,y:e.sy-20,t:.16});e.hp--;e.fl=.1;sfx.hammer();if(e.hp<=0){e.dead=.5;ko++;if(e.k=='dog'){msg=pick(['Ковбасу зловив, задоволений','Хороший хлопчик']);mt=.8}else if(e.k=='tck'){msg=pick(['Папка в снігу','«Я зайду пізніше»']);mt=.8}else sfx.boom()}};
  mini({cb,res:()=>({hp:0,ko,max}),key(e,d){if(!d||e.repeat)return;const n='1234'.indexOf(e.key),L=E.filter(q=>!q.dead&&q.x<.99&&(n<0?e.key==' ':q.l==n)).sort((a,b)=>a.x-b.x);if(L.length)hit(L[0])},
   down(x,y){let b=null,m=74;for(const e of E){if(e.dead)continue;const d=Math.hypot(e.sx-x,e.sy-34-y);if(d<m){m=d;b=e}}if(b)hit(b);else sfx.tap()},
   run(dt,W,H){const o=mg(),t=o.t,fx=W*.24;o.dbg=E;cd-=dt;mt-=dt;nx-=dt;if(nx<0&&t<DUR-4&&!end){nx=rnd(.7,1.25)*(1-t*.011)/o0.w;const z=Math.random(),K=t<5?'dog':z<.42?'dog':z<.74?'tck':'sh';E.push({k:K,l:K=='sh'?0:1+(Math.random()*3|0),x:1.05,hp:K=='tck'?2:1,p:rnd(0,6),c:Math.random()*5|0});if(!seen[K]){seen[K]=1;q0=2.4;msg={dog:'Пси по ковбасу! Тапай по них',tck:'ТЦКшник із текою: два влучання',sh:'Шахед згори! Не пропусти'}[K];mt=2.4}}
    R(0,0,W,H,'#28305a');for(let i=0;i<40;i++)R((i*211.7)%W,(i*67.3)%(H*.36),2,2,'#fff');const g=win();R(0,H*.42,W,H,g?'#b8c4e4':'#3f6a48');for(let i=0;i<7;i++)spr(A.tree(i%4,G.sea()),W*.3+i*W*.12,H*.44,1.5);
    if(o0.l)P([[W*.13,H*.3],[W,H*.38],[W,H]],'#ffe98a2a');for(let l=1;l<4;l++)R(0,H*LY[l]+4,W,3,'#0000001c');{const c=k.ctx(),h=k.home(),z=W*.34/h.width;c.imageSmoothingEnabled=false;c.drawImage(h,-W*.09,H*.5-h.height*z,h.width*z,h.height*z)};
    for(let i=0;i<tr;i++){const x=W*(.42+i*.07);R(x-20,H*.92,40,6,'#3a2a34',3);for(let j=0;j<4;j++)P([[x-18+j*10,H*.92],[x-13+j*10,H*.92-12],[x-8+j*10,H*.92]],'#c8d0dc')}
    for(const e of E){if(e.dead!=null){e.dead-=dt;continue}const v={dog:.125,tck:.058,sh:.1}[e.k]*(o0.l?.8:1)*(1+t*.007);if(!end)e.x-=v*dt;e.fl-=dt;e.sx=e.x*W;e.sy=H*LY[e.l]+(e.l?0:Math.sin(t*2+e.p)*12);
     if(e.l&&tr>0&&e.x<.42+(tr-1)*.07&&!e.tp){tr--;e.dead=.5;ko++;sfx.boom();msg='Пастка спрацювала';mt=.8}else if(e.sx<fx&&!end){e.dead=.4;e.bad=1;hp-=e.k=='dog'?.5:1;sfx.no();if(hp<=0){hp=0;end=1.4;sfx.boom()}}}
    E=E.filter(e=>e.dead==null||e.dead>0).sort((a,b)=>a.l-b.l);for(const e of E){const x=e.sx,y=e.sy;if(e.dead){for(let i=0;i<6;i++)O(x+Math.cos(i)*50*(.6-e.dead),y-26+Math.sin(i)*34*(.6-e.dead),8*e.dead*2,8*e.dead*2,e.bad?'#ff6a4a':'#fff');continue}if(e.k=='dog')spr(A.dog(e.c,t*9+e.p|0,1),x,y,2.6);else if(e.k=='tck')spr(A.man(16,3,t*5+e.p|0),x,y+(e.fl>0?-5:0),2.6);else{P([[x-40,y-20],[x+26,y-44],[x+34,y-20],[x+26,y+4]],'#d8dce4');P([[x-40,y-20],[x+26,y-28],[x+26,y-12]],'#8a90a4');R(x+30,y-34+(t*30&1)*4,4,26,'#3a3a48')}if(e.k=='tck'&&e.hp<2)R(x-16,y-80,16,5,'#ff4a3a');else if(e.k=='tck')R(x-16,y-80,32,5,'#4aa85a')}
    for(let i=0;i<11;i++){const y=H*.5+i*H*.045,ok=i/11<hp/max;R(fx-9+(i%2)*3,y-26,13,38,ok?'#c98f5c':'#5a3a2c',2);if(ok)P([[fx-9+(i%2)*3,y-26],[fx-2+(i%2)*3,y-36],[fx+4+(i%2)*3,y-26]],'#e0ab74')}[0,1,2,3].forEach(i=>spr(A.man(i,1,t*5+i|0,cd>0&&(i+(t*3|0))%4==0?'cheer':'walk'),W*.13+i%2*30,H*(.62+i*.09),2.1));
    for(const s of sh){s.t-=dt;const q=1-clamp(s.t/.16,0,1);O(W*.17+(s.x-W*.17)*q,H*.6+(s.y-H*.6)*q,9,9,'#fff')}sh=sh.filter(s=>s.t>0);
    if(G.pc())for(let l=0;l<4;l++){R(W-34,H*LY[l]-30,26,30,'#fff',4);T(''+(l+1),W-21,H*LY[l]-8,'#2a1420',F1)}
    top(W,`Паркан: ${Math.ceil(hp)} із ${max}. Відбито ${ko}`,1-t/DUR);if(mt>0)say(W,H,msg,.2);
    if(end){end-=dt;T(hp?'Відбились!':'Паркан упав!',W/2,H*.5,'#fff','700 60px "Handjet",sans-serif');if(end<=0)o.end({hp,ko,max})}else if(t>DUR&&!E.some(e=>!e.dead)||t>DUR+9){end=1.2;sfx.jingle()}}})}

 /* ---------- СНІЖКИ АБО ПОДУШКИ ---------- */
 function snow(i,j,cb){const DUR=15,NEED=7;let s=-1,st=.8,up=0,n=0,miss=0,fl=[0,0,0],hitT=0,you=0;const hit=l=>{if(fl[l]>0||n>=NEED)return;fl[l]=.2;if(s==l&&up>.35&&!hitT){n++;hitT=.35;sfx.boom()}else{miss++;you=.3;sfx.no()}};
  mini({cb,res:()=>n/NEED,key(e,d){const q='123'.indexOf(e.key);if(d&&!e.repeat&&q>=0)hit(q)},down(x,y,W){hit(clamp(x/W*3|0,0,2))},
   run(dt,W,H){const o=mg(),t=o.t,w=win();st-=dt;you=Math.max(0,you-dt);fl=fl.map(q=>Math.max(0,q-dt));if(hitT){hitT-=dt;if(hitT<=0){hitT=0;s=-1;st=.35}}else if(st<0){if(s<0){s=Math.random()*3|0;st=rnd(.75,1.1)-t*.02}else{s=-1;st=rnd(.25,.6)}}up=clamp(up+(s>=0?6:-9)*dt,0,1);
    k.bg(W,H,w?'#4a62a0':'#7a4a6a',w?'#5570b0':'#88567a',w?'Сніжки по-дорослому':'Бій подушками','Тапай по тому, хто вистромився',1-t/DUR);const y=H*.72;R(0,y,W,H,w?'#dfe8f8':'#b87a4a');
    for(let l=0;l<3;l++){const x=W*(l+.5)/3;if(s==l)spr(A.man(j,0,0,hitT?'cheer':'walk'),x+(hitT?rnd(-3,3):0),y+70-up*74,4.2);O(x,y+30,W*.125,46,w?'#fff':'#e8d8f0');O(x,y+52,W*.14,40,w?'#eaf0fc':'#d8c4e4');if(fl[l]>0){const q=1-fl[l]/.2;O(W/2+(x-W/2)*q,H+(y-40-H)*q,15,15,'#fff')}if(hitT&&s==l)for(let i=0;i<9;i++)O(x+Math.cos(i*.7)*70*(.4-hitT)*2,y-60+Math.sin(i*.7)*70*(.4-hitT)*2,9,9,'#fff')}
    spr(A.man(i,2,t*6|0),W/2+(you?rnd(-4,4):0),H+34,3.6);T(`${n} із ${NEED}`,W-20,H-18,w?'#2a1420':'#fff',F2,'right');if(t>DUR||n>=NEED&&!hitT)o.end(clamp(n/NEED-miss*.03,0,1))}})}
 return{sneak,race,siege,snow}}
