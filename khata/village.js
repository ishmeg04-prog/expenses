// Відкрите село: ходиш кимось із хлопців, дивишся зверху, з-за спини або його очима.
// V: помічники 3D-сцени (V3.kit), K: стан гри й дії. Земля y=0, X вправо, Z до глядача.
function createVillage(V,K){
 const{T3,R,B,person,IT,dogM,SEA,CR,mixc,lit,gW,gC,sign}=V,scene=new T3.Scene(),cam=new T3.PerspectiveCamera(42,1,4,5200);
 const BX=1290,ZN=-1330,ZS=800,VN=['Зверху','За спиною','Його очима'];
 const PL=[
  {k:'home',n:'Ваша хата',a:'Додому',x:-650,z:-250,w:330,h:210,d:220,wall:'#7a4630',own:1},
  {k:'galya',n:'Баба Галя',a:'Постукати',x:-160,z:-240,wall:'#e8d4c4',roof:'#2f6f9a',look:17},
  {k:'ss',n:'СС',a:'Постукати',x:350,z:-240,wall:'#c9ccd2',roof:'#4a4a54',look:18},
  {k:'tuz',n:'Вова Тузін',a:'Постукати',x:850,z:-240,wall:'#e6d9a8',roof:'#8a5a2c',look:19},
  {k:'pok',n:'Покер у Стьопи',a:'Зайти',x:-650,z:-1040,wall:'#a8845c',roof:'#5a3a2a',look:13,look2:14},
  {k:'girl',n:'Дівоча хата',a:'Постукати',x:-160,z:-1040,wall:'#f0c8d4',roof:'#a02a78',look:8},
  {k:'pan',n:'Дід Панас',a:'Постукати',x:350,z:-1040,wall:'#cfe0e6',roof:'#3f6a4a',look:15},
  {k:'shop',n:'Базар',a:'Зайти',x:850,z:-1040,w:300,h:80,wall:'#c8102e',roof:'#c8102e',shop:1},
  {k:'pig',n:'Пацієнт',a:'До паці',x:-650,z:400,w:170,h:80,d:120,wall:'#a87b50',roof:'#6b4a34',dx:120,dz:70}];
 for(const p of PL){p.w=p.w||250;p.h=p.h||105;p.d=p.d||180;p.sx=p.x+(p.dx||0);p.sz=p.z+p.d/2+(p.dz||62)}
 const walls=PL.map(p=>[p.x-p.w/2-22,p.x+p.w/2+22,p.z-p.d/2-22,p.z+p.d/2+20]),trees=[],pond=[720,430,230];walls.push([60,300,380,560]);
 const hemi=new T3.HemisphereLight('#fff','#a08890',.65),sun=new T3.DirectionalLight('#fff',.85);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-760,right:760,top:760,bottom:-760,near:100,far:2600});sun.shadow.bias=-.0012;sun.shadow.normalBias=2;scene.add(hemi,sun,sun.target);scene.fog=new T3.Fog('#fff',1500,3600);
 const signs=[];let land=null,sg='',on=false,me=0,p={x:-650,z:20,ry:0,sp:0},yaw=0,pit=-.08,view=0,joy=[0,0],to=null,stuck=0,near=null,t=0,arr=[];
 const men={},man=i=>men[i]||(men[i]=(m=>(scene.add(m.g),m))(person(i)));
 const npc=PL.filter(q=>q.look).flatMap(q=>[q.look,q.look2].filter(Boolean).map((l,j)=>({l,x:q.sx+(j?62:-62),z:q.sz-20,ry:j?-.4:.4})));
 const walkers=[{l:4,x:-900,z:-30,v:44,d:1},{l:20,x:500,z:-790,v:36,d:-1}],off={x:0,z:0,on:0,ry:0};
 const van={x:-1200,d:1,w:0,m:null,st:0};let pig=null,bots=null,bD=-1,flakes=null;
 function build(sz){const b=new B(),g=new B(),w=new B(),q=new B(),win=sz=='win',S=K.S(),gr=win?'#dce6f6':SEA[sz][0],rd=win?'#b9c0d2':'#b89468';trees.length=0;signs.length=0;
  if(land){scene.remove(land);land.traverse(m=>m.geometry&&m.geometry.dispose())}land=new T3.Group();scene.add(land);
  g.box(0,-20,-250,5600,20,5200,gr);for(const z of[0,-800])g.box(0,-19.4,z,2700,20,130,rd);for(const x of[-405,100,600])g.box(x,-19.5,-400,90,20,800,rd);g.box(-405,-19.5,230,90,20,460,rd);
  for(const z of[0,-800])for(let i=0;i<26;i++)g.box(-1250+i*100,.7,z+(i%2?26:-26),44,.5,5,mixc(rd,.9));
  // ставок
  g.cyl(pond[0],-.6,pond[1],pond[2]+16,pond[2]+16,1.6,win?'#e6effa':'#c9b080',null,40);g.cyl(pond[0],.2,pond[1],pond[2],pond[2],1.6,win?'#b8dcf0':'#4a9fc8',null,40);b.box(pond[0],2,pond[1]-pond[2]+20,46,4,130,'#8a5a3c');for(const s of[-1,1])b.cyl(pond[0]+s*18,-4,pond[1]-pond[2]+76,3,3,16,'#6b4a34');
  const tree=(x,z,s)=>{trees.push([x,z]);b.cyl(x,0,z,6*s,8*s,win?26*s:60*s,'#5a3a26',null,8);if(win||(x*7+z)%3==0)for(let j=0;j<4;j++){b.cyl(x,(18+j*30)*s,z,2*s,(50-j*11)*s,48*s,j%2?'#2a6a48':'#235c3e',[0,j,0],9);if(win)g.cyl(x,(40+j*30)*s,z,1.5*s,(33-j*7)*s,26*s,'#f4f8ff',[0,j,0],9)}else{const c=CR[sz],k=Math.abs(x+z)%3;b.sph(x,92*s,z,38*s,c[k],[1,1.05,1],12);b.sph(x-22*s,74*s,z+8*s,24*s,c[(k+1)%3],null,10);b.sph(x+22*s,78*s,z-6*s,25*s,c[k],null,10)}};
  for(let i=0;i<72;i++){const a=i*2.399,r=i<40?1:0,x=r?Math.cos(i*.157)*1500*(1+i%3*.12):-1200+(i*677%2400),z=r?-280+Math.sin(i*.157)*1330*(1+i%3*.1):-1240+(i*431%2000);if(r?false:walls.some(c=>x>c[0]-60&&x<c[1]+60&&z>c[2]-60&&z<c[3]+150)||Math.abs(z)<110||Math.abs(z+800)<110||[-405,100,600].some(q=>Math.abs(x-q)<80)||Math.hypot(x-pond[0],z-pond[1])<pond[2]+60||z>0&&Math.abs(x+650)<330)continue;tree(x|0,z|0,.8+i%5*.12)}
  for(const c of PL){const{x,z,h}=c,w2=c.w/2,d2=c.d/2,rf=c.own?S.look.roof:c.roof;if(c.shop){for(const sx of[-130,130])for(const sz of[-70,70])b.box(x+sx,0,z+sz,9,120,9,'#6b4a34');for(let i=0;i<8;i++)b.box(x-126+i*36,120,z,36,7,190,i%2?'#fff':'#c8102e');b.box(x,0,z+40,250,44,60,'#a87b50');const o=[b.x,b.y,b.z];for(const[k,dx]of[['food',-88],['brine',-28],['hort',14],['flow',60],['nem',96]]){b.o(x+dx,44,z+42);IT[k](b,q,q)}b.o(...o);continue}
   b.box(x,0,z,c.w,h,c.d,c.wall);b.box(x,0,z,c.w+8,14,c.d+8,'#6b5a50');b.poly([[x-w2,h],[x,h+w2*.72],[x+w2,h]],z-d2,c.d,c.wall);const L=Math.hypot(w2+26,(w2+26)*.72),A=Math.atan(.72);for(const s of[-1,1])b.box(x+s*(w2+26)/2,h+w2*.72-(w2+26)*.36-2,z,L,10,c.d+44,win?gr:rf,[0,0,-s*A]);b.box(x+w2*.4,h+w2*.3,z-20,26,64,26,'#8a4a40');
   if(c.k!='pig'){b.box(x,0,z+d2+1,50,84,5,c.own?'#c8102e':mixc(rf,1.15));b.sph(x+16,42,z+d2+5,3,'#d9ac45');b.box(x,0,z+d2+16,74,6,30,'#8b8288');for(const s of[-1,1]){b.box(x+s*(w2-40),36,z+d2+1,46,46,4,'#fff');w.box(x+s*(w2-40),40,z+d2+2,38,38,4,'#ffd27a');b.box(x+s*(w2-40),40,z+d2+5,3,38,2,'#fff');b.box(x+s*(w2-40),31,z+d2+6,54,5,10,'#a87b50')}}
   if(c.own){for(const s of[-1,0,1]){b.box(x+s*96,126,z+d2+1,46,46,4,'#fff');w.box(x+s*96,130,z+d2+2,38,38,4,'#ffd27a')}for(let i=0;i<15;i++)q.sph(x-w2+i*c.w/14,h+4,z+d2+8,5,['#ff4d63','#ffd27a','#6fd0e0'][i%3],null,7)}
   if(!c.own&&c.k!='pig'){for(let i=-4;i<5;i++)if(Math.abs(i)>1)b.box(x+i*36,0,z+d2+92,26,40,5,mixc(rf,1.1));for(const s of[-1,1])b.box(x+s*108,24,z+d2+90,82,5,4,'#8a5a3c')}}
  // загорода паці
  for(let i=0;i<9;i++){const x=-560+i*26;b.box(x,0,520,6,36,6,'#8a5a3c');if(i>4||i<2)b.box(x,0,360,6,36,6,'#8a5a3c')}b.box(-456,22,520,214,5,4,'#a87b50');b.box(-352,22,440,4,5,160,'#a87b50');g.cyl(-450,.4,440,62,62,1,'#7a5a40',null,20);
  // капличка, криниця, лавки, ліхтарі
  b.box(180,0,470,150,150,130,'#f6f1ea');b.box(180,150,470,64,70,64,'#f6f1ea');b.sph(180,238,470,42,'#d9ac45',[1,1.1,1]);b.box(180,276,470,4,44,4,'#d9ac45');b.box(180,300,470,22,4,4,'#d9ac45');b.box(180,0,537,40,76,4,'#7a4630');w.box(180,96,537,24,36,3,'#ffd27a');
  b.cyl(100,0,-900,32,32,40,'#9a948c',null,14);for(const s of[-1,1])b.box(100+s*30,0,-900,6,96,6,'#6b4a34');b.poly([[50,92],[100,128],[150,92]],-930,60,'#8a5a2c');trees.push([100,-900],[90,-905],[112,-895]);
  for(const z of[-86,-714])for(let i=0;i<7;i++){const x=-1100+i*370;b.box(x,0,z,6,150,6,'#4a4048');b.box(x+14,146,z,34,5,8,'#4a4048');w.box(x+26,138,z,14,8,9,'#fff0b8')}
  const gm=g.mesh(),bm=b.mesh();gm.castShadow=false;land.add(gm,bm,w.mesh(gW,false),q.mesh(gC,false));for(const c of PL)if(!c.own){const s=sign(c.n,130,26,'#fff','#1d1219');s.position.set(c.x,c.shop?140:c.h+34,c.z+c.d/2+(c.shop?30:4));if(c.k=='pig')s.scale.setScalar(.8);land.add(s);signs.push(s)}
  if(!van.m){const v=new B();IT.van(v,v,v);van.m=v.mesh();van.m.scale.setScalar(1.12);scene.add(van.m)}
  if(!flakes){const f=new T3.BufferGeometry();f.setAttribute('position',new T3.Float32BufferAttribute(new Float32Array(900),3));flakes=new T3.Points(f,new T3.PointsMaterial({color:'#fff',size:7,transparent:true,opacity:.9,depthWrite:false,fog:false}));flakes.frustumCulled=false;scene.add(flakes)}}
 const botXZ=i=>{const d=K.day(),x=-1200+((i*733+d*311)%2400),z=[60,-60,-745,-860,-560,250,-150,-1150][i%8]+(i*37%30);return[x,z]};
 const blocked=(x,z)=>x<-BX||x>BX||z<ZN||z>ZS||walls.some(c=>x>c[0]&&x<c[1]&&z>c[2]&&z<c[3])||Math.hypot(x-pond[0],z-pond[1])<pond[2]-8&&!(Math.abs(x-pond[0])<24&&z<pond[1]-pond[2]+86)||trees.some(q=>Math.hypot(x-q[0],z-q[1])<20);
 function anim(m,x,z,ry,sp,dt,sd=0){m.g.visible=true;let d=ry-(m.ry||0);d=Math.atan2(Math.sin(d),Math.cos(d));m.ry=(m.ry||0)+d*Math.min(1,dt*11);const ph=t*(7+sp/60)+sd,sw=sp>8?Math.sin(ph)*Math.min(1,.35+sp/300):0;m.g.position.set(x,sp>8?Math.abs(Math.cos(ph))*3:0,z);m.g.rotation.y=m.ry;m.in_.position.set(0,0,0);m.in_.rotation.set(sp>190?.12:0,0,0);m.in_.scale.setScalar(1);m.aL.rotation.set(-sw,0,-.12);m.aR.rotation.set(sw,0,.12);m.lL.rotation.x=sw;m.lR.rotation.x=-sw;m.hd.rotation.set(0,0,0);m.sh.visible=true;m.ham.visible=m.gl.visible=m.ak.visible=false;m.eyes.scale.y=(t+sd)%4<.12?.15:1}
 const S_=()=>K.S(),inHouse=()=>PL.some(c=>Math.hypot(p.x-c.sx,p.z-c.sz)<70);
 function enter(i){on=true;me=i;off.on=0;to=null;joy=[0,0];if(!p.in){const h=PL[0];p={x:h.sx,z:h.sz+30,ry:0,sp:0,in:1}}for(const k in men)men[k].g.visible=false}
 function leave(){on=false;p.in=0;to=null}
 // тап по землі: йти туди; тап по хаті: йти до дверей
 const ray=new T3.Raycaster(),ndc=new T3.Vector2();
 function tap(x,y,w,h){if(view==2){act();return}ndc.set(x/w*2-1,1-y/h*2);ray.setFromCamera(ndc,cam);const o=ray.ray.origin,d=ray.ray.direction;if(d.y>-.02)return;for(const Y of[60,0]){const k=(Y-o.y)/d.y,X=o.x+d.x*k,Z=o.z+d.z*k,c=PL.find(c=>X>c.x-c.w/2-30&&X<c.x+c.w/2+30&&Z>c.z-c.d/2-40&&Z<c.sz+30);if(c){to={x:c.sx,z:c.sz,c};stuck=0;return}if(!Y){to={x:X,z:Z};stuck=0}}}
 const act=()=>{if(near)K.visit(near.k)};
 function tick(dt,busy){t+=dt;const S=S_(),h=S.t%24;if(!busy){let vx=joy[0],vz=joy[1],l=Math.hypot(vx,vz);
   if(l>.12){to=null;l=Math.min(1,l);const a=Math.atan2(vx,vz)+(view?yaw:0);vx=Math.sin(a)*l;vz=Math.cos(a)*l}
   else if(to){const dx=to.x-p.x,dz=to.z-p.z,q=Math.hypot(dx,dz);if(q<14){const c=to.c;to=null;vx=vz=0;if(c){near=c;act()}}else{vx=dx/q;vz=dz/q}}else vx=vz=0;
   const sp=Math.hypot(vx,vz)*250*(1-.35*(S.guys[me].hang||0)/100);p.sp+=(sp-p.sp)*Math.min(1,dt*9);
   if(sp>5){const n=Math.hypot(vx,vz),ux=vx/n,uz=vz/n,st=sp*dt,x0=p.x,z0=p.z;p.ry=Math.atan2(ux,uz);if(!blocked(p.x+ux*st,p.z+uz*st)){p.x+=ux*st;p.z+=uz*st}else if(!blocked(p.x+Math.sign(ux)*st,p.z)&&Math.abs(ux)>.15)p.x+=Math.sign(ux)*st;else if(!blocked(p.x,p.z+Math.sign(uz)*st))p.z+=Math.sign(uz)*st;else if(to){const s=Math.sign(uz)||1;for(const e of[1,-1])if(!blocked(p.x+e*st*2,p.z)){p.x+=e*st;break}}
    if(to){stuck=Math.hypot(p.x-x0,p.z-z0)<st*.3?stuck+dt:Math.max(0,stuck-dt*.3);if(stuck>1.2)to=null}
    if(view==1&&l>.12&&Math.abs(joy[0])>.2)yaw-=joy[0]*dt*1.1}
   // склотара
   const d=K.day();if(bD!=d||!S.glass||S.glass.d!=d){bD=d;if(!S.glass||S.glass.d!=d)S.glass={d,got:[]}}
   for(let i=0;i<16;i++)if(!S.glass.got.includes(i)){const[x,z]=botXZ(i);if(Math.hypot(x-p.x,z-p.z)<34){S.glass.got.push(i);K.glass()}}
   // бусік патрулює дорогу, поки світло
   const day=h>9&&h<19;if(off.on){const dx=p.x-off.x,dz=p.z-off.z,q=Math.hypot(dx,dz);off.ry=Math.atan2(dx,dz);if(off.on==1){off.x+=dx/q*212*dt;off.z+=dz/q*212*dt;off.t+=dt;if(q<34){off.on=0;S.busD=d;K.caught()}else if(q>520||inHouse()&&off.t>1||off.t>14){off.on=2;S.busD=d;K.escaped()}}else{const vx=van.x-off.x,vz=40-off.z,z=Math.hypot(vx,vz);off.ry=Math.atan2(vx,vz);off.x+=vx/z*150*dt;off.z+=vz/z*150*dt;if(z<30)off.on=0}}
   else if(day){if(van.w>0)van.w-=dt;else{van.x+=van.d*135*dt;if(Math.abs(van.x)>1210){van.x=Math.sign(van.x)*1210;van.d*=-1;van.w=4}}
    const cl=Math.hypot(van.x-p.x,p.z)<230;if(!cl)van.seen=0;if(cl&&!van.seen&&d>0&&S.busD!=d&&Math.abs(p.z)<85&&!inHouse()&&(van.seen=1)&&Math.random()<.55){if(S.doc){S.busD=d;K.saluted()}else{off.on=1;off.t=0;off.x=van.x+40*van.d;off.z=44;K.chase()}}}
   for(const w of walkers){w.x+=w.v*w.d*dt;if(Math.abs(w.x)>1150)w.d*=-1}}
  else p.sp=0;
  const c0=near;near=null;let bd=98;for(const c of PL){const q=Math.hypot(p.x-c.sx,p.z-c.sz);if(q<bd){bd=q;near=c}}return near!=c0}
 const c1=new T3.Color(),c2=new T3.Color();
 function render(dt,sz){const S=S_(),h=S.t%24,s=sz+S.look.roof;if(s!=sg){sg=s;build(sz)}V.fit(cam);
  const n=Math.min(1,Math.max(0,h<12?(8-h)/2:(h-16)/2)),dk=Math.max(0,1-Math.abs(h-17)/1.3);c1.set('#9fd0e8').lerp(c2.set('#1a2148'),n).lerp(c2.set('#ffb890'),dk*.8);R.setClearColor(c1,1);scene.fog.color.copy(c1).convertSRGBToLinear();hemi.intensity=.68-.12*n;hemi.color.set('#fff').lerp(c2.set('#7c86d8'),n);sun.intensity=.85-.45*n;sun.color.set('#fff4e0').lerp(c2.set('#93a4ff'),n);sun.position.set(p.x+520,1000,p.z+620);sun.target.position.set(p.x,0,p.z);gW.color.setScalar(.35+.65*n);
  const m=man(me);for(const k in men)if(+k<4&&+k!=me)men[k].g.visible=false;anim(m,p.x,p.z,view==2?yaw+Math.PI:p.ry,p.sp,dt);m.g.visible=view!=2;
  npc.forEach((q,i)=>{const d=Math.hypot(q.x-p.x,q.z-p.z);anim(man(q.l),q.x,q.z,d<260?Math.atan2(p.x-q.x,p.z-q.z):q.ry,0,dt,i*1.3);if(d<200)men[q.l].aR.rotation.set(-2.6+Math.sin(t*9)*.25,0,.4)});
  walkers.forEach((q,i)=>anim(man(q.l),q.x,q.z,q.d>0?1.57:-1.57,q.v*2,dt,i+3));if(off.on)anim(man(16),off.x,off.z,off.ry,220,dt);else if(men[16])men[16].g.visible=false;
  van.m.visible=h>8.5&&h<19.5||off.on>0;van.m.position.set(van.x,Math.sin(t*22)*.6,-10);van.m.rotation.y=van.d>0?Math.PI:0;
  if(S.pig){if(!pig){const b=new B();IT.paca(b);pig=b.mesh();scene.add(pig)}pig.visible=true;pig.scale.setScalar(.55+S.pig.kg*.006);const a=t*.25;pig.position.set(-455+Math.sin(a)*52,Math.abs(Math.sin(t*5))*1.5,438+Math.cos(a*1.7)*40);pig.rotation.y=Math.cos(a)>0?0:Math.PI}else if(pig)pig.visible=false;
  if(!bots){bots=[];for(let i=0;i<16;i++){const b=new B();IT[['hort','nem','abs'][i%3]](b,b,b);const o=b.mesh();o.scale.setScalar(.75);bots.push(o);scene.add(o)}}bots.forEach((o,i)=>{o.visible=!!S.glass&&!S.glass.got.includes(i);const[x,z]=botXZ(i);o.position.set(x,4+Math.sin(t*3+i)*3,z);o.rotation.y=t*1.5+i;o.rotation.z=.25});
  const k=Math.min(1,dt*7);if(view==0){cam.fov=42;const z=cam.aspect<1?1.12:1;cam.position.set(p.x,690*z,p.z+520*z);cam.lookAt(p.x,20,p.z-46)}else{const e=view==2,fx=-Math.sin(yaw),fz=-Math.cos(yaw);cam.fov=e?68:56;if(e){cam.position.set(p.x,82+(p.sp>8?Math.sin(t*11)*2:0),p.z)}else{let D=250;while(D>70&&walls.some(c=>{const x=p.x-fx*D,z=p.z-fz*D;return x>c[0]&&x<c[1]&&z>c[2]&&z<c[3]}))D-=20;cam.position.set(p.x-fx*D,130-pit*190,p.z-fz*D)}const q=e?pit:pit*.5-.12;cam.lookAt(cam.position.x+fx*300,cam.position.y+Math.tan(q)*300,cam.position.z+fz*300)}
  if(view==1&&to){let d=Math.atan2(-(to.x-p.x),-(to.z-p.z))-yaw;yaw+=Math.atan2(Math.sin(d),Math.cos(d))*Math.min(1,dt*1.6)}
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  flakes.visible=sz=='win'||!!S.storm;if(flakes.visible){const a=flakes.geometry.attributes.position;for(let i=0;i<300;i++)a.setXYZ(i,p.x+(i*397%1400)-700+Math.sin(t+i)*14,520-((t*(60+i%5*14)+i*53)%520),p.z+(i*271%1400)-700);a.needsUpdate=true}
  signs.forEach(q=>q.visible=view>0);R.render(scene,cam);arr.length=0;const pv=new T3.Vector3();for(const c of PL){const d=Math.hypot(p.x-c.sx,p.z-c.sz);if(d>900||view&&d<420)continue;pv.set(c.x,c.h+(c.shop?74:c.own?150:84),c.z+c.d/2).project(cam);if(pv.z<1)arr.push([c.n,(pv.x+1)/2,(1-pv.y)/2,near==c,d])}
  if(off.on==1){pv.set(off.x,116,off.z).project(cam);if(pv.z<1)arr.push(['Стояти!',(pv.x+1)/2,(1-pv.y)/2,1,0])}return arr}
 return{enter,leave,tick,render,tap,act,PL,get on(){return on},get near(){return near},get me(){return me},set me(v){me=v},get view(){return view},get pos(){return p},get van(){return van},get chase(){return off.on==1},
  setJoy(x,y){joy=[x,y]},look(dx,dy){if(!view)return;yaw-=dx*.006;pit=Math.max(-.7,Math.min(.6,pit-dy*.004))},nextView(){view=(view+1)%3;yaw=view?p.ry+Math.PI:0;pit=view==2?-.04:-.08;return VN[view]},viewName:()=>VN[view],BX,ZN,ZS}}
