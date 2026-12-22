// Міні-ігри ремонту, схованки й покер. K: малювання й помічники з основного скрипта.
function createMinis(K){
 const{R,O,P,L,Q,T,at2,star8,body,mini,clamp,rnd,pick,sfx,ctx}=K,H1='600 18px Unbounded,sans-serif',H2='800 22px Unbounded,sans-serif';
 const shuffle=a=>[...a].sort(()=>Math.random()-.5);
 function bg(W,H,c,c2,t,hint,left){R(0,0,W,H,c);for(let i=0;i<W/56+1;i++)for(let j=0;j<H/56+1;j++)at2(i*56+(j%2)*28,j*56,1,()=>star8(7,c2));T(t,14,34,'#fff',H1,'left');const F='500 15px Rubik,sans-serif',c0=ctx();c0.font=F;let l='',y=74;for(const w of hint.split(' ')){if(l&&c0.measureText(l+' '+w).width>W-28){T(l,14,y,'#fff',F,'left');l=w;y+=20}else l+=(l?' ':'')+w}T(l,14,y,'#fff',F,'left');if(left!=null){R(14,84,W-28,6,'#0005',3);R(14,84,(W-28)*clamp(left,0,1),6,'#fff',3)}}
 const LIM=16;
 // дроти, як в Among Us
 function wires(t,cb){const C=['#ff4d63','#ffd21c','#3fa0ff','#5fd07a'],l=shuffle([0,1,2,3]),r=shuffle([0,1,2,3]),ok={};let from=-1,p=[0,0],err=0,g={},fin=0;
  const res=()=>clamp(Object.keys(ok).length/4-err*.12,0,1);
  mini({cb,res,key(){},down(x,y){let b=60;l.forEach((c,i)=>{const d=Math.hypot(x-g.x,y-g.y[i]);if(!ok[c]&&d<b||!ok[c]&&x<g.x+50&&Math.abs(y-g.y[i])<g.s*.5){b=d;from=i}});p=[x,y]},ptr(x,y){p=[x,y]},
   up(){if(from<0)return;const i=r.findIndex((c,i)=>Math.abs(p[1]-g.y[i])<g.s*.5);if(p[0]>g.x2-70&&i>=0){if(r[i]==l[from]){ok[l[from]]=1;sfx.ok()}else{err++;sfx.zap()}}from=-1},
   run(dt,W,H){const o=K.mg(),w=Math.min(W-40,420),x=(W-w)/2;g={x:x+34,x2:x+w-34,s:(H-190)/4,y:[0,1,2,3].map(i=>120+(H-190)/4*(i+.5))};bg(W,H,'#2b3140','#343b4d',t,'З’єднай дроти однакових кольорів',1-o.t/LIM);R(x,104,w,H-150,'#4a5266',16);R(x+12,116,w-24,H-174,'#1d222e',10);
    const wire=(a,b,c)=>{Q(a[0],a[1],(a[0]+b[0])/2,Math.max(a[1],b[1])+14,b[0],b[1],'#0006',15);Q(a[0],a[1],(a[0]+b[0])/2,Math.max(a[1],b[1])+10,b[0],b[1],C[c],11)};
    l.forEach((c,i)=>{if(ok[c])wire([g.x,g.y[i]],[g.x2,g.y[r.indexOf(c)]],c)});if(from>=0)wire([g.x,g.y[from]],p,l[from]);
    for(const[a,xx,s]of[[l,g.x,-1],[r,g.x2,1]])a.forEach((c,i)=>{R(xx+(s<0?-34:0),g.y[i]-8,34,16,C[c],3);O(xx,g.y[i],13,13,'#c9ced6');O(xx,g.y[i],9,9,C[c])});
    if(Object.keys(ok).length==4){fin+=dt;T('Є контакт!',W/2,H/2,'#fff',H2)}if(fin>.6||o.t>LIM)o.end(res())}})}
 // цвяхи: влучити в зелену зону
 function nails(t,cb){const n=5;let i=0,hit=0,z=rnd(.2,.7),v=.85,sw=0,dep=Array(n).fill(0),fin=0,msg='';const pos=t=>(Math.sin(t*3.1*v)+1)/2;
  mini({cb,res:()=>hit/n,key(e,d){if(d&&e.key==' ')this.down()},down(){const o=K.mg();if(i>=n||sw>0)return;const a=Math.abs(pos(o.t)-z)<.115;sw=.22;if(a){hit++;dep[i]=1;msg='Рівно!'}else{dep[i]=.45;msg='По пальцю!'}sfx.hammer();if(!a)sfx.no();i++;z=rnd(.15,.85);v+=.13},
   run(dt,W,H){const o=K.mg();sw=Math.max(0,sw-dt);bg(W,H,'#7a4630','#86503a',t,'Тапни, коли повзунок у зеленій зоні');const w=Math.min(W-40,440),x=(W-w)/2,y=H*.56;R(x,y,w,64,'#c98f5c',8);for(let k=0;k<5;k++)Q(x+14,y+10+k*11,W/2,y+4+k*12,x+w-14,y+12+k*10,'#b57d4c',1.5);
    for(let k=0;k<n;k++){const nx=x+w*(k+.5)/n,h=46*(1-dep[k])+5;L(nx,y+6,nx+(dep[k]&&dep[k]<1?9:0),y-h,'#dfe6ea',6);R(nx-10+(dep[k]&&dep[k]<1?9:0),y-h-5,20,6,'#aeb8c0',2)}
    const k=Math.min(n-1,sw>0?i-1:i),nx=x+w*(k+.5)/n;at2(nx+66,y-86+(sw>0?46:0),1.7,()=>{ctx().rotate(sw>0?-.1:.5);L(10,0,56,14,'#8a5f45',8);R(-26,-13,38,24,'#5a6068',5)});
    R(x,y+110,w,26,'#1d1219',13);R(x+w*(z-.115),y+110,w*.23,26,'#5fd07a',13);const px=x+w*pos(o.t);R(px-4,y+102,8,42,'#fff',4);T(sw>0?msg:`Цвях ${Math.min(n,i+1)} із ${n}`,W/2,y+178,'#fff',H1);if(i>=n){fin+=dt;if(fin>.7)o.end(hit/n)}if(o.t>LIM+6)o.end(hit/n)}})}
 // терти пальцем
 function wipe(t,cb,c1='#9c1f3a',c2='#c24a5e'){const gx=12,gy=9,m=Array(gx*gy).fill(0);let g={x:0,y:0,w:1,h:1},pr=null,dn=false,fin=0,sn=0;const got=()=>m.reduce((a,b)=>a+b,0)/m.length;
  const rub=(x,y)=>{pr=[x,y];for(let j=0;j<gy;j++)for(let i=0;i<gx;i++){const q=i+j*gx;if(!m[q]&&Math.hypot(g.x+(i+.5)*g.w/gx-x,g.y+(j+.5)*g.h/gy-y)<34){m[q]=1;if(++sn%4==0)sfx.wipe()}}};
  mini({cb,res:()=>clamp(got()*1.06,0,1),key(){},down(x,y){dn=true;rub(x,y)},ptr(x,y){if(dn)rub(x,y)},up(){dn=false},
   run(dt,W,H){const o=K.mg();g={x:Math.max(16,W/2-240),y:96,w:Math.min(W-32,480),h:H-130};bg(W,H,'#4a4048','#54494f',t,'Розрівняй усю стіну пальцем',1-o.t/12);R(g.x,g.y,g.w,g.h,'#a59a90',6);const cw=g.w/gx,ch=g.h/gy;m.forEach((v,q)=>{const i=q%gx,j=q/gx|0;if(v){R(g.x+i*cw-.5,g.y+j*ch-.5,cw+1,ch+1,c1);at2(g.x+(i+.5)*cw,g.y+(j+.5)*ch,1,()=>star8(Math.min(cw,ch)*.28,c2))}else if((i*7+j*3)%5==0)L(g.x+i*cw+4,g.y+j*ch+4,g.x+(i+1)*cw-6,g.y+(j+1)*ch-8,'#8b8078',2)});
    if(pr&&dn){R(pr[0]-34,pr[1]-12,68,24,'#fff',8);R(pr[0]-6,pr[1]+12,12,34,'#c8102e',5)}T(Math.round(got()*100)+'%',W-20,H-12,'#fff',H1,'right');if(got()>.97){fin+=dt;if(fin>.4)o.end(1)}if(o.t>12)o.end(clamp(got()*1.06,0,1))}})}
 // повісити рівно
 function level(t,cb){let i=0,sc=0,fr=0,a=0,msg='',s=1.7;const n=3;mini({cb,res:()=>sc/n,key(e,d){if(d&&e.key==' ')this.down()},down(){if(fr>0||i>=n)return;const q=Math.max(0,1-Math.abs(a)/.34);sc+=q>.82?1:q*.8;msg=q>.82?'Ідеально!':q>.5?'Нормально':'Пізанська вежа';q>.5?sfx.ok():sfx.no();fr=.9;i++;s+=.6},
   run(dt,W,H){const o=K.mg();if(fr>0){fr-=dt;if(fr<=0&&i>=n)return o.end(sc/n)}else a=Math.sin(o.t*s)*.55;bg(W,H,'#8f1329','#9f2138',t,'Тапни, коли стоїть рівно');const y=H*.44;at2(W/2,y-86,1,()=>{ctx().rotate(a);L(0,0,-50,44,'#fff',2);L(0,0,50,44,'#fff',2);R(-84,42,168,122,'#d9ac45',8);R(-72,54,144,98,'#a9d8ee',3);R(-72,122,144,30,'#e6effa',3);P([[-26,112],[4,86],[34,112]],'#8a3a34');R(-18,110,44,26,'#7a4630');R(-4,118,14,18,'#ffd27a')});O(W/2,y-86,6,6,'#dfe6ea');
    const w=200;R(W/2-w/2,H-104,w,34,'#ffd21c',17);R(W/2-40,H-98,80,22,'#d8f7a0',11);O(W/2+clamp(-a*150,-32,32),H-87,9,9,'#fff');L(W/2-13,H-99,W/2-13,H-75,'#1d1219',2);L(W/2+13,H-99,W/2+13,H-75,'#1d1219',2);T(fr>0?msg:`Спроба ${i+1} із ${n}`,W/2,H-30,'#fff',H1)}})}
 // вентилі: повторити послідовність
 function valves(t,cb){const C=['#ff4d63','#ffd21c','#3fa0ff','#5fd07a'],seq=Array.from({length:4},()=>Math.random()*4|0);let sh=-1,st=.7,inp=0,good=0,fl=-1,ft=0,fin=0,rot=[0,0,0,0],g=[];
  mini({cb,res:()=>good/4,key(e,d){if(d&&'1234'.includes(e.key))this.hit(+e.key-1)},hit(i){if(sh<4||inp>=4)return;fl=i;ft=.25;rot[i]+=1.57;if(seq[inp]==i){good++;K.tone(330+i*110,.2,'triangle',.14)}else sfx.no();inp++},down(x,y){const i=g.findIndex(q=>Math.hypot(q[0]-x,q[1]-y)<q[2]);if(i>=0)this.hit(i)},
   run(dt,W,H){const o=K.mg();ft-=dt;if(ft<0)fl=-1;if(sh<4){st-=dt;if(st<0){sh++;st=.55;if(sh<4){fl=seq[sh];ft=.38;K.tone(330+fl*110,.25,'triangle',.14)}}}
    bg(W,H,'#1f5f68','#276d77',t,sh<4?'Запам’ятай порядок вентилів…':`Повтори: ${inp} із 4`);const r=Math.min(W*.19,(H-150)*.2,74),cx=W/2,cy=(H+70)/2;g=[0,1,2,3].map(i=>[cx+(i%2?1:-1)*r*1.35,cy+(i>1?1:-1)*r*1.25,r]);R(cx-r*1.35-8,cy-r*1.25,16,r*2.5,'#9fb0b8');R(cx+r*1.35-8,cy-r*1.25,16,r*2.5,'#9fb0b8');R(cx-r*1.35,cy-8,r*2.7,16,'#9fb0b8');
    g.forEach((q,i)=>at2(q[0],q[1],r/60,()=>{if(fl==i)O(0,0,66,66,'#fff9');ctx().rotate(rot[i]);O(0,0,54,54,C[i]);O(0,0,38,38,'#1f5f68');for(let k=0;k<4;k++){ctx().rotate(1.57);R(-6,0,12,46,C[i],5)}O(0,0,14,14,'#dfe6ea')}));
    if(inp>=4){fin+=dt;T(good==4?'Не тече!':'Трохи капає',cx,H-22,'#fff',H1)}if(fin>.7||o.t>LIM+4)o.end(good/4)}})}
 const KIND={stove:'valves',table:'nails',walls:'wipe',tv:'wires',tree:'level',toys:'level',didukh:'level',sofa:'nails',beds:'nails',carpet:'level',window:'wipe',boiler:'valves',tiles:'wipe',roof:'nails',den:'nails',gen:'wires',jars:'valves',lights:'wires',snowman:'wipe'};
 function repair(k,t,cb){const f={wires,nails,wipe,level,valves}[KIND[k]||'nails'];k=='tiles'?wipe(t,cb,'#bfe6e4','#8fd0cf'):k=='snowman'?wipe(t,cb,'#eef4ff','#cfdcf0'):k=='window'?wipe(t,cb,'#8cc8e2','#dff2f6'):f(t,cb)}
 // сховатись: тримай, щоб повзти, відпусти, коли озирається
 function hide(cb){let x=0,hold=false,look=0,nt=1.8,st=0,bad=0,warn=0; // st 0 спиною, 1 обертається, 2 дивиться
  mini({cb,res:()=>false,key(e,d){if(e.key==' ')hold=d},down(){hold=true},up(){hold=false},
   run(dt,W,H){const o=K.mg();nt-=dt;if(nt<0){st=(st+1)%3;nt=st==0?rnd(1.1,2.4):st==1?.55:rnd(.8,1.6);if(st==1)sfx.tap()}if(hold&&!bad)x+=dt*.115;if(st==2&&hold&&!bad){bad=1;sfx.horn()}
    bg(W,H,'#26304a','#2d3856','Тихо, ТЦК!','Тримай, щоб повзти в льох. Відпусти, коли озирається');const y=H*.72;R(0,y,W,H,'#4a5a48');R(0,y,W,8,'#5f7458');
    at2(W*.78,y+4,1.15,()=>{R(-90,-74,150,66,'#6f7a5a',10);R(-84,-66,40,28,'#bfe0ee',5);R(-38,-66,40,28,'#bfe0ee',5);R(8,-66,40,28,'#bfe0ee',5);O(-56,-6,16,16,'#1d1219');O(30,-6,16,16,'#1d1219')});
    at2(W*.55,y+6,1.35,()=>{const f=st==0?1:-1;ctx().scale(f,1);R(-10,-30,9,28,'#4a5230',3);R(2,-30,9,28,'#4a5230',3);R(-12,-5,14,6,'#1d1219',3);R(1,-5,14,6,'#1d1219',3);R(-15,-62,30,36,'#6f7a4a',8);R(-15,-34,30,5,'#3a2c20');R(-19,-58,9,28,'#59643c',5);R(10,-58,9,28,'#59643c',5);O(0,-74,14,14,'#e6b08c');R(-16,-91,32,13,'#59643c',6);if(st){R(4,-81,18,4,'#4a5230',2);O(3,-73,2,2.4,'#1d1219');O(10,-73,2,2.4,'#1d1219');R(1,-68,12,3.4,'#3a2a22',2)}if(st)T('!',f*26,-88,'#ffd21c','800 30px Unbounded,sans-serif')});if(st==2){ctx().globalAlpha=.25;P([[W*.55-14,y-92],[0,y-150],[0,y+10]],'#ffd21c');ctx().globalAlpha=1}
    const px=30+x*(W*.42);[0,1,2,3].forEach(i=>at2(Math.max(16,px-i*17),y+34,.72,()=>body({st:hold?'walk':'idle',hang:0},i,o.t+i)));R(W*.45,y+26,54,16,'#1d1219',6);T('ЛЬОХ',W*.45+27,y+60,'#fff','700 13px Rubik,sans-serif');
    R(14,H-22,W-28,8,'#0006',4);R(14,H-22,(W-28)*clamp(x,0,1),8,'#5fd07a',4);if(bad){warn+=dt;T('Громадянине, стійте!',W/2,H*.4,'#fff',H2);if(warn>1.1)o.end(false)}if(x>=1)o.end(true)}})}

 /* ---- покер: п’ятикартковий з обміном, один на один ---- */
 const RN=['2','3','4','5','6','7','8','9','10','В','Д','К','Т'],SU=['♠','♥','♦','♣'],HN=['Старша карта','Пара','Дві пари','Трійка','Стріт','Флеш','Фул-хаус','Каре','Стріт-флеш'];
 function rank(h){const c={};h.forEach(x=>c[x.r]=(c[x.r]||0)+1);const g=Object.keys(c).map(Number).sort((a,b)=>c[b]-c[a]||b-a),f=h.every(x=>x.s==h[0].s),r=h.map(x=>x.r).sort((a,b)=>a-b);let st=g.length==5&&r[4]-r[0]==4,top=r[4];if(g.length==5&&r.join()=='0,1,2,3,12'){st=true;top=3}
  const k=c[g[0]],k2=c[g[1]]||0,t=st&&f?8:k==4?7:k==3&&k2==2?6:f?5:st?4:k==3?3:k==2&&k2==2?2:k==2?1:0;return[t,...(st?[top]:g)]}
 const cmp=(a,b)=>{for(let i=0;i<Math.max(a.length,b.length);i++){const d=(a[i]||0)-(b[i]||0);if(d)return d}return 0};
 function draw(h,deck){const k=rank(h),c={};h.forEach(x=>c[x.r]=(c[x.r]||0)+1);if(k[0]>=4)return h;const s=h.map(x=>x.s),fl=[0,1,2,3].find(q=>s.filter(z=>z==q).length==4);if(k[0]==0&&fl!=null)return h.map(x=>x.s==fl?x:deck.pop());return h.map(x=>c[x.r]>1||k[0]==0&&x.r>=11?x:deck.pop())}
 // o: {name,img,line,money():n, pay(v), stake, home, end(hands,net)}
 function poker(o){const el=K.panel('Покер: '+o.name,()=>finish()),st=o.home?[0]:[50,100,250];let bet=0,me=[],op=[],deck=[],sel=new Set(),ph='bet',msg=o.line,hands=0,net=0,over=false;
  const finish=()=>{if(ph=='draw'||ph=='act'||ph=='call'){settle(-1,'Ти встав з-за столу посеред роздачі. Ставка пропала.');render();return false}over=true;o.end(hands,net);return true};
  const settle=(w,m)=>{hands++;const v=w*bet;net+=v;if(!o.home)o.pay(v);else o.pay(w);msg=m;ph='bet';w>0?sfx.coin():w<0?sfx.lose():sfx.tap()};
  const show=()=>{const a=rank(me),b=rank(op),d=cmp(a,b),n=`У тебе ${HN[a[0]].toLowerCase()}, у суперника ${HN[b[0]].toLowerCase()}. `;ph='show';settle(Math.sign(d),n+(d>0?(o.home?'Твоя взяла!':`Твої ${bet} ₴!`):d<0?(o.home?'Щелбан тобі.':`Мінус ${bet} ₴.`):'Нічия.'));open=true};let open=false;
  const card=(c,i,b)=>b?'<span class="cd bk"></span>':`<button class="cd ${c.s==1||c.s==2?'rd':''} ${sel.has(i)?'on':''}" data-c="${i}" aria-pressed="${sel.has(i)}"><b>${RN[c.r]}</b><i>${SU[c.s]}</i></button>`;
  function render(){const m=o.money();el.innerHTML=`<div class="pk"><div class="op">${o.img?`<img alt="" src="${o.img}">`:''}<p>${K.esc(msg)}</p></div><div class="hd">${op.length?op.map((c,i)=>open?card(c,'x'):card(c,i,true)).join(''):''}</div><div class="hd me">${me.map((c,i)=>card(c,i)).join('')}</div><p class="bk2">${o.home?'Граємо на щелбани':`Каса: ${Math.round(m)} ₴${ph!='bet'?`, на кону ${bet} ₴`:''}`}. ${ph=='draw'?'Познач карти, які хочеш поміняти.':me.length&&ph!='bet'?'Зараз у тебе: '+HN[rank(me)[0]].toLowerCase()+'.':''}</p><div class="bt">${
    ph=='bet'?st.map(s=>`<button data-b="${s}" ${!o.home&&m<s*2?'disabled':''}>${o.home?'Роздати':'Ставка '+s+' ₴'}</button>`).join('')+'<button class="g" data-b="x">Досить</button>':ph=='draw'?`<button data-b="d">${sel.size?'Поміняти '+sel.size:'Лишити все'}</button>`:ph=='act'?`<button data-b="s">Відкритись</button>${o.home?'':`<button data-b="r">Підняти до ${bet*2} ₴</button>`}<button class="g" data-b="f">Пас</button>`:`<button data-b="c">Відповісти, ${bet*2} ₴</button><button class="g" data-b="f">Пас</button>`}</div></div>`}
  el.onclick=e=>{const b=e.target.closest('button');if(!b||over)return;if(b.dataset.c!=null){const i=+b.dataset.c;if(ph=='draw'&&!isNaN(i)){sel.has(i)?sel.delete(i):sel.add(i);sfx.card();render()}return}const a=b.dataset.b;
   if(a=='x'){K.closePanel();return}
   if(ph=='bet'){bet=+a;deck=shuffle(Array.from({length:52},(_,i)=>({r:i%13,s:i/13|0})));me=deck.splice(0,5).sort((a,b)=>b.r-a.r);op=deck.splice(0,5);sel.clear();open=false;ph='draw';msg=pick(['Ну, поїхали.','Карта йде до карти.','Не дивись так, я не блефую.','Роздаю чесно, майже.']);sfx.card()}
   else if(a=='d'){me=me.map((c,i)=>sel.has(i)?deck.pop():c).sort((a,b)=>b.r-a.r);sel.clear();op=draw(op,deck);ph='act';sfx.card();const k=rank(op)[0];if(!o.home&&(k>=2&&Math.random()<.5||k<1&&Math.random()<.14)){ph='call';msg=pick(['Піднімаю! Слабо?','Подвоюю, бо можу.'])}else msg=pick(['Хм.','Цікаво, цікаво.','Твій хід.'])}
   else if(a=='s')show();else if(a=='c'){bet*=2;show()}else if(a=='r'){const k=rank(op);bet*=2;if(k[0]==0&&Math.random()<.6||k[0]==1&&k[1]<6&&Math.random()<.3){bet/=2;settle(1,`Суперник скинув карти. Твої ${bet} ₴!`);open=false}else show()}else if(a=='f')settle(-1,o.home?'Пас. Щелбан!':`Пас. Мінус ${bet} ₴.`);
   render()};render()}
 return{repair,hide,poker,rank,cmp,wires,nails,wipe,level,valves}}
