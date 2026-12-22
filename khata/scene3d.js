// 3D-сцена хати. Логіка гри лишається плоскою (x вправо, y вниз, підлога двору y=610),
// тут вона лише перекладається в простір: X=x, Y=610-y, Z=глибина (0 перед хатою, -170 задня стіна).
function createScene3D(canvas,G){
 const T3=THREE, V=(x,y,z)=>new T3.Vector3(x,y,z), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const R=new T3.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 R.outputEncoding=T3.sRGBEncoding;R.shadowMap.enabled=true;R.shadowMap.type=T3.PCFSoftShadowMap;
 const cache={},K=h=>cache[h]||(cache[h]=new T3.Color(h).convertSRGBToLinear());
 const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(28,1,50,7000);
 const lit=new T3.MeshLambertMaterial({vertexColors:true}),two=new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide});
 const glow=()=>new T3.MeshBasicMaterial({vertexColors:true}),gA=glow(),gB=glow(),gC=glow(),gW=glow();

 /* ---- конструктор: складає багато форм в одну сітку ---- */
 const M=new T3.Matrix4(),QQ=new T3.Quaternion(),E=new T3.Euler();
 class B{
  constructor(){this.p=[];this.n=[];this.c=[];this.x=this.y=this.z=0}
  o(x,y,z){this.x=x;this.y=y;this.z=z;return this}
  add(g,x,y,z,c,r,s){if(g.index)g=g.toNonIndexed();E.set(...(r||[0,0,0]));QQ.setFromEuler(E);M.compose(V(this.x+x,this.y+y,this.z+z),QQ,s?V(...s):V(1,1,1));g.applyMatrix4(M);const P=g.attributes.position.array,N=g.attributes.normal.array,k=K(c);for(let i=0;i<P.length;i++){this.p.push(P[i]);this.n.push(N[i])}for(let i=0;i<P.length/3;i++)this.c.push(k.r,k.g,k.b);g.dispose();return this}
  box(x,y,z,w,h,d,c,r){return this.add(new T3.BoxGeometry(w,h,d),x,y+h/2,z,c,r)} // y: низ
  soft(x,y,z,w,h,d,c,r){const q=Math.min(w,h,d)*.28,s=new T3.Shape(),a=w/2-q,b=h/2-q,e=Math.max(.1,q);s.moveTo(-a,-b-e+e);s.absarc(a,-b,.01,-1.57,0);s.absarc(a,b,.01,0,1.57);s.absarc(-a,b,.01,1.57,3.14);s.absarc(-a,-b,.01,3.14,4.71);const g=new T3.ExtrudeGeometry(s,{depth:Math.max(.1,d-2*q),bevelEnabled:true,bevelThickness:q,bevelSize:q,bevelSegments:3,curveSegments:2});g.translate(0,0,-(d-2*q)/2);return this.add(g,x,y+h/2,z,c,r)}
  cyl(x,y,z,r1,r2,h,c,r,n=12){return this.add(new T3.CylinderGeometry(r1,r2,h,n),x,y+h/2,z,c,r)}
  sph(x,y,z,r,c,s,n=14){return this.add(new T3.SphereGeometry(r,n,Math.max(6,n*.7|0)),x,y,z,c,null,s)}
  cap(x,y,z,r,l,c,rt,s){return this.add(new T3.CapsuleGeometry(r,l,4,10),x,y,z,c,rt,s)}
  star(x,y,z,r,c,rt){const s=new T3.Shape();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.45:r;i?s.lineTo(Math.sin(a)*q,Math.cos(a)*q):s.moveTo(0,r)}return this.add(new T3.ShapeGeometry(s),x,y,z,c,rt)}
  poly(pts,z,d,c){const s=new T3.Shape();pts.forEach((p,i)=>i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]));return this.add(new T3.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),0,0,z,c)}
  tor(x,y,z,r,t,c,rt){return this.add(new T3.TorusGeometry(r,t,8,22),x,y,z,c,rt)}
  mesh(m=lit,sh=true){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(this.n,3));g.setAttribute('color',new T3.Float32BufferAttribute(this.c,3));const o=new T3.Mesh(g,m);o.castShadow=o.receiveShadow=sh;return o}
 }
 const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t};
 const dot=tex(32,32,x=>{const g=x.createRadialGradient(16,16,2,16,16,15);g.addColorStop(0,'#fff');g.addColorStop(.5,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,32,32)});
 const sign=(s,w,h,bg,fg)=>new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshLambertMaterial({map:tex(256,256*h/w|0,(x,W,H)=>{x.fillStyle=bg;x.fillRect(0,0,W,H);x.fillStyle=fg;x.font=`700 ${H*.7|0}px Rubik,sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(s,W/2,H*.54)})}));

 /* ---- небо, світло ---- */
 const skyM=new T3.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{a:{value:new T3.Color()},b:{value:new T3.Color()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 v;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(b,a,smoothstep(.3,1.,v.y)),1.);}'});
 const sky=new T3.Mesh(new T3.PlaneGeometry(2,2),skyM);sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
 scene.fog=new T3.Fog('#fff',2600,5600);
 const hemi=new T3.HemisphereLight('#fff','#a08890',.6),sun=new T3.DirectionalLight('#fff',.8);sun.position.set(980,1000,900);sun.target.position.set(640,120,-100);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-760,right:760,top:620,bottom:-480,near:200,far:2600});sun.shadow.bias=-.0012;sun.shadow.normalBias=2;scene.add(hemi,sun,sun.target);
 const lamps=[[455,122,-65],[820,122,-65],[800,275,-65],[455,275,-65],[640,-35,-50]].map(p=>{const l=new T3.PointLight('#ffc98a',1,420,1.6);l.position.set(...p);scene.add(l);return l});
 const starG=new T3.BufferGeometry(),sp=[];for(let i=0;i<340;i++)sp.push((i*397%1000-500)*7,300+(i*271%1000)*1.7,-3600);starG.setAttribute('position',new T3.Float32BufferAttribute(sp,3));
 const stars=new T3.Points(starG,new T3.PointsMaterial({color:'#fff',size:3,sizeAttenuation:false,transparent:true,fog:false,map:dot,depthWrite:false}));scene.add(stars);
 const moon=new B().sph(0,0,0,90,'#f6f1dc',null,24).sph(-24,16,72,22,'#dcd4b8').sph(26,-22,70,26,'#dcd4b8').sph(22,30,72,13,'#dcd4b8').mesh(new T3.MeshBasicMaterial({vertexColors:true,fog:false}),false);scene.add(moon);
 const halo=new T3.Sprite(new T3.SpriteMaterial({map:dot,color:'#cfd4ff',transparent:true,opacity:.25,fog:false,depthWrite:false}));halo.scale.set(520,520,1);moon.add(halo);

 /* ---- село й двір (незмінне) ---- */
 const SEA={win:['#f4f8ff','#e6effa','#f4f8ff'],spr:['#93c861','#8fbf74','#a9d08a'],sum:['#6cb545','#6fae5a','#86bd68'],aut:['#b99a4a','#b5824a','#c79a54']},CR={spr:['#ffc4d8','#a8d070','#ffe0ea'],sum:['#3f8a3c','#57a046','#2f7a44'],aut:['#d9702a','#e0a030','#b8452c']};
 let yardG=null;const sea=()=>G.TH[G.S().theme||'ny'].sea;
 function yard(){const sz=sea(),win=sz=='win',b=new B(),w=new B(),e='#5e4032',sn=SEA[sz][0];if(yardG){scene.remove(yardG);yardG.traverse(m=>m.geometry&&m.geometry.dispose())}yardG=new T3.Group();scene.add(yardG);
  b.box(-703,-620,-85,1994,612,170,e);b.box(1983,-620,-85,1994,612,170,e);b.box(640,-620,-85,704,463,170,e);
  for(let i=0;i<46;i++){const x=-300+i*41;const y=-45-(i*67%230);if(x>280&&x<1000&&y>-175)continue;b.sph(x,y,0,8+i%4*4,i%3?'#7b5a48':'#493026',[1.3,.8,.35],8)}
  const g=new B();g.box(-703,-9,-83,1994,12,178,sn);g.box(1983,-9,-83,1994,12,178,sn);g.box(640,-9,-1900,6000,12,3456,sn);
  for(let i=0;i<34;i++){const x=-420+i*62;if(x>270&&x<1010)continue;g.sph(x,1,6,26,sn,[1.5,.42,.5],10)}
  for(let i=0;i<11;i++)g.sph(-1500+i*430,-150-(i%3)*30,-1700-(i*37%5)*130,520,SEA[sz][1+i%2],[1.25,.75,.5],24);
  const fir=(x,z,s,k)=>{const y=k?0:2;if(!win&&(Math.abs(x)*7+Math.abs(z))%5>1){const c=CR[sz],q=Math.abs(x+z)%3;b.cyl(x,y,z,4*s,7*s,62*s,'#6b4a34',null,8);b.sph(x,y+92*s,z,36*s,c[q],[1,1.05,1],12);b.sph(x-22*s,y+74*s,z+8*s,24*s,c[(q+1)%3],null,10);b.sph(x+22*s,y+78*s,z-6*s,25*s,c[q],null,10);return}b.cyl(x,y,z,6*s,8*s,26*s,'#5a3a26');for(let j=0;j<4;j++){b.cyl(x,y+(18+j*30)*s,z,2*s,(50-j*11)*s,48*s,j%2?'#2a6a48':'#235c3e',[0,j,0],9);if(win)g.cyl(x,y+(40+j*30)*s,z,1.5*s,(27-j*6)*s,26*s,sn,[0,j,0],9)}};
  fir(80,-120,1.35);fir(-60,-60,1.1);fir(1390,-70,1.3);fir(-230,-110,1.5);fir(1530,-120,1.2);
  for(let i=0;i<44;i++){const x=-900+i*73+(i*31%40),z=-420-(i*97%700);if(i%4)fir(x,z,.9+(i*13%7)*.12)}
  [[60,-460],[260,-640],[1090,-430],[1270,-600],[-330,-560],[1620,-520],[560,-820],[840,-900]].forEach(([x,z],i)=>{const c=['#e8d4c4','#cfe0e6','#e6d9a8','#f1ece6'][i%4];b.box(x,0,z,110,72,90,c);b.poly([[x-68,70],[x,128],[x+68,70]],z-52,104,'#7c3a3a');if(win){g.box(x-33,98,z,82,8,112,sn,[0,0,.705]);g.box(x+33,98,z,82,8,112,sn,[0,0,-.705])}b.box(x+30,95,z-10,14,46,14,'#8a4a40');for(const q of[-28,26]){b.box(x+q,22,z+45,28,30,3,'#fff');w.box(x+q,25,z+47,22,24,2,'#ffd27a')}});
  b.box(1480,0,-760,130,150,120,'#f1ece6');b.box(1480,150,-760,60,70,60,'#f1ece6');b.sph(1480,232,-760,40,'#d9ac45',[1,1.1,1]);b.cyl(1480,270,-760,2,3,46,'#d9ac45');b.box(1480,298,-760,24,4,4,'#d9ac45');w.box(1480,50,-698,26,54,2,'#ffd27a');
  // хвіртка, паркан
  for(const x of[1132,1220]){b.box(x,0,-60,11,98,11,'#6b4a34')}b.poly([[1112,94],[1176,124],[1240,94]],-78,36,'#7c3a3a');if(win){g.box(1143,107,-60,76,7,46,sn,[0,0,.44]);g.box(1209,107,-60,76,7,46,sn,[0,0,-.44])}
  for(let i=0;i<18;i++){const x=1238+i*20;b.box(x,0,-60,12,46,5,'#8a5a3c');if(win)g.soft(x,45,-60,14,7,9,sn)}if(!win){const fc={spr:['#ffd21c','#ff7ab0','#fff'],sum:['#ff4d63','#fff','#6f8aff'],aut:['#d9702a','#e0a030','#b8452c']}[sz];for(let i=0;i<70;i++){const x=-420+i*28,z=-10-(i*53%150);if(x>270&&x<1010)continue;if(sz=='aut')b.box(x,3.4,z,9,.8,7,fc[i%3],[0,i,0]);else{b.cyl(x,2,z,.6,.6,9,'#3c7a45',null,5);b.sph(x,12,z,3.2,fc[i%3],[1,.7,1],7)}}}if(sz=='aut')for(const[x,z,k]of[[1260,-20,1],[1300,-34,.7],[230,-30,.9],[40,-24,1.2]]){for(let i=0;i<6;i++)b.sph(x+Math.sin(i*1.047)*7*k,11*k,z+Math.cos(i*1.047)*7*k,9*k,'#f07a1c',[1,1.1,1],9);b.cyl(x,20*k,z,1.6,2.4,7*k,'#3c7a45')}b.box(1408,24,-64,360,6,4,'#8a5a3c');
  const s=sign('СЕЛО',72,22,'#c8102e','#fff');s.position.set(1176,80,-52);yardG.add(s);
  const m=g.mesh();m.castShadow=false;yardG.add(b.mesh(),m,w.mesh(gW,false))}
 /* ---- речі: одна модель і для хати, і для картинки на базарі ---- */
 const gold='#d9ac45';
 const bot=(b,x,h,r,gl,lb,cp,z=0)=>{b.cyl(x,0,z,r,r,h*.62,gl,null,16);b.cyl(x,h*.62,z,r*.38,r,h*.13,gl,null,16);b.cyl(x,h*.75,z,r*.36,r*.38,h*.17,gl);b.cyl(x,h*.92,z,r*.46,r*.46,h*.09,cp);b.cyl(x,h*.16,z,r*1.03,r*1.03,h*.3,lb,null,16);b.star(x,h*.31,z+r*1.06,r*.5,cp)};
 const apple=(b,x,y,z,r,c)=>{b.sph(x,y,z,r,c);b.cyl(x,y+r*.8,z,.5,.5,3,'#5a3a26')};
 const IT={
  gnome(b){b.sph(0,9,0,9,'#1f7a80');b.sph(0,20,0,7,'#f0bd98');b.sph(0,16,5,6,'#fff',[1,1.2,.6]);b.cyl(0,23,0,.5,8,20,'#c8102e')},
  aqua(b,q,a){b.box(0,0,0,36,30,22,'#2a3148');a.box(0,30,0,34,26,20,'#3fb0d8');for(let i=0;i<3;i++)q.sph(-9+i*9,38+i*5,10.5,3.4,['#ff7a2a','#ffd27a','#ff4d63'][i],[1.5,1,.4]);b.box(0,56,0,36,3,22,'#1d2436');q.box(0,28.5,11.2,36,1.6,1,'#6ff0ff')},
  vac(b,q){b.cyl(0,2,0,15,16,6,'#2a3148',null,24);b.cyl(0,8,0,10,10,2,'#4a5678',null,20);q.cyl(0,10,0,3,3,.6,'#6ff0ff');q.box(0,4,15.4,12,1.4,1,'#6ff0ff')},
  led(b,q){for(const[y,c]of[[0,'#6ff0ff'],[10,'#8f7aff']])q.box(0,y,0,120,2.4,2,c);for(const x of[-60,60])q.box(x,0,0,2.4,12,2,'#6ff0ff')},
  print(b,q){b.box(0,0,0,40,6,34,'#2a3148');for(const x of[-17,17])b.box(x,6,-10,4,40,4,'#4a5678');b.box(0,42,-10,40,5,6,'#2a3148');b.box(3,30,-8,9,9,9,'#ff7a2a');b.box(0,6,0,28,2,24,'#8fa4c8');q.sph(3,13,0,5,'#6ff0ff');q.cyl(1,16,0,.3,1.6,5,'#6ff0ff');q.cyl(5,16,0,.3,1.6,5,'#6ff0ff');b.tor(26,24,-10,9,3,'#ff4d63',[0,1.57,0])},
  band(b){b.sph(0,18,0,17,'#b5703c',[.9,1.2,.35]);b.box(6,32,2,7,42,4,'#7d4a30',[0,0,-.2]);b.cyl(0,15,5,5,5,1,'#3a2418',[1.57,0,0]);for(let i=0;i<5;i++)b.box(-4+i*2.4,8,7,.6,42,.6,'#f4e0b0',[0,0,-.1])},
  mamai(b){b.box(0,0,0,44,44,3,'#8a5f45');b.box(0,4,1,36,36,3,'#e8c98a');b.sph(0,14,3,9,'#c8102e',[1.2,.8,.2]);b.sph(0,26,3,6,'#e9b08a',[1,1,.2]);b.box(0,31,4,2,7,1,'#241a20');b.sph(8,14,4,5,'#b5703c',[.8,1.2,.2])},
  chan(b,q){b.cyl(0,14,0,44,34,34,'#3a3340',null,22);b.cyl(0,42,0,40,40,2,'#6fc8e0',null,22);b.tor(0,48,0,43,4,'#a87b50',[1.57,0,0]);for(let i=0;i<5;i++)b.cyl(-24+i*12,0,(i%2)*14-6,5,5,30,'#5a3a2a',[1.57,0,.3]);q.sph(0,8,10,12,'#ff7a2a',[1.6,.6,.6])},
  rush(b){b.box(0,0,0,70,4,12,'#a87b50');for(const[x,c]of[[-24,'#a8553a'],[0,'#c8783c'],[24,'#7d4a30']]){b.sph(x,12,0,8.5,c);b.cyl(x,18,0,6,4,7,c)}for(const x of[-30,30]){b.box(x,-34,1,14,38,1.6,'#fff');for(const y of[-30,-25])b.box(x,y,2.2,14,2,.6,'#c8102e');b.star(x,-14,2.4,5,'#c8102e')}},
  disco(b,q,a){b.cyl(0,14,0,.6,.6,24,'#999');for(let i=0;i<40;i++){const y=1-i/19.5,rr=Math.sqrt(Math.max(0,1-y*y)),t=i*2.4;(i%3?b:i%2?a:q).box(Math.cos(t)*rr*12,y*12-2.5,Math.sin(t)*rr*12,5,5,5,['#dfe8f0','#ff7ad0','#8fe0ff'][i%3])}},
  flam(b){b.cyl(0,0,0,1.4,1.4,34,'#c86a88');b.sph(0,42,0,13,'#ff7ab0',[1.3,.95,.8]);b.sph(-13,45,0,8,'#ff9cc4',[1.3,.8,.6]);b.tor(13,58,0,10,2.8,'#ff7ab0');b.sph(12,70,0,5.5,'#ff7ab0');b.cyl(20,65,0,.8,3,10,'#2a2230',[0,0,2.2]);b.sph(14,71.5,4.6,1.2,'#1d1219')},
  fur(b){b.box(0,0,0,110,1.2,42,'#fff');for(let i=0;i<9;i++)b.box(-48+i*12,1.2,(i%2)*6-3,4.5,.5,32,'#2a2230',[0,(i%3-1)*.3,0])},
  mirr(b){b.sph(0,30,0,24,gold,[1,1.3,.12],22);b.sph(0,30,2.4,19,'#dff2f6',[1,1.34,.08],22);for(let i=0;i<10;i++)b.sph(Math.sin(i*.628)*24,30+Math.cos(i*.628)*31,1,4,'#ffd27a',null,8);b.box(-5,30,4.2,3,22,.4,'#fff',[0,0,-.5])},
  flag(b,q){b.cyl(0,0,0,2,2,130,'#ddd');q.box(30,112,0,58,17,2,'#2f7fe0');q.box(30,95,0,58,17,2,'#ffd500')},
  sand(b){for(let j=0;j<3;j++)for(let i=0;i<4-j;i++)b.soft(-33+i*22+j*11,j*11,j%2*3,24,13,20,(i+j)%2?'#c2a878':'#b0966a')},
  net(b){b.box(-46,0,0,3,76,3,'#5a3a2a');b.box(46,0,0,3,76,3,'#5a3a2a');for(let i=0;i<34;i++)b.soft(-40+(i*23%84),10+(i*37%60),(i%3)-1,15,10,2,['#5f7044','#7d8a52','#4a5a38','#8a7a50'][i%4],[0,0,i])},
  bur(b,q){b.cyl(0,8,0,17,17,34,'#3a3a42',null,18);b.cyl(0,42,0,5,5,48,'#4a4a54');b.box(0,14,16,16,16,3,'#24242a');q.box(0,17,18,10,8,1,'#ff7a2a');for(const s of[-1,1])b.cyl(s*10,0,6,2,2,9,'#24242a')},
  // картинки базару
  food(b){b.box(0,0,0,36,30,22,'#c9985f');b.box(0,30,0,38,2,24,'#b5804c');b.cap(-8,40,0,5,22,'#e0a050',[0,0,.3]);b.cap(3,42,2,5,22,'#d08a3c',[0,0,-.1]);apple(b,12,36,5,7,'#d8402e');b.sph(-14,35,7,6,'#8fae4a');b.cyl(12,34,-6,4,4,18,'#fff')},
  pig(b,x){b.cap(0,26,0,17,26,'#f0a0a8',[0,0,1.57]);b.sph(28,30,0,13,'#f0a0a8');b.cyl(40,30,0,6,6,5,'#e08090',[0,0,1.57]);for(const s of[-1,1]){b.sph(33,38,s*8,4,'#e08090',[.6,1.2,1]);b.sph(38,34,s*6,1.6,'#1d1219');for(const x of[-16,14])b.cyl(x,0,s*9,4.5,4,16,'#e890a0')}if(x!==1)b.box(-16,10,0,3,34,36,'#fff');b.tor(-32,32,0,4,1.4,'#e08090')},
  paca(b){IT.pig(b,1)},
  brine(b){for(const[x,c]of[[-17,'#9ab84a'],[17,'#a8c458'],[0,'#8fae4a']]){const z=x?-6:8;b.cyl(x,0,z,11,11,30,c,null,16);b.cyl(x,30,z,10,10,5,'#fff',null,16);for(let i=0;i<3;i++)b.cap(x-5+i*5,14,z+8,2.6,10,'#4f7a30')}},
  shau(b){b.cap(0,26,0,11,30,'#ecc890',[0,0,.35]);b.cyl(6,2,0,13,9,28,'#fff',[0,0,.35]);for(let i=0;i<6;i++)b.sph(-14+i*3,48-i%2*3,(i%3)*4-4,4.5,['#8fae4a','#d8402e','#a8653c'][i%3])},
  energ(b){b.cyl(0,2,0,10,10,36,'#1d2436',null,18);b.cyl(0,38,0,8,10,3,'#c9ced6',null,18);b.cyl(0,0,0,9,9,2,'#c9ced6');b.poly([[3,34],[-6,20],[0,20],[-3,8],[7,23],[1,23]],10,1.5,'#d8f73c')},
  flow(b){for(let i=0;i<9;i++){const a=i*.7,r=i?11:0,x=Math.sin(a)*r,z=Math.cos(a)*r;b.cyl(x*.6,12,z*.6,.8,.8,24,'#3c7a45',[z*.012,0,-x*.012]);b.sph(x,40+(i%3)*3,z,6,['#ff4d63','#fff','#ffb0c8'][i%3]);b.sph(x,43+(i%3)*3,z+3,2.4,'#ffd27a')}b.cyl(0,2,0,13,4,24,'#f4e8ff')},
  burj(b){b.cyl(0,0,0,9,9,30,'#3f9a68',null,18);b.cyl(0,30,0,3.6,9,9,'#3f9a68',null,18);b.cyl(0,39,0,3.4,3.6,8,'#3f9a68');b.cyl(0,46,0,4.4,4.4,4,'#c8102e');b.cyl(0,8,0,9.3,9.3,15,'#fff',null,18);b.poly([[-7,10],[-2,19],[1,14],[4,18],[7,10]],9.2,1,'#2f5fc0')},
  drill(b){b.soft(0,22,0,38,14,12,'#f0b429');b.box(-10,2,0,10,22,9,'#2a2a30',[0,0,.15]);b.soft(-12,-6,0,20,10,13,'#f0b429');b.cyl(24,24,0,6,3,10,'#2a2a30',[0,0,-1.57]);b.cyl(36,27,0,1.2,1.2,18,'#c9ced6',[0,0,-1.57])},
  doc(b){b.soft(0,0,-3,46,58,5,'#3f7a50');b.box(3,3,0,40,52,3,'#fff');for(let i=0;i<5;i++)b.box(2,38-i*7,2,28,2,.6,'#9aa0a8');b.tor(12,12,2.4,6,1.2,'#2f5fc0');b.star(-16,48,2,6,gold)},
  morg(b){b.cyl(-14,0,0,2.4,2.4,52,'#7d4a30',[0,0,-.6]);b.sph(20,46,0,12,'#5a6068');for(let i=0;i<10;i++){const a=i*.628;b.cyl(20+Math.cos(a)*14,42+Math.sin(a)*14,0,.2,2.6,9,'#cfd8de',[0,0,a-1.57],5)}b.cyl(20,42,13,2.6,.2,9,'#cfd8de',[1.57,0,0],5)},
  galya(b){b.cyl(0,0,0,14,14,30,'#d8e0d4',null,18);b.cyl(0,30,0,12,14,4,'#d8e0d4',null,18);b.sph(0,35,0,13,'#c8102e',[1.05,.35,1.05]);b.cyl(0,31,0,13.4,13.4,2.4,'#fff',null,18);b.box(0,9,13.4,16,12,1,'#f4e0b0')},
  hort(b){bot(b,0,52,10,'#20242c','#c8102e',gold)},nem(b){bot(b,0,54,10,'#dff0f4','#2f5fc0','#fff')},fin(b){bot(b,0,56,9,'#cfeaf8','#fff','#7fb8e0')},
  abs(b){b.cyl(0,0,0,12,12,34,'#e8f6fa',null,20);b.sph(0,34,0,12,'#e8f6fa',[1,.5,1],18);b.cyl(0,36,0,4,4,12,'#e8f6fa');b.cyl(0,47,0,5,5,6,'#2f5fc0');for(let i=0;i<3;i++)b.box(0,24-i*7,12,14,3,.8,'#2f5fc0')},
  roz(b,q){for(let i=0;i<6;i++){const a=i*1.047;b.cyl(Math.sin(a)*7,0,Math.cos(a)*7,5,5,34+(i%2)*3,i%2?'#d8c4f4':'#bfe4ff',null,8)}b.cyl(0,34,0,5,8,12,'#d8c4f4');b.sph(0,52,0,8,gold);b.star(0,54,8.4,6,'#c8102e');q.sph(0,18,12,3,'#ffd27a')},
  pk_tech(b){pail(b,'#3f7fe0')},pk_hut(b){pail(b,'#b8862e')},pk_glam(b){pail(b,'#e0509a')},pk_bunk(b){pail(b,'#6f7a4a')},
  van(b){b.soft(0,12,0,150,66,64,'#6f7a5a');b.soft(-72,12,0,30,36,60,'#6f7a5a');b.box(-84,40,0,2,2,56,'#fff');for(const x of[-46,-6,34])b.box(x,44,32.4,32,24,1.5,'#bfe0ee');b.box(-68,48,0,14,22,52,'#bfe0ee',[0,0,-.35]);b.box(12,22,32.6,40,8,1,'#fff');for(const x of[-50,46])for(const z of[-28,28])b.cyl(x,4,z,14,14,10,'#1d1219',[1.57,0,0],18);for(const s of[-1,1])b.sph(-86,30,s*22,5,'#ffe08a',[.5,1,1])},
  heart(b,q){for(const[x,y,r]of[[0,0,9],[24,16,6],[-22,20,6]]){for(const s of[-1,1])q.sph(x+s*r*.5,y+r*.4,0,r*.68,'#ff4d63');q.cyl(x,y-r*1.15,0,r*1.05,.3,r*1.5,'#ff4d63',null,14)}}};
 const pail=(b,c)=>{b.cyl(0,0,0,17,15,30,'#dfe6ea',null,20);b.cyl(0,30,0,15.6,15.6,1,c,null,20);b.tor(0,34,0,17,1,'#8b97a0');b.cyl(-6,8,16,3,3,18,c);b.box(24,2,6,18,6,12,c,[0,.4,0]);b.cyl(34,4,10,2,2,20,'#a87b50',[0,0,-1.2])};

 /* ---- хата: перебудовується, коли щось змінилось ---- */
 let fpZ=10,room=null,house=null,sig='',ySig='';
 const PUT={gnome:[1010,0,-22],aqua:[858,0,-150],vac:[770,1,-30],led:[826,136,-166],print:[580,200,-146],band:[585,58,-160],mamai:[716,92,-166],chan:[175,0,-75],rush:[430,-1,-1],disco:[760,111,-60],flam:[1040,0,-26],fur:[775,157,-50],mirr:[850,190,-168],flag:[470,400,-100],sand:[1010,0,-52],net:[905,40,-166],bur:[690,0,-112]};PUT.rush=[520,132,-150];
 function build(){
  const S=G.S(),D=G.done,on=G.power(),Lk=S.look,dc=S.deco||{},b=new B(),a=new B(),q=new B(),w='#7a4630',wd='#a87b50',dk='#5a3a2a',W='#fff',red='#c8102e',sz=sea(),win=sz=='win',th=S.theme||'ny';
  const sn='#f6f9ff',b0=b.o.bind(b);b.o=(x,y,z)=>{a.o(x,y,z);q.o(x,y,z);return b0(x,y,z)};
  // перекриття (позаду сходів отвір)
  for(const[y,h]of[[-12,12],[149,6],[304,6]]){b.box(640,y,-45,692,h,90,y<0?'#5a4640':'#8a5a3c');b.box(452,y,-132,316,h,86,y<0?'#5a4640':'#8a5a3c');b.box(828,y,-132,316,h,86,y<0?'#5a4640':'#8a5a3c')}
  b.box(640,-157,-85,704,12,170,'#4a4048');
  // задні стіни
  const back=(x1,x2,y,h,c)=>b.box((x1+x2)/2,y,-174,x2-x1,h,8,c);
  back(306,605,0,149,Lk.kit);back(605,675,-145,455,'#6b4735');back(675,974,0,149,D('walls')?Lk.wall:'#b8a79c');back(306,455,155,149,D('tiles')?'#bfe6e4':'#b3aa9c');back(455,605,155,149,'#4d6f86');back(675,974,155,149,'#c9a5b8');back(306,605,-145,133,'#7a6d72');back(675,974,-145,133,'#7a6d72');
  for(let i=0;i<10;i++)b.box(320+i*30,0,-169,3,149,2,mixc(Lk.kit,.9));
  if(D('walls'))for(let i=0;i<9;i++)for(let j=0;j<4;j++)b.star(692+i*33,22+j*34,-169,8,mixc(Lk.wall,1.45));else{b.box(712,96,-168,34,46,2,'#d6cabf',[0,0,.1]);b.box(945,104,-168,28,40,2,'#94837a',[0,0,-.12])}
  if(D('tiles'))for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)b.box(315+i*18,157+j*18,-169.5,16.5,16.5,2,'#8fd0cf');
  for(let i=0;i<10;i++)b.box(684+i*31,155,-169,3,149,2,'#bb93a8');
  for(let y=0;y<5;y++)for(let i=0;i<9;i++)for(const x of[322,691])b.box(x+i*33+(y%2)*8-4,-143+y*26,-169,30,23,3,(i+y)%3?'#857880':'#74676d');
  // бокові стіни з дверима
  for(const x of[300,980]){b.box(x,-157,-85,12,157,172,'#4a4048');b.box(x,155,-85,12,155,172,w);b.box(x,0,-129,12,155,84,w);b.box(x,98,-44,12,57,88,w);b.box(x,0,-5,12,155,9,w);b.box(x+(x<600?-10:10),0,-86,20,96,4,red)}
  b.box(455,155,-118,6,149,104,w);for(const x of[605,675]){b.box(x,-145,-132,5,133,84,dk);b.box(x,0,-132,5,149,84,dk);b.box(x,155,-132,5,149,84,dk)}
  // драбина
  for(const x of[620,660])b.box(x,-145,-150,5,462,5,'#c08a5e');for(let y=-138;y<312;y+=17)b.box(640,y,-150,40,4,5,'#d9a878');
  // горище й дах
  b.poly([[300,310],[640,474],[980,310]],-176,6,'#7d5a40');for(let i=0;i<9;i++){const x=400+i*60;b.box(x,310,-168,5,Math.max(6,150-Math.abs(x-640)*.49),4,'#64452e')}
  const ang=.453,nx=7,nz=4,cl=60.5,cz=47;
  for(const sd of[-1,1])for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const u=(i+.5)*cl,x=640+sd*u*Math.cos(ang),y=483-u*Math.sin(ang),z=-190+(j+.5)*cz,hole=sd>0&&(S.burnt?i>0&&i<5&&j>0:i>=2&&i<4&&j>=2)&&!D('roof'),pat=sd>0&&i>=2&&i<4&&j>=2&&D('roof');
   if(hole)continue;const edge=S.burnt&&!D('roof')&&sd>0&&i<6;
   b.box(x,y-5,z,cl+.5,9,cz+.5,edge?'#2a1c1c':pat?wd:Lk.roof,[0,0,-sd*ang]);if(win&&!pat&&!edge)b.soft(x+sd*4,y+3,z,cl+6,13,cz+5,sn,[0,0,-sd*ang]);if(pat)b.box(x,y+5,z,cl-8,3,8,'#c9985f',[0,.4,-sd*ang])}
  b.soft(640,482,-96,win?34:26,win?16:10,196,win?sn:mixc(Lk.roof,1.3));
  b.box(821,372,-120,40,116,40,'#8a3a34');b.soft(821,484,-120,52,win?15:8,52,win?sn:'#6b2f2a');
  // лампочки
  for(const[x,y]of[[455,149],[820,149],[800,304],[380,304],[530,304],[460,-12],[820,-12]]){b.cyl(x,y-20,-65,.8,.8,20,'#241a20');(on?q:b).sph(x,y-24,-65,6,on?'#fff0b8':'#8b8288');b.cyl(x,y-21,-65,3,13,8,red)}
  if(!on)for(const[x,y,z]of[[535,38,-55],[860,30,-60],[540,196,-120],[760,155,-60]]){b.cyl(x,y,z,3,3,14,W);q.sph(x,y+18,z,3,'#ffb347',[1,1.8,1])}
  /* кухня */
  b.o(335,0,-140);b.soft(0,0,0,44,102,44,'#eef2f4');b.box(0,64,22,42,1.5,2,'#9aa6ae');b.box(14,72,24,3,18,4,'#8b97a0');b.box(14,34,24,3,24,4,'#8b97a0');b.box(-6,80,23,11,9,1,red);b.sph(-3,50,23,4,'#f0b429',[1,1,.3]);
  b.o(402,0,-130);{const d=D('stove'),c=d?'#f8f4f0':'#a39a94';b.soft(0,0,0,76,74,70,c);b.box(0,74,0,84,8,78,d?red:'#6d635e');b.box(-2,82,-14,42,72,42,c);b.box(0,16,34,40,32,4,'#2b1d1f');b.cyl(0,47,34,20,20,4,'#2b1d1f',[1.57,0,0],20);if(d){q.sph(0,26,34,11,'#ff7a2a',[1.1,.8,.4]);q.sph(0,25,37,6,'#ffd27a',[1,1,.4]);b.star(-2,122,8,14,red);b.cyl(24,82,14,13,12,15,'#5a6068');b.box(24,97,14,28,2,28,'#444')}else{b.box(-14,50,35.5,2,24,1,'#5a504c',[0,0,.6]);b.box(4,110,7.5,2,34,1,'#5a504c',[0,0,-.4])}}
  b.o(520,0,0);{b.box(0,78,-167,66,54,4,W);b.box(0,82,-165,58,46,3,'#8cc8e2');b.box(0,82,-163,3,46,2,W);b.box(0,103,-163,58,3,2,W);b.box(0,74,-160,76,5,14,wd);for(let i=0;i<7;i++)b.soft(-36+i*12,120,-160,12,18,6,red);
   const d=D('table');b.box(0,38,-62,132,6,46,d?'#a8653c':'#8a6a58',d?null:[0,0,-.03]);for(const x of[-56,56])for(const z of[-80,-44])b.box(x,0,z,7,38,7,d?'#7d4a30':'#6b5a50');
   if(d){b.box(0,44,-62,40,1.5,50,W);for(let i=0;i<5;i++)b.star(-32+i*16,36,-38.4,5,red);b.box(0,30,-39,84,14,1,W);for(let i=0;i<5;i++)b.star(-32+i*16,37,-38,5,red)}
   b.box(0,20,-104,128,6,20,'#8a5f45');for(const x of[-56,56])b.box(x,0,-104,6,20,14,dk);b.cyl(0,44,-58,14,10,2.5,W);if(S.food>0&&!S.poop)b.sph(0,47,-58,10,'#c8402e',[1,.45,1]);
   if(S.poop){b.sph(0,49,-58,8,'#6b4226',[1.2,.6,1.2]);b.sph(0,54,-58,6,'#6b4226',[1.1,.6,1.1]);b.sph(1,59,-58,3.6,'#7a4d2c')}
   if(G.night()){for(const[x,z,c]of[[-30,-66,red],[22,-70,'#2f7fe0'],[44,-54,'#ddd']]){b.cyl(x,44,z,5,5,20,'#e4f6fb');b.cyl(x,64,z,2,4,9,'#e4f6fb');b.cyl(x,49,z,5.3,5.3,9,c);b.cyl(x,73,z,2.4,2.4,3,c)}b.cyl(-48,44,-52,11,8,2,W);b.sph(-48,48,-52,7,'#8fae4a',[1,.5,1])}}
  /* вітальня */
  b.o(706,0,-140);b.box(0,0,0,58,30,34,'#6b4430');if(D('tv')){b.box(0,34,0,66,44,6,'#1d1219');b.box(0,30,0,14,5,10,'#1d1219');(on?a:b).box(0,37,3.6,60,38,1,on?'#5aa8e0':'#2d2830');if(on){q.box(-8,37,4.6,18,14,1,red);q.sph(-8,58,4.6,7,'#f0bd98',[1,1,.2])}}else{b.soft(0,30,0,50,44,34,'#7d6a4c');b.box(-4,38,17,32,28,2,'#403a3c');b.cyl(-6,70,0,1,1,26,'#5a504c',[0,0,.5]);b.cyl(6,70,0,1,1,26,'#5a504c',[0,0,-.5])}
  b.o(760,0,-145);b.box(0,0,0,32,26,26,'#7d4a30');if(D('didukh')&&th=='ha'){b.cyl(0,26,0,1.6,1.6,56,wd);b.box(0,56,0,44,3,3,wd);b.soft(0,38,0,22,26,12,'#3f6f9a');b.sph(0,74,0,10,'#e8c98a');b.cyl(0,80,0,14,14,2,'#7d5a30');b.cyl(0,82,0,2,9,12,'#7d5a30');for(const x of[-4,4])b.sph(x,75,9.4,1.6,'#1d1219')}else if(D('didukh')&&th=='ea'){for(let i=0;i<9;i++){const t=(i-4)*.17;b.cyl(-Math.sin(t)*-26,26,0,.8,1,58,'#8a6a3c',[0,0,-t],5);for(let k=0;k<4;k++)b.sph(Math.sin(t)*(18+k*12)+Math.sin(t)*20,42+k*11,2,2.8,'#f0ecd8',[.8,1.3,.8],7)}b.cyl(0,26,0,9,7,22,'#2f7fe0')}else if(D('didukh')){for(let i=0;i<22;i++){const t=i*.7;b.cyl(Math.sin(t)*7,30,Math.cos(t)*6,1.2,1,54,i%2?'#e0b04a':'#c9963a',[Math.cos(t)*.3,0,-Math.sin(t)*.36],5)}b.cyl(0,48,0,9,9,7,red)}
  b.o(815,0,-110);if(D('tree')&&th!='ny'){const lf={ea:['#ffd0e0','#fff','#ffc0d4'],ku:['#57a046','#3f8a3c','#7cc05a'],ha:null}[th],tk=th=='ha'?'#3a2c30':'#8a6a4a';b.cyl(0,0,0,15,12,13,red);b.cyl(0,10,0,3,5,64,tk);const tip=[];for(let i=0;i<9;i++){const t=i*2.4,y=44+i*8,L=34-i*2,x=Math.sin(t)*L,z=Math.cos(t)*L*.7;b.cyl(x/2,y-6,z/2,1,2.2,Math.hypot(L,14),tk,[z*.034,0,-x*.034],6);tip.push([x,y+10,z]);if(lf){b.sph(x*.8,y+12,z*.8,11,lf[i%3],null,9);b.sph(x*.3,y+22,z*.3,12,lf[(i+1)%3],null,9)}}if(lf)b.sph(0,124,0,13,lf[0]);
   if(D('toys'))tip.forEach(([x,y,z],i)=>{const c=['#ff4d63','#ffd27a','#6fd0e0','#fff'][i%4];if(th=='ea'){b.sph(x,y-10,z+9,5.4,c,[1,1.35,1]);b.tor(x,y-10,z+9,5.2,.9,i%2?'#1d3a4a':red,[1.57,0,0])}else if(th=='ku'){b.sph(x,y+2,z+9,5,c,[1,1,.6]);b.sph(x,y+2,z+12,2,'#ffb01c');if(i%3==0)b.box(x,y-22,z+10,2,20,1,c)}else{(on?q:b).sph(x,y-12,z+4,7,'#ff9a2a',[1,.9,1]);b.cyl(x,y-6,z+4,1,1.6,4,'#3c7a45');b.box(x,y-15,z+10.6,5,2,1,'#3a1a10')}})}else if(D('tree')){b.cyl(0,0,0,16,13,12,red);b.cyl(0,8,0,4,5,14,dk);for(let j=0;j<4;j++)b.cyl(0,16+j*25,0,2,40-j*8.5,40,j%2?'#2a7a4c':'#226640',[0,j*.6,0],14);
   if(D('toys')){const cs=['#ff4d63','#ffffff','#ffd27a','#6fd0e0'];for(let i=0;i<34;i++){const h=20+i*2.9,rr=(1-(h-14)/122)*39,t=i*2.4;(on?(i%2?a:q):b).sph(Math.sin(t)*rr,h,Math.cos(t)*rr,3.4,cs[i%4],null,8)}(on?q:b).star(0,138,2,13,'#ffd27a');b.star(0,138,1,16,red);b.soft(-34,0,26,20,16,18,'#2f7fe0');b.box(-34,0,35.4,4,16,.5,W);b.soft(30,0,30,24,12,18,red);b.box(30,0,39.4,4,12,.5,'#ffd27a')}}else{b.cyl(0,0,0,14,16,8,'#8b8288')}
  b.o(905,0,-128);{const d=D('sofa'),c=d?Lk.sofa:'#8d7a5a',c2=d?mixc(Lk.sofa,1.25):'#a08c69';b.soft(0,8,8,104,18,48,c);b.soft(0,18,-14,104,42,16,c);b.soft(-50,8,6,16,34,50,c);b.soft(50,8,6,16,34,50,c);b.soft(-21,24,10,40,11,38,c2);b.soft(21,24,10,40,11,38,c2);if(d){b.soft(-30,34,0,24,22,9,red,[-.3,0,.2]);b.star(-30,45,6,8,W,[-.3,0,0])}else{b.sph(18,34,14,9,'#e8dcc0',[1.2,.4,1]);b.tor(24,40,14,5,.8,'#5a504c')}}
  if(D('walls')){b.o(900,96,-166);b.box(0,0,0,48,36,3,'#d9ac45');b.box(0,4,1,40,28,3,'#dff2f6');b.sph(0,6,3,14,W,[1.2,.4,.1]);b.poly([[-9,12],[0,24],[9,12]],3,1,'#8a3a34')}else{b.o(925,0,-150);for(const x of[-9,9])b.box(x,0,6,4,96,4,wd,[-.12,0,x*-.004]);for(let i=0;i<5;i++)b.box(0,16+i*16,7-i*2,20,3,3,wd)}
  if(!D('walls')){b.o(690,0,-60);b.cyl(0,0,0,9,8,14,'#dfe6ea');b.cyl(18,5,4,5,5,40,'#c24a5e',[0,0,1.57])}
  b.o(815,.4,-58);b.box(0,0,0,150,1.2,56,D('walls')?'#a3182e':'#9c8c80');if(D('walls'))b.box(0,.6,0,132,1.2,42,'#e8c98a');
  /* ванна */
  b.o(345,155,-130);b.soft(0,0,0,60,10,56,'#dfe6ea');b.cyl(-24,8,-20,1.6,1.6,102,'#9aa6ae');b.cyl(-12,108,-16,9,5,4,'#8b97a0');b.box(-18,110,-18,16,2.5,2.5,'#9aa6ae');if(D('boiler')){b.cyl(14,92,-24,15,15,44,W,null,18);b.sph(14,136,-24,15,W,[1,.3,1]);q.sph(14,100,-8,2.4,'#ff4d63')}else b.cyl(22,8,14,10,8,16,'#6f8aa5');
  b.o(418,155,-135);b.soft(6,30,-22,32,28,14,W);b.cyl(6,0,2,10,8,20,W);b.cyl(6,18,2,17,12,9,W,null,18);b.cyl(6,27,2,12,12,.6,'#8cc8e2',null,18);b.tor(-14,86,-32,17,3,'#d9ac45');b.cyl(-14,85,-34,16,16,1,'#dff2f6',[1.57,0,0],20);b.cyl(30,20,0,5,5,8,W,[1.57,0,0]);
  /* кабінет */
  b.o(530,155,-140);b.box(0,40,0,92,5,44,wd);for(const x of[-42,42])b.box(x,0,0,5,40,40,dk);b.box(0,52,-8,54,32,4,'#1d1219');b.box(0,45,-8,8,8,8,'#3a3340');(on?a:b).box(0,54,-5.6,49,27,1,on?'#123f48':'#2d2830');if(on)for(let i=0;i<5;i++)q.box(-14+(i*5%9),57+i*4.6,-4.6,14+(i*7%16),2.2,.6,i%2?'#8ff0c8':'#fff');b.box(0,45,12,34,2,12,'#ddd');b.soft(32,0,4,14,30,30,'#241a20');b.soft(0,20,44,30,6,28,red);b.soft(0,24,58,30,40,6,red);b.cyl(0,0,44,3,10,20,'#444');b.box(-16,98,-22,62,4,16,wd);['#c8102e','#fff','#1f7a80','#f0b429','#3c7a45','#fff','#7a4a90'].forEach((c,i)=>b.box(-40+i*8,102,-22,6.5,20+(i%3)*4,13,c));
  /* спальня */
  for(const x of[722,808]){b.o(x,155,-128);const bx=D('beds');if(bx){for(const p of[-38,38])for(const z of[-28,28])b.box(p,0,z,5,108,5,'#8a5f45');for(const y of[12,60]){b.box(0,y,0,80,5,58,'#8a5f45');b.soft(0,y+4,0,74,9,52,W);b.soft(10,y+9,1,54,7,53,x<760?red:'#1f7a80');b.soft(-27,y+11,0,18,8,36,'#eef2f8')}}else{b.soft(0,0,0,78,9,54,'#a39a94');b.soft(2,8,0,72,8,50,'#bdb3a4');b.sph(12,16,8,7,'#e8dcc0',[1.4,.3,1])}}
  b.o(882,200,-166);if(D('carpet')){b.box(0,-2,0,60,76,2,'#a3182e');b.box(0,3,1,50,66,1.4,'#ffd9a0');b.box(0,6,2,44,60,1,'#a3182e');b.star(0,36,3,21,'#1d3a4a');b.star(0,36,3.5,12,'#ffd9a0');for(const x of[-15,15])for(const y of[14,58])b.star(x,y,3,5,'#ffd9a0')}else b.box(0,6,0,46,60,1,'#bb8fa4');
  b.o(942,198,-166);b.box(0,0,0,50,74,4,W);b.box(0,5,1,42,64,4,'#8cc8e2');b.box(0,5,3,3,64,3,W);if(D('window')){for(const s of[-1,1])for(let i=0;i<3;i++)b.soft(s*(17+i*5),-14,7,7,92,6,red);b.cyl(0,78,8,1.5,1.5,64,'#d9ac45',[0,0,1.57])}else b.box(10,46,5,18,24,2,'#b5a99a');
  b.o(775,155.5,-50);b.box(0,0,0,120,1.5,44,'#8a5a78');
  /* горище */
  b.o(520,310,-100);if(D('den')){b.box(0,0,-20,112,40,6,wd);for(const x of[-56,56])b.box(x,0,0,6,40,46,wd);b.soft(0,2,2,100,12,40,red);b.box(-28,40,0,62,5,56,'#8a3a34',[0,0,.35]);b.box(28,40,0,62,5,56,'#8a3a34',[0,0,-.35])}else{b.box(-24,0,0,38,24,34,'#a8845c');b.box(14,0,-8,32,34,32,'#96744e');b.box(-20,24,-4,26,19,26,'#b8936a')}
  if(!D('roof')){b.o(745,310,-60);b.sph(0,0,0,30,win?sn:'#7fb0c8',[1.3,win?.35:.12,1]);if(S.burnt){b.box(-30,2,10,70,6,8,'#2a1c1c',[0,.5,.2]);b.box(26,2,-20,60,6,8,'#33211f',[0,-.7,-.15]);q.sph(-14,8,8,4,'#ff7a2a')}}else{b.o(745,310,-100);b.box(0,0,0,50,26,34,'#8a5f45');b.box(0,26,0,54,4,38,dk);b.box(0,12,17.5,8,8,1,'#d9ac45')}
  /* підвал */
  b.o(375,-145,-110);{const d=D('gen');b.soft(0,12,0,82,42,46,d?red:'#7d6460');b.box(0,54,0,64,8,40,'#3a3340');for(const x of[-26,26])b.cyl(x,-1,24,11,11,6,'#241a20',[1.57,0,0],16);b.box(-8,20,23,28,24,2,'#241a20');for(let i=0;i<4;i++)b.box(-8,24+i*5,24.5,22,2.2,1,'#8b8288');(d?q:b).sph(26,38,23,4.5,d?'#8ff0a0':'#4a4048');if(d)b.cyl(44,0,-20,2,2,140,'#241a20')}
  b.o(510,-145,-150);for(const y of[34,76]){b.box(0,y,0,118,5,26,D('jars')?wd:'#6b5a50');const n=D('jars')?7:1;for(let i=0;i<n;i++){const x=-48+i*16;b.cyl(x,y+5,0,6.5,6.5,22,['#8fae4a','#d8402e','#f0a030'][(i+(y>50))%3]);b.cyl(x,y+27,0,6,6,4,W)}}b.sph(-34,8,24,14,'#a8845c',[1.1,.8,1]);b.sph(0,8,28,13,'#9a764e',[1.1,.8,1]);b.sph(-18,20,24,11,'#b0905c');
  b.o(820,-145,-128);b.box(0,42,0,168,9,46,'#c08a5e');for(const x of[-74,74])b.box(x,0,0,9,42,38,'#7d4a30');b.box(0,14,0,150,5,34,'#7d4a30');b.box(48,51,4,28,17,18,'#5a6068');b.box(-44,62,4,34,5,24,'#e0b482');for(const x of[-56,-32])for(const z of[-5,13])b.box(x,51,z,4,11,4,'#e0b482');b.box(0,78,-39,130,46,3,'#8a6a58');b.box(-46,84,-36,4,32,3,'#e0e6ea');b.box(-28,84,-36,5,32,3,'#f0b429');b.poly([[-10,92],[26,98],[-10,106]],-37,2,'#cfd8de');b.tor(46,102,-36,8,3,'#5a6068');
  if((S.arms||{}).ak)gun(b,-2,52,8);if((S.arms||{}).morg){b.cyl(18,52,14,2,2,34,'#7d4a30',[0,0,1.57]);b.sph(42,56,14,8,'#5a6068');for(let i=0;i<8;i++)b.cyl(42+Math.cos(i*.785)*10,53+Math.sin(i*.785)*10,14,.2,2.2,7,'#cfd8de',[0,0,i*.785-1.57],5)}
  /* двір */
  b.o(0,0,0);if(D('lights')){const cs=['#ff4d63','#ffd27a','#6fd0e0','#ffffff'];for(let i=0;i<36;i++){const x=258+i*21.8,y=478-Math.abs(x-640)*.487;(on?(i%2?a:q):b).sph(x,y-9,6,5,cs[i%4],null,8)}for(const x of[291,989])for(let i=0;i<13;i++)(on?(i%2?a:q):b).sph(x,8+i*22,3,4.2,cs[i%4],null,8)}else{b.o(262,0,-40);b.box(0,0,0,30,20,24,'#a8845c');for(let i=0;i<5;i++)b.sph(-9+i*5,21+(i%2)*3,0,3.4,['#ff4d63','#ffd27a','#6fd0e0'][i%3])}
  b.o(1060,0,-90);if(th=='ea'&&D('snowman')){const f='#f4ece4';b.sph(0,24,0,25,f,[1,1.05,.95],18);b.sph(0,24,14,16,'#fff');b.sph(0,60,3,17,f,null,16);for(const s of[-1,1]){b.cap(s*8,90,0,5,26,f,[0,0,-s*.15]);b.cap(s*8,90,3.4,2.6,20,'#ffb0c8',[0,0,-s*.15]);b.sph(s*6,63,18.5,2.4,'#1d1219');b.soft(s*13,0,16,15,9,26,f)}b.sph(0,57,20,2.6,'#ff7ab0');b.box(0,49,18.6,6,5,2,'#fff');for(let i=0;i<4;i++)b.sph(34+i%2*14,8,-8+i*9,7,['#ff4d63','#2f7fe0','#ffd21c','#3c8a48'][i],[1,1.3,1])}else if(th=='ku'&&D('snowman')){for(let i=0;i<8;i++){const t=i*.785;b.cyl(Math.sin(t)*15,0,Math.cos(t)*13,3,4,56,'#7d4a30',[-Math.cos(t)*.36,0,Math.sin(t)*.36],7)}for(let i=0;i<12;i++)b.sph(Math.sin(i*.52)*34,3,Math.cos(i*.52)*28,7,'#8b8288',null,7);(on||1)&&q.sph(0,24,0,17,'#ff7a2a',[1,1.7,1]);q.sph(0,20,8,11,'#ffd27a',[1,1.6,1])}else if(th=='ha'&&D('snowman')){for(const[x,k,z]of[[0,1.7,0],[-40,1,14],[38,1.15,12]]){for(let i=0;i<8;i++)b.sph(x+Math.sin(i*.785)*10*k,14*k,z+Math.cos(i*.785)*10*k,11*k,'#f07a1c',[1,1.2,1],10);b.cyl(x,27*k,z,2,3,8*k,'#3c7a45');for(const s of[-1,1])q.poly([[x+s*7*k-4*k,16*k],[x+s*7*k+4*k,16*k],[x+s*7*k,23*k]],z+20*k,1.6,'#ffd27a');q.poly([[x-10*k,11*k],[x-4*k,8*k],[x,11*k],[x+4*k,8*k],[x+10*k,11*k],[x+4*k,4*k],[x-4*k,4*k]],z+20*k,1.6,'#ffd27a')}}else if(D('snowman')&&win){b.sph(0,20,0,28,sn,[1,.85,1],20);b.sph(0,54,0,20,sn,null,18);b.sph(0,82,0,14,sn,null,18);b.cyl(0,93,0,18,18,3,'#3a2c30');b.cyl(0,96,0,12,13,19,'#3a2c30');b.cyl(4,78,18,.4,3.6,18,'#f07a1c',[1.57,0,-.3]);for(const x of[-5,5])b.sph(x,86,12.5,2,'#1d1219');b.tor(0,69,0,13,3.6,red,[1.57,0,0]);b.box(8,50,18,7,20,3,red);for(const s of[-1,1])b.cyl(s*30,54,0,1.6,2,34,dk,[0,0,s*-1.05]);for(let i=0;i<3;i++)b.sph(0,46+i*8,19.5,2,'#1d1219')}else{if(win){b.sph(-8,0,0,32,sn,[1.1,.6,1]);b.sph(24,0,8,22,sn,[1.1,.5,1])}else b.sph(0,0,0,26,'#8a6a4a',[1.2,.4,1]);b.cyl(20,0,16,2,2,56,wd,[0,0,-.25]);b.box(8,4,16,20,18,3,red)}
  for(const k in PUT)if(dc[k]&&!(k=='bur'&&!D('walls')&&0)){b.o(...PUT[k]);IT[k](b,q,a)}b.o(0,0,0);
  if(house){scene.remove(house);house.traverse(m=>m.geometry&&m.geometry.dispose())}
  house=new T3.Group();house.add(b.mesh(),a.mesh(gA,false),q.mesh(gC,false));
  // передня половина хати: її видно тільки очима героя
  {const f=new B(),cl='#a87b50',seg=(x1,x2,y,h,c,win)=>{const m=(x1+x2)/2,w=x2-x1,g=Math.min(110,w*.5);if(!win){f.box(m,y,74,w,h,6,c);return}f.box(m,y,74,w,52,6,c);f.box(m,y+118,74,w,h-118,6,c);for(const s of[-1,1])f.box(m+s*(w+g)/4,y+52,74,(w-g)/2,66,6,c);
    f.box(m,y+50,72,g+12,5,14,W);f.box(m,y+116,72,g+8,5,9,W);f.box(m,y+83,74,g,3,3,W);for(const s of[-1,0,1])f.box(m+s*g/2,y+52,73,s?5:3,66,s?8:3,W);for(const s of[-1,1])f.soft(m+s*(g/2+6),y+44,67,16,80,6,red)};
   for(const[y,h,fc]of[[-145,133,'#4a4048'],[0,149,'#5a4640'],[155,149,'#8a5a3c']]){f.box(640,y-7,36,692,7.3,78,fc);f.box(640,y+h,36,692,6,78,cl);for(const x of[300,980])f.box(x,y,36,12,h,78,w);f.box(640,y,69,680,7,4,dk)}
   seg(306,974,-145,133,'#7a6d72');seg(306,605,0,149,Lk.kit,1);seg(605,675,0,149,'#6b4735');seg(675,974,0,149,D('walls')?Lk.wall:'#b8a79c',1);seg(306,455,155,149,D('tiles')?'#bfe6e4':'#b3aa9c',1);seg(455,605,155,149,'#4d6f86',1);seg(605,675,155,149,'#6b4735');seg(675,974,155,149,'#c9a5b8',1);
   f.poly([[300,310],[640,474],[980,310]],0,6,'#7d5a40');
   f.box(640,-6,1590,7000,5,3030,win?'#dce6f6':SEA[sz][0]);for(let i=0;i<14;i++){const x=-300+i*150,z=330+(i*131%260);f.cyl(x,0,z,6,8,30,'#5a3a2a');for(let j=0;j<3;j++)f.cyl(x,24+j*34,z,2,44-j*11,48,j%2?'#2f6b48':'#275c3d',null,9)}
   room=f.mesh(lit,false);room.visible=false;house.add(room)}
  scene.add(house)}
 function mixc(h,k){const c=new T3.Color(h);return'#'+[c.r,c.g,c.b].map(v=>Math.round(Math.min(1,v*k)*255).toString(16).padStart(2,'0')).join('')}
 function gun(b,x,y,z,r){const o=[b.x,b.y,b.z];b.o(o[0]+x,o[1]+y,o[2]+z);b.box(0,0,0,22,5,4,'#2c2a30');b.box(20,1,0,24,2.5,2.5,'#1d1b20');b.box(12,-1,0,15,4,4.5,'#a8653c');b.box(-19,-3,0,18,6,4,'#a8653c',[0,0,.12]);b.box(4,-11,0,6,13,3.4,'#3a2c28',[0,0,.35]);b.box(-6,-8,0,4,9,3.4,'#a8653c',[0,0,-.25]);b.box(30,3,0,2,5,2,'#1d1b20');b.o(...o)}

 /* ---- люди ---- */
 const LOOK=[
  {sk:'#f0bd98',top:'#b3122b',leg:'#2b2230',w:1.22},{sk:'#e9b08a',top:'#77838d',leg:'#2b5590',w:1},{sk:'#f4cdb0',top:'#1f8a90',leg:'#3a3340',w:.95},{sk:'#f2c3a0',top:'#3c8a48',leg:'#6b4a34',w:.98},{sk:'#d99a70',top:'#ff7a1c',leg:'#4a5060',w:1.05},
  {sk:'#f8dcc8',top:'#2a2230',leg:'#1d1820',w:.8,g:0},{sk:'#eab890',top:'#c9ced6',leg:'#3a5f86',w:.84,g:1},{sk:'#f4c9a4',top:'#c8102e',leg:'#5a3038',w:.82,g:2},{sk:'#f0c8ac',top:'#3f6a58',leg:'#3a3038',w:.82,g:3},
  {sk:'#d99a70',top:'#c8102e',leg:'#2a7a3c',w:1.06},{sk:'#7a4a34',top:'#241a24',leg:'#3a3a44',w:1},{sk:'#f0c8ac',top:'#7a3fc0',leg:'#241a24',w:.96},{sk:'#e9b08a',top:'#ffd500',leg:'#2f6fd0',w:1.24},
  {sk:'#eab890',top:'#26242c',leg:'#3a4a6a',w:1.1},{sk:'#f0b8a0',top:'#8a1f4a',leg:'#4a5a38',w:1.12},{sk:'#f0c0a0',top:'#8a6a48',leg:'#3a3430',w:1},{sk:'#e6b08c',top:'#6f7a4a',leg:'#59643c',w:1.14},
  {sk:'#f0c4a8',top:'#7a3f8a',leg:'#5a3a5a',w:1.2},{sk:'#e8c0a4',top:'#4a4e58',leg:'#2e3038',w:.94},{sk:'#e6ab86',top:'#1d6fb8',leg:'#1d6fb8',w:1.16},{sk:'#f2c3a0',top:'#c86a3a',leg:'#4a5a6a',w:1.02}];
 function person(i){const L=LOOK[i],g=new T3.Group(),in_=new T3.Group();g.add(in_);const P=(par,b,x=0,y=0,z=0)=>{const m=b.mesh();m.position.set(x,y,z);par.add(m);return m};
  const t=new B();t.cap(0,46,0,14,16,L.top,null,[L.w,1,.82]);t.cap(0,33,0,12.5,3,i==1?'#2b5590':L.leg,null,[L.w,1,.82]);
  if(i==0){for(let q=0;q<7;q++){const a=-1.2+q*.4;t.star(Math.sin(a)*17.6,48,Math.cos(a)*11.9,4.4,'#fff',[0,a,0])}for(let q=0;q<9;q++){const a=-1.3+q*.325;t.sph(Math.sin(a)*17.2,37,Math.cos(a)*11.7,1.5,'#fff',null,6)}}
  if(i==1){t.soft(0,32,9.6,20,20,5,'#2b5590');for(const x of[-8,8]){t.box(x,48,9.6,4,16,3,'#2b5590',[-.12,0,0]);t.sph(x,51,12.5,1.8,'#f0b429')}t.box(0,38,12.6,10,8,1,'#1e3f6e')}
  if(i==2){t.soft(0,32,10,18,10,4,'#176066');t.cyl(-3,48,12.4,.7,.7,11,'#fff');t.cyl(3,48,12.4,.7,.7,11,'#fff');t.tor(0,63,0,11,3.6,'#176066',[1.4,0,0])}
  if(i==3){t.box(0,32,11.6,1.5,32,1,'#23582c');for(let q=0;q<3;q++)t.sph(4,38+q*9,12,1.5,'#fff');t.tor(0,63,0,11,4.4,'#fff',[1.5,0,0]);t.soft(-7,40,12.5,8,24,4,'#efe6e8')}
  if(i==4){t.cap(0,46,0,14.5,14,'#ffb01c',null,[L.w,1,.84]);t.box(0,38,12.6,30,4,1,'#e8f0f4');t.box(0,52,12.4,30,4,1,'#e8f0f4')}
  if(L.g!=null){if(L.g==1){t.cap(0,40,0,12.6,12,'#3a5f86',null,[.9,1,.86]);for(const x of[-6,6])t.box(x,50,9.4,3.4,12,3,'#3a5f86');t.sph(4,42,11.4,3,'#22384f',[1.3,.8,.3])}else t.cyl(0,20,0,11,L.g==0?17:20,24,L.g==0?'#7a2a5a':L.top,null,16);if(L.g==0){t.tor(0,64,0,7.5,1.8,'#111',[1.57,0,0]);t.star(0,48,11.6,5,'#ff4fa0')}if(L.g==2)for(let q=0;q<8;q++)t.sph(Math.sin(q*.785)*8,63,Math.cos(q*.785)*7.4,2.2,'#ffd27a',null,6);if(L.g==3)t.tor(0,60,0,12,4.6,'#d9ac45',[1.5,0,0])}
  if(i==9){t.box(-1,44,12.6,11,3,1,'#fff');t.box(2,34,12.6,3.4,12,1,'#fff',[0,0,-.3])}if(i==10){t.sph(0,48,11.4,6,'#fff',[1,.8,.3]);t.tor(0,60,0,11,1.6,'#c9ced6',[1.4,0,0])}if(i==11){t.tor(0,56,3,11,1.8,'#d9ac45',[1.15,0,0]);t.star(0,43,13,6,'#d9ac45')}if(i==12){t.box(0,30,0,38,9,25,'#d9ac45');t.sph(0,35,13.4,7,'#fff0b0',[1,1,.3])}
  if(i==13){t.box(0,34,12.4,2,30,1,'#c9ced6');for(const s of[-1,1])t.box(s*7,54,10.6,8,10,3,'#3a3842',[0,0,s*.5])}if(i==14)for(let q=0;q<4;q++)t.tor(0,36+q*7,0,15,1.2,'#b84a78',[1.57,0,0]);if(i==15){t.box(0,34,12,16,30,2,'#a88860');t.box(0,32,13.4,1.4,30,1,'#4a3a2a')}if(i==16){for(let q=0;q<9;q++)t.soft(-11+(q*7%23),34+(q*5%22),11.6,7,5,2,['#59643c','#8a8a5a','#4a5230'][q%3]);t.box(0,31,0,33,5,24,'#3a2c20')}
  if(i==17){t.cyl(0,16,0,15,22,26,'#7a3f8a',null,16);t.box(0,18,17,20,26,3,'#fff');for(let q=0;q<9;q++)t.sph(Math.sin(q*.8)*17,30+q%3*9,Math.cos(q*.8)*13,2.6,'#ffd27a',null,6)}if(i==18){t.box(0,36,11.6,5,22,1.6,'#c8102e');for(const s of[-1,1])t.box(s*8,38,11,10,26,2,'#5a5e68');t.box(9,48,13,7,4,1,'#ffd27a')}if(i==19){for(const s of[-1,1])t.box(s*15,32,0,2,30,20,'#fff');t.box(0,34,12.4,1.6,28,1,'#fff');t.tor(0,57,3,11,1.8,'#d9ac45',[1.15,0,0]);t.sph(0,44,13.4,4.4,'#d9ac45',[1,1,.4])}
  P(in_,t);
  const h=new B(),sk=L.sk;h.sph(0,0,0,17,sk,[i==0?1.06:1,1,.96],20);h.sph(0,-2,16.5,3.4,mixc(sk,.9));for(const s of[-1,1]){h.sph(s*17,-1,0,4,sk);h.sph(s*10,-5,12.6,3.2,'#ec8a78',[1,.7,.4])}
  if(i==0){h.sph(0,2.5,-1.6,18.2,'#4a2a1c',[1.03,1,.95],18);h.sph(0,0,0,17.3,sk,[1.0,.86,1.02],20);h.sph(0,-10,3,15.4,'#5b3524',[1.12,.86,1],18);h.cap(-5,-5.5,16.5,2.5,8,'#6e4330',[0,0,1.75]);h.cap(5,-5.5,16.5,2.5,8,'#6e4330',[0,0,1.39]);h.sph(0,-2,17.5,4,mixc(sk,.92))}
  if(i==1){h.sph(0,4,-1,17.8,'#f07a1c',[1.02,.92,1.02],18);h.sph(0,-3.5,1.6,16.9,sk,[1.01,.86,1],20);h.cyl(0,5,-19,13,13,2.4,'#c95d0c',[.12,0,0],16);h.sph(0,20,-1,2.2,'#c95d0c');h.sph(0,-11,4,12.6,'#b98a70',[1.05,.6,1])}
  if(i==2){h.sph(0,3.5,-2.6,18,'#241a20',[1.04,1,1],18);h.sph(0,-3,1.8,16.8,sk,[1,.88,1],20);for(let q=0;q<6;q++)h.cyl(-11+q*4.4,9,12.4-Math.abs(q-2.5),.5,3.6,10,'#241a20',[2.7,0,(q-2.5)*.16],6);for(const s of[-1,1])h.tor(s*6.4,1,16.6,5,1,'#e8f4ff');h.box(0,.4,17.6,3,1.4,1,'#e8f4ff');for(const s of[-1,1])h.box(s*14,.6,9,1.2,1.4,16,'#e8f4ff',[0,s*.25,0])}
  if(i==3){h.sph(0,2.5,-2.4,18.6,'#f0ca6c',[1.05,1.02,1],18);h.sph(0,-3,2,16.7,sk,[1,.9,1],20);h.sph(0,20,-8,7,'#e6bd5a');h.sph(-8,10,10.5,8,'#f0ca6c',[1.2,.6,.8]);h.sph(8,10,10.5,8,'#f0ca6c',[1.2,.6,.8]);for(const s of[-1,1])h.sph(s*15.5,-6,-2,7,'#e6bd5a',[.6,1.5,.9])}
  if(i==4){h.sph(0,5,-.5,18,'#ffd21c',[1.03,.88,1.05],18);h.sph(0,-3.6,1.6,16.8,sk,[1.01,.86,1],20);h.cyl(0,5,3,20,20,2,'#ffd21c',null,20);h.cap(0,-7,16,2,9,'#3a2a22',[0,0,1.57])}
  if(i!=0&&i!=4)h.cap(0,-8.6,14.9,.9,4.5,'#8a3a34',[0,0,1.57]);if(i>0)for(const s of[-1,1])h.cap(s*6.4,7.6,14.6,.8,4,i==3?'#c99a3c':'#3a2620',[0,0,1.57-s*.12]);
  if(L.g!=null){const hc=['#241a24','#8a4a2a','#e6bd5a','#5a3020'][L.g];h.sph(0,3.5,-2.6,18.4,hc,[1.05,1.02,1],18);h.sph(0,-3,2,16.7,sk,[1,.9,1],20);for(const s of[-1,1]){const c=L.g==0&&s<0?'#ff4fa0':hc;h.cap(s*15,-10,-3,5.4,L.g==2?34:L.g==1?6:22,c);h.sph(s*8,10.5,10.5,7.6,c,[1.2,.6,.8]);h.sph(s*10,-5,13.2,2.6,'#ec8a78',[1,.7,.4])}
   if(L.g==0){for(const s of[-1,1])h.sph(s*10,20,-3,6.5,s<0?'#ff4fa0':hc);h.sph(3,-3.6,17.6,.9,'#dfe6ea')}if(L.g==1){h.tor(0,8,0,17.6,3,'#c8102e',[1.4,0,0]);h.sph(9,-1,14,3,'#3a3a40',[1.2,.5,.4])}if(L.g==2)for(let q=0;q<11;q++){const a=q*.571;h.sph(Math.sin(a)*15.5,13,Math.cos(a)*14.5,4,['#ff4d63','#fff','#ffd27a'][q%3],null,8)}if(L.g==3)for(const s of[-1,1])h.tor(s*6.4,1,16.6,5.2,1,'#1d1219')}
  if(i==9){h.sph(0,5,-2,17.8,'#1d1418',[1.02,.95,1],18);h.sph(0,-3,1.8,16.9,sk,[1,.9,1],20);h.sph(3,18,6,7,'#1d1418',[1.5,.6,1])}if(i==10){h.sph(0,4,-2,18,'#120d10',[1.03,1,1],18);h.sph(0,-3,1.8,16.9,sk,[1,.9,1],20);for(let q=0;q<9;q++)h.cap(Math.sin(q*.7)*13,17,Math.cos(q*.7)*11,2.4,9,'#120d10',[Math.cos(q*.7)*.7,0,-Math.sin(q*.7)*.7])}
  if(i==11){h.sph(0,4,-2,17.8,'#ff4fa0',[1.02,1,1],18);h.sph(0,-3,1.8,16.9,sk,[1,.9,1],20);for(let q=0;q<11;q++)h.cap(Math.sin(q*.57)*17,-2,Math.cos(q*.57)*-15-1,2.6,20,q%2?'#ff4fa0':'#6fd0ff');for(const s of[-1,1])h.box(s*7,-2,16,12,7,2,'#1d1219');h.sph(6,-10,14.6,1.4,'#ffd27a')}
  if(i==12){h.cap(4,18,2,2.6,15,'#2a1a14',[.3,0,-1.0]);h.tor(-17.5,-4,0,2.6,.8,'#d9ac45');h.sph(0,-9,3.4,14.4,'#a87a60',[1,.7,1])}if(i==13){h.sph(0,6,0,17.9,'#5a5650',[1.04,.7,1.08],18);h.soft(0,6,15,24,3,14,'#4a4640');h.sph(0,-10,4,13,'#b08a74',[1.05,.7,1])}
  if(i==14){h.sph(0,3,-1,17.8,'#8a1f4a',[1.02,1,1],18);h.sph(0,-3,1.8,16.9,sk,[1,.9,1],20);for(let q=0;q<5;q++)h.cap((q-2)*4,24,0,2.6,14,q%2?'#3c8a48':'#57a046',[0,0,(2-q)*.3]);h.sph(-10,-4,13,4,'#d8506a',[1,.7,.4]);h.sph(10,-4,13,4,'#d8506a',[1,.7,.4])}
  if(i==15){h.sph(0,6,-1,18.4,'#6b5a4a',[1.06,.85,1.06],18);h.sph(0,-3,1.8,16.9,sk,[1,.88,1],20);for(const s of[-1,1])h.soft(s*17,-14,0,8,22,14,'#7d6a58');h.sph(0,-13,7,12,'#f4f4f4',[1.1,1.1,.9]);h.cap(0,-6,16.4,2.4,13,'#fff',[0,0,1.57])}if(i==16){h.sph(0,6,0,18,'#59643c',[1.03,.8,1.05],18);h.soft(0,6,15,22,3,13,'#4a5230');h.star(0,14,18,4,'#d9ac45');h.cap(0,-6.4,16,1.8,8,'#3a2a22',[0,0,1.57])}
  if(i==17){h.sph(0,3,-2.4,19.6,'#c8102e',[1.04,1.04,1],18);h.sph(0,-3,2.6,16.9,sk,[1,.88,1],20);h.poly([[-7,-20],[7,-20],[0,-13]],13,3,'#a30b23');for(let q=0;q<7;q++)h.sph(Math.sin(q-3)*17,12,Math.cos((q-3)*.6)*13,2.4,'#fff',null,6)}
  if(i==18){h.cyl(0,8,0,25,25,2.4,'#3a3c44',null,20);h.cyl(0,10,0,14,17,14,'#3a3c44',null,18);h.cyl(0,10,0,17.4,17.4,4,'#c8102e',null,18);for(const s of[-1,1])h.tor(s*6.4,1,16.6,5.4,1.1,'#1d1219');h.cap(0,-7,16.4,1.4,9,'#c9ccd2',[0,0,1.57]);for(const s of[-1,1])h.sph(s*16,-4,-2,5,'#c9ccd2',[.6,1.2,1])}
  if(i==19){h.sph(0,4,-2.4,18,'#6b4a2c',[1.03,.98,1],18);h.sph(0,-3,1.8,16.9,sk,[1,.9,1],20);h.cap(0,-10,-13,7,16,'#6b4a2c');h.cap(0,-7,16.4,2,10,'#6b4a2c',[0,0,1.57]);h.sph(4,-10.6,15.6,1.6,'#ffd27a')}
  if(i==20){h.sph(0,4,-2.4,18.4,'#b8452c',[1.05,1,1],18);h.sph(0,-3,1.8,16.9,sk,[1,.9,1],20);h.sph(0,20,-4,8,'#b8452c')}
  const hd=new T3.Group();hd.position.y=80;in_.add(hd);P(hd,h);const ey=new B();for(const s of[-1,1])ey.sph(s*6.4,1.5,15.4,2.3,'#241a20',[1,1.25,.6]);const eyes=P(hd,ey);
  const arm=s=>{const a=new B();a.cap(0,-10,0,5.2,15,i==1?'#77838d':i==4?'#4a5060':L.top);if(i==12)a.sph(0,-24,0,8.4,'#c8102e');else a.sph(0,-23,0,5.4,sk);const m=new T3.Group();m.position.set(s*15.5*L.w,59,0);in_.add(m);P(m,a);return m};
  const leg=s=>{const a=new B();a.cap(0,-12,0,6,14,i==1?'#2b5590':L.leg);a.soft(0,-29,3,12,9,20,'#2a1a18');const m=new T3.Group();m.position.set(s*6.6,29,0);in_.add(m);P(m,a);return m};
  const aL=arm(-1),aR=arm(1),lL=leg(-1),lR=leg(1);
  const tool=(f)=>{const b=new B();f(b);const m=b.mesh();m.position.y=-24;m.visible=false;aR.add(m);return m};
  const ham=tool(b=>{b.cyl(0,-4,8,1.6,1.6,26,'#b5804c',[1.57,0,0]);b.box(0,2,20,7,16,7,'#5a6068')}),gl=tool(b=>{b.cyl(0,-2,5,4,3,11,'#e8fbff')}),ak=tool(b=>{b.o(0,-6,4);const q=new B();gun(q,0,0,0);b.add(q.mesh().geometry,0,0,0,'#3a3034',[0,-1.57,0])});
  const sh=new T3.Mesh(new T3.CircleGeometry(17,16),new T3.MeshBasicMaterial({color:'#000',transparent:true,opacity:.18,depthWrite:false}));sh.rotation.x=-1.57;sh.position.y=1.2;g.add(sh);
  scene.add(g);return{g,in_,hd,eyes,aL,aR,lL,lR,ham,gl,ak,sh,z:-50,ry:0,b:LOOK[i]}}
 const men=[0,1,2,3].map(person),workers={},guests=[];
 const lerp=(a,b,k)=>a+(b-a)*Math.min(1,k);
 function pose(m,g,t,dt,i,S,six){
  const s=g.st,wl=s=='walk',cb=s=='climb',dir=g.dir||1;m.g.visible=s!='away';if(s=='away')return;
  let z=-34-(i>3?1.5:i)*13,ry=dir*(wl?1.15:.35),lift=0;
  if(cb||Math.abs(g.x-640)<34&&Math.abs((G.FY.find(y=>Math.abs(y-g.y)<1.5)||0)-g.y)>1){z=-128;ry=Math.PI}
  else if(g.y>609&&g.y<611&&(g.x>990||g.x<290))z=-28-(i>3?1:i)*17;
  if(s=='drink'){z=-101;ry=(1.5-i)*.12}
  const on=g.cur&&g.cur.on;if(on&&s!='walk'&&s!='sleep'){z=-72-(i%2)*14;ry=dir*2.15;if(g.cur.a=='cards'){z=-34;ry=dir*1.9}if(g.cur.a=='chan'){z=-75;ry=.4;lift=18}if(g.cur.a=='shower'){z=-118;ry=.3}if(g.cur.a=='tvw'){z=-50;ry=-2.2}}
  if(i>3&&s=='work'){z=-60;ry=dir*2}
  const sl=s=='sleep',nap=sl&&g.cur&&g.cur.a=='nap',bd=G.done('beds');if(sl){z=nap?-118:-128;ry=0}
  if(s=='raid')ry=-.5+i*.1;
  m.z=lerp(m.z,z,dt*7);let d=ry-m.ry;d=Math.atan2(Math.sin(d),Math.cos(d));m.ry+=d*Math.min(1,dt*9);
  let x=g.x,y=610-g.y+lift;const ph=t*10+i*1.7,sw=wl?Math.sin(ph)*.75:0;
  m.in_.rotation.set(0,0,0);m.in_.position.set(0,0,0);
  if(sl){const lv=nap?36:(G.BED[i][1]&&bd?70:bd?22:16);m.g.rotation.set(0,0,0);m.g.position.set((nap?905:G.BED[i][0]+(bd?0:i%2?8:-6))+38,y+lv+7,m.z+(!bd&&i%2?16:0));m.in_.rotation.set(-1.57,0,0);m.in_.rotation.order='ZXY';m.in_.rotation.z=1.57;m.in_.scale.setScalar(.82);m.sh.visible=false}
  else{m.in_.scale.setScalar(1);m.g.position.set(x,y+(wl?Math.abs(Math.cos(ph))*2.5:0),m.z);m.g.rotation.y=m.ry;m.sh.visible=!lift}
  m.eyes.scale.y=sl||(t*1.1+i*1.7)%4<.11?.15:1;
  let aL=-sw,aR=sw,lL=sw,lR=-sw,hx=0,hz=0,zl=.12,zr=-.12;m.ham.visible=m.gl.visible=m.ak.visible=false;
  if(!wl)m.in_.position.y=Math.sin(t*2+i)*.5;
  if(cb){aL=-2.6+Math.sin(ph)*.5;aR=-2.6-Math.sin(ph)*.5;lL=-.5+Math.sin(ph)*.5;lR=-.5-Math.sin(ph)*.5}
  if(s=='work'){m.ham.visible=true;aR=-1.5+Math.sin(t*11+i)*.75;aL=-.9;m.in_.rotation.x=.08}
  if(s=='use'){aR=-1.1+Math.sin(t*5+i)*.2;aL=-.9}
  if(s=='drink'){m.gl.visible=true;const q=Math.max(0,Math.sin(t*1.3+i*1.5));aR=-.95-q*1.45;zr=.35*q;aL=-.8;lL=lR=-1.45;m.in_.position.y=-3;m.in_.rotation.z=Math.sin(t*1.7+i*2)*.09;hz=Math.sin(t*1.1+i)*.14;hx=q>.8?-.35:0}
  if(s=='raid'){hx=-.5;m.gl.visible=true;const q=Math.max(0,Math.sin(t*1.5+i*1.6));aR=-.8-q*1.7;if(i==0&&(S.arms||{}).ak){m.ak.visible=true;m.gl.visible=false;aR=-2.1;aL=-1.9}else if(i==3)aL=-2.6}
  if(six&&!sl&&!cb&&s!='drink'){aL=-1.35+Math.sin(t*8)*.45;aR=-1.35-Math.sin(t*8)*.45;m.ham.visible=false}
  if(S.over&&!sl){aL=aR=-2.9;m.in_.position.y+=Math.abs(Math.sin(t*6+i))*14;lL=lR=0}
  if(sl){aL=aR=0;zl=.2;zr=-.2;lL=lR=0}
  m.aL.rotation.set(aL,0,-zl);m.aR.rotation.set(aR,0,-zr);m.lL.rotation.x=lL;m.lR.rotation.x=lR;m.hd.rotation.set(hx,0,hz)}

 /* ---- звірі й дива ---- */
 const DC=[['#c98545','#8a5426'],['#f5efe8','#c9b9ab'],['#4a383c','#2a1e22'],['#a9a4a8','#6f686f'],['#e0b070','#ffffff']];
 const dogM=c=>{const[a,d]=DC[c%5],b=new B();b.cap(0,17,0,8,17,a,[1.57,0,0]);b.sph(0,14,6,7,d,[.9,.8,1]);b.sph(0,27,15,9.5,a,null,14);b.sph(0,24,23,5.4,c==2?'#6a4a40':'#fff',[1,.8,1]);b.sph(0,26,28,2.4,'#1d1219');for(const s of[-1,1]){b.sph(s*4,30,22.5,1.8,'#1d1219');b.sph(s*8.5,26,13,4,d,[.6,1.6,1]);for(const z of[-8,9])b.cap(s*5,6,z,2.8,7,z<0?d:a)}b.cyl(0,18,-18,1.6,2.8,17,a,[-.6,0,0]);b.tor(0,20,11,7.4,1.6,'#c8102e',[.5,0,0]);return b.mesh()};
 const CC=[['#e08a3c','#fff'],['#2c262c','#fff'],['#a8a4ac','#d8d4dc'],['#f4efe8','#e0b070']];
 const catM=c=>{const[a,d]=CC[c%4],b=new B();b.sph(0,9,0,8.5,a,[.95,1,1.15]);b.sph(0,8,6,5.5,d,[1,1.1,.7]);b.sph(0,21,5,7.6,a,[1.1,.95,1],14);for(const s of[-1,1]){b.cyl(s*5,25,4,.3,3,7,a,[0,0,-s*.2],4);b.sph(s*3,22,11.8,1.5,'#7be08a');b.sph(s*3,22,12.9,.8,'#1d1219');b.sph(s*4,2,8,2.6,d)}b.sph(0,19,12.4,1.1,'#ec8a9a');b.tor(-8,5,-5,7,2,a,[1.57,0,0]);return b.mesh()};
 const pool=(f)=>{const a=[];return{get:(i,...q)=>a[i]||(a[i]=(m=>(scene.add(m),m))(f(i,...q))),hide:n=>{for(let i=n;i<a.length;i++)if(a[i])a[i].visible=false},a}};
 const dogs=pool((i,c)=>dogM(c)),cats=pool((i,c)=>catM(c)),rain=pool(i=>dogM(i)),vars=pool(()=>{const b=new B();b.sph(0,0,0,16,'#fff3dc',[1,.55,.6]);for(let i=0;i<9;i++)b.sph(-14+i*3.5,-6+Math.abs(i-4)*1.1,0,3.4,'#ead9b4');return b.mesh()});
 const droneM=()=>{const b=new B();b.poly([[0,38],[34,-26],[24,-30],[0,-20],[-24,-30],[-34,-26]],-2.5,5,'#cfd3d8');b.cap(0,4,0,5.5,46,'#b4b9c0');b.box(-31,-34,-7,3,12,14,'#9aa0a8');b.box(31,-34,-7,3,12,14,'#9aa0a8');b.cyl(0,-31,0,4,4,6,'#3a3a40');b.box(0,-33,0,22,1.5,2,'#3a3a40');const g=new T3.Group(),m=b.mesh();g.add(m);m.rotation.x=-1.57;return g};
 const drones=pool(droneM);
 const one=f=>{let m;return()=>m||(m=f(),m.visible=false,scene.add(m),m)};
 const sp_={
  ufo:one(()=>{const b=new B();b.sph(0,0,0,70,'#9aa4b8',[1,.24,1],24);b.sph(0,10,0,30,'#8fe0c8',[1,.9,1],18);const g=new T3.Group();const q=new B();for(let i=0;i<10;i++)q.sph(Math.cos(i*.628)*60,-3,Math.sin(i*.628)*60,5,i%2?'#ff4d63':'#ffd27a',null,8);const c=new T3.Mesh(new T3.ConeGeometry(95,300,24,1,true),new T3.MeshBasicMaterial({color:'#9dffb0',transparent:true,opacity:.2,depthWrite:false,side:T3.DoubleSide}));c.position.y=-160;g.add(b.mesh(),q.mesh(gB,false),c);return g}),
  goose:one(()=>{const b=new B();for(const s of[-1,1]){b.cyl(s*10,0,0,3,3,30,'#f08a1c');b.soft(s*10,0,7,14,4,22,'#f08a1c')}b.sph(0,54,0,34,'#fff',[.85,.85,1.15],20);for(const s of[-1,1])b.sph(s*28,56,-6,22,'#e4e8ee',[.3,.7,1.2]);b.cyl(0,66,26,9,12,72,'#fff',[.12,0,0]);b.sph(0,142,32,15,'#fff',null,16);b.cyl(0,130,50,1,8,24,'#f08a1c',[1.57,0,0]);for(const s of[-1,1])b.sph(s*8,147,43,2.6,'#1d1219');b.poly([[-5,96],[5,96],[7,62],[0,54],[-7,62]],42,3,'#c8102e');return b.mesh()}),
  tractor:one(()=>{const b=new B();b.soft(-44,24,0,64,30,34,'#c8102e');b.soft(8,24,0,46,60,44,'#1f7a80');b.box(8,50,22,34,26,2,'#dff2f6');b.cyl(-58,54,0,3,3,28,'#3a3340');for(const s of[-1,1]){b.cyl(14,-2,s*26,25,25,12,'#241a20',[1.57,0,0],20);b.cyl(14,8,s*30,11,11,8,'#f0b429',[1.57,0,0],14);b.cyl(-56,-1,s*20,14,14,9,'#241a20',[1.57,0,0],16)}for(let i=0;i<5;i++)b.box(100,22+i*6,(i%2)*8-4,90,5,30,'#c9985f');b.box(100,14,0,100,8,44,'#7d4a30');b.cyl(110,-2,24,14,14,8,'#241a20',[1.57,0,0],16);return b.mesh()}),
  devil:one(()=>{const b=new B();b.sph(40,10,0,46,'#7d5a40',null,16);b.sph(-20,14,20,18,'#3a2630',[.9,1.1,.9]);b.sph(-20,42,22,16,'#3a2630');for(const s of[-1,1]){b.cyl(-20+s*10,50,22,.5,4,16,'#c8b8a0',[0,0,-s*.4]);b.sph(-20+s*6,45,36,2.8,'#ff4d63')}b.sph(-20,37,36,6,'#a87080',[1,.7,.6]);b.tor(-44,6,10,16,2,'#3a2630');return b.mesh()}),
  portal:one(()=>{const g=new T3.Group();for(let i=0;i<5;i++){const m=new T3.Mesh(new T3.TorusGeometry(12+i*10,4,8,30),new T3.MeshBasicMaterial({color:i%2?'#8ff0c8':'#29a8a0'}));m.position.z=-i*3;g.add(m)}return g}),
  tank:one(()=>{const g=new T3.Group(),b=new B(),c='#6f7a4a';b.soft(0,16,0,150,26,74,c);b.poly([[-74,18],[-92,30],[-74,42],[70,42],[86,28],[70,16]],-34,68,mixc(c,.92));for(const s of[-1,1]){b.soft(0,2,s*38,166,28,20,'#3a3c34');for(let i=0;i<6;i++)b.cyl(-60+i*24,4,s*47,10,10,6,'#5a604a',[1.57,0,0],14)}b.soft(-30,42,0,40,8,50,'#f4f8ff');const t=new B();t.cyl(0,0,0,26,34,22,mixc(c,1.08),null,16);t.sph(0,20,0,24,'#f4f8ff',[1,.25,1]);t.cyl(-10,20,8,8,8,8,c);t.box(0,8,33,20,9,1,'#ffd500');t.box(0,12.5,33.4,20,4.5,1,'#2f7fe0');const tr=t.mesh();tr.position.set(0,42,0);const q=new B();q.cyl(0,24,0,4,4.6,96,c,null,10);q.cyl(0,112,0,6,6,14,mixc(c,.8),null,10);const br=q.mesh();br.position.set(0,10,0);tr.add(br);g.add(b.mesh(),tr);g.br=br;return g})};
 // частинки
 const pts=(n,size,op)=>{const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(new Float32Array(n*3),3));g.setAttribute('color',new T3.Float32BufferAttribute(new Float32Array(n*3).fill(1),3));const p=new T3.Points(g,new T3.PointsMaterial({size,map:dot,vertexColors:true,transparent:true,opacity:op,depthWrite:false,fog:false}));p.frustumCulled=false;scene.add(p);return p};
 const NS=620,snow=pts(NS,9,.95),fl=Array.from({length:NS},(_,i)=>({x:Math.random(),y:Math.random(),z:i%4?-200-Math.random()*900:20+Math.random()*260,v:.6+Math.random()}));
 const sparks=pts(420,11,1),SP=[];const col=['#ff4d63','#ffd27a','#6fd0e0','#ffffff'].map(K);
 const burst=(x,y,z,n,v,c,l=1)=>{for(let i=0;i<n&&SP.length<420;i++){const a=Math.random()*6.28,u=Math.random()*2-1,r=Math.sqrt(1-u*u)*v*(.6+Math.random()*.4);SP.push({x,y,z,a:Math.cos(a)*r,b:u*v,c:Math.sin(a)*r,l:l*(.6+Math.random()*.6),k:c||col[Math.random()*4|0]})}};
 const smoke=Array.from({length:8},()=>{const s=new T3.Sprite(new T3.SpriteMaterial({map:dot,color:'#fff',transparent:true,depthWrite:false}));scene.add(s);return s});
 let shake=0,fw=0;

 /* ---- портрети ---- */
 function portraits(list){const s2=new T3.Scene(),c=new T3.PerspectiveCamera(26,58/64,10,900);s2.add(new T3.HemisphereLight('#fff','#b08890',.75));const l=new T3.DirectionalLight('#fff',.7);l.position.set(80,140,160);s2.add(l);c.position.set(18,86,196);c.lookAt(0,72,0);R.setPixelRatio(1);R.setSize(232,256,false);R.setClearColor(0,0);
  list.forEach((cv,i)=>{const m=men[i],old=m.g.position.clone();s2.add(m.g);m.g.position.set(0,0,0);m.g.rotation.y=.25;R.setClearColor(['#e8b8bf','#a9cbe6','#a8dcd6','#f3d58c'][i],1);R.render(s2,c);cv.width=232;cv.height=256;cv.getContext('2d').drawImage(canvas,0,0);scene.add(m.g);m.g.position.copy(old)});W0=0}

 /* ---- картинки: рендер моделі у PNG ---- */
 const s3=new T3.Scene(),PP={},cam3=new T3.PerspectiveCamera(26,1,5,2600);s3.add(new T3.HemisphereLight('#fff','#b08890',.75));{const l=new T3.DirectionalLight('#fff',.75);l.position.set(120,180,200);s3.add(l)}
 const item=k=>{const b=new B(),q=new B(),a=new B(),g=new T3.Group();IT[k](b,q,a);g.add(b.mesh());if(q.p.length)g.add(q.mesh(gC,false));if(a.p.length)g.add(a.mesh(gC,false));return g};
 const man=(i,x=0,ry=.25)=>{const m=PP[i+'_'+x]||(PP[i+'_'+x]=person(i));m.g.visible=true;m.g.position.set(x,0,0);m.g.rotation.y=ry;m.in_.rotation.set(0,0,0);return m.g},put=(g,x,y,z,k=1,ry=0)=>{g.visible=true;g.position.set(x,y,z);g.scale.setScalar(k);g.rotation.y=ry;return g};
 const ART={dog:()=>[0,1,3,4].map((c,i)=>put(dogM(c),-60+i*40,i%2*14,0,1,.5-i*.3)),cat:()=>[0,1,2].map((c,i)=>put(catM(c),-26+i*26,0,0,1,.3-i*.3)),tck:()=>[put(item('van'),40,0,-60),man(16,-50,.3)],tck2:()=>{const g=man(16,1,0);g.position.set(-30,26,0);g.rotation.y=1.57;g.children[0].rotation.x=-1.45;return[g,put(item('galya'),50,0,20),put(item('hort'),72,0,0),put(item('nem'),30,0,30),put(catM(0),-6,34,4,1,.4)]},
  pal0:()=>[man(13,-24,.3),man(14,24,-.2)],pal1:()=>[man(14,0,.2)],goose:()=>[put(sp_.goose(),0,0,0,1,-.6)],tractor:()=>[put(sp_.tractor(),0,0,0,1,.3)],ufo:()=>{const g=put(sp_.ufo(),0,0,0);return[g]},devil:()=>[put(sp_.devil(),0,0,0)],var:()=>[0,1,2].map(i=>{const g=put(vars.get(20+i),-34+i*34,(i%2)*16,0,1);g.rotation.set(.3,0,i-1);return g}),raid:()=>[0,1,2].map(i=>{const g=put(droneM(),-70+i*70,i%2*36,-i*20,1,-1.2);return g})};
 for(let k=17;k<20;k++)ART['npc'+k]=()=>[man(k)];ART.npc15=()=>[man(15)];ART.npc13=ART.pal0;ART.npc8=()=>[man(5,-54,.3),man(6,-18,.1),man(7,18,-.1),man(8,54,-.3)];ART.pig=()=>[put(item('paca'),0,0,0)];ART.tckfall=()=>[-60,0,60].map((x,i)=>{const g=man(16,x,.2-i*.2);g.position.y=i%2*34;return g});
 for(let k=0;k<4;k++){ART['girl'+k]=()=>[man(5+k)];ART['love'+k]=()=>[man(5+k,20,-.35),man([2,0,3,1][k],-20,.35),put(item('heart'),0,112,0)]}
 const BGC={tck:'#8fa08a',tck2:'#c9a27a',ufo:'#26304a',devil:'#2b2140',raid:'#3a4a78',goose:'#b8d4e8'};
 function snap(k){const[t,v]=k.includes(':')?k.split(':'):['i',k],wd=t=='a',W=wd?640:232,H=wd?280:232;let g=[],bust=t=='p';
  if(t=='p')g=[man(+v)];else if(t=='dog')g=[dogM(+v)];else if(t=='cat'||k=='cat')g=[catM(+v||0)];else if(wd)g=ART[v]();else if(k=='ak'){const b=new B();gun(b,0,0,0);g=[b.mesh()]}else if(k=='tank')g=[sp_.tank()];else g=[item(t=='pk'?'pk_'+v:v)];
  const old=g.map(m=>[m.parent,m.visible]);g.forEach(m=>{m.visible=true;s3.add(m)});s3.updateMatrixWorld(true);if(k=='tank')g[0].position.set(0,0,0),g[0].updateMatrixWorld(true);const bx=new T3.Box3();g.forEach(m=>bx.expandByObject(m));const c=bx.getCenter(V(0,0,0)),sz=bx.getSize(V(0,0,0));let d;cam3.aspect=W/H;cam3.updateProjectionMatrix();const tn=Math.tan(.2269);
  if(bust){c.set(0,76,0);d=150}else if(/girl|pal|npc1/.test(v)){c.y=66;d=/pal|npc13/.test(v)?330:265}else d=Math.max(sz.y,sz.x/cam3.aspect)*(wd?.56:.6)/tn+sz.z*.5;cam3.position.set(c.x+d*(wd?.12:.38),c.y+d*(bust?.05:.24),c.z+d*.92);cam3.lookAt(c);
  R.setPixelRatio(1);R.setSize(W,H,false);const bg=t=='p'?['#e8b8bf','#a9cbe6','#a8dcd6','#f3d58c','#d8c4ec'][v%5]:wd?BGC[v]||'#e9b9c4':'#fbe3e6';R.setClearColor(bg,1);R.render(s3,cam3);const o=document.createElement('canvas');o.width=W;o.height=H;o.getContext('2d').drawImage(canvas,0,0);
  g.forEach((m,i)=>{s3.remove(m);if(old[i][0]){old[i][0].add(m);m.visible=false}});W0=0;return o.toDataURL('image/png')}

 /* ---- кадр ---- */
 let W0=0,H0=0,Qm=0,pr=Math.min(2,devicePixelRatio||1),slow=0,vis=1,swing=0,fov0=28;
 const fit=c=>{const r=canvas.parentElement.getBoundingClientRect();if(!r.width||!r.height)return false;if(r.width!=W0||r.height!=H0){W0=r.width;H0=r.height;R.setPixelRatio(pr);R.setSize(W0,H0,false)}c.aspect=W0/H0;c.updateProjectionMatrix();return true};
 let fpI=-1;const hand=(()=>{const b=new B();b.cap(0,-10,6,5,22,'#e9b08a',[1.1,0,0]);b.cyl(0,-4,0,1.7,1.7,30,'#b5804c',null,10);b.box(0,24,0,8,8,20,'#5a6068');const m=b.mesh(lit,false);m.visible=false;m.scale.setScalar(.5);m.position.set(cam.aspect<1?10:17,-17,-46);cam.add(m);scene.add(cam);return m})();
 const c1=new T3.Color(),c2=new T3.Color(),c3=new T3.Color(),mix3=(out,a,b,k)=>out.copy(K(a)).lerp(K(b),k);
 function render(t,dt,v){
  const S=G.S(),fp=v.fp!=null;const fv=fp?(W0<H0?74:60):28;if(room)room.visible=fp;if(cam.fov!=fv){cam.fov=fv;cam.near=fp?5:50}if(!fit(cam))return;
  if(!Qm)slow=slow*.97+(dt>.034?1:0)*.03;if(!Qm&&slow>.6&&t>6){slow=0;if(pr>1.25){pr=1.25;W0=0}else if(sun.shadow.mapSize.x>1024){sun.shadow.mapSize.set(1024,1024);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}else if(pr>1){pr=1;W0=0}}
  const Sg=[Object.keys(G.TASK).filter(G.done).join(),JSON.stringify(S.look),JSON.stringify(S.deco),JSON.stringify(S.arms),!!S.burnt,!!S.poop,S.food>0,S.theme,G.night(),G.power()].join('|');if(Sg!=sig){sig=Sg;build()}
  if(ySig!=sea()){ySig=sea();yard()}
  // камера
  const tan=Math.tan(cam.fov*Math.PI/360),d0=Math.max(690/(2*tan),770/(2*tan*cam.aspect)),d=d0/v.zoom+60;vis=2*(d-60)*tan*cam.aspect;const ty=(v.menu&&cam.aspect<1?300:v.menu?200:v.zoom>1.15?v.y:166+Math.max(0,2*d0*tan-690)*.16*(1/v.zoom));
  const yaw=(v.x-640)*.0007+v.yaw,p=v.pitch;shake=Math.max(0,shake-dt);const sx=calm?0:Math.sin(t*70)*shake*14;
  cam.position.set(v.x+Math.sin(yaw)*d*Math.cos(p)+sx,ty+Math.sin(p)*d+sx*.6,-60+Math.cos(yaw)*Math.cos(p)*d);cam.lookAt(v.x,ty,-60);hand.visible=false;
  if(fp){const g=S.guys[v.fp],m=men[v.fp],sl=g.st=='sleep',cl=g.st=='climb',wl=g.st=='walk'||cl,y=610-g.y+(sl?44:g.st=='drink'?74:84)+(wl?Math.abs(Math.sin(t*9))*2.4:Math.sin(t*2)*.5),z=v.fz!=null?v.fz:cl?-112:Math.max(-70,m.z)+58;if(fpI!==v.fp){fpI=v.fp;fpZ=z}fpZ+=(z-fpZ)*Math.min(1,dt*(v.fz!=null?22:6));
   cam.position.set(g.x,y,fpZ);cam.lookAt(g.x-Math.sin(v.fy)*200,y+Math.tan(v.fx+(sl?.5:v.tool?-.3:-.1))*200,fpZ-Math.cos(v.fy)*200);swing=Math.max(0,swing-dt*5);hand.visible=!!v.tool;hand.rotation.set(-.35-Math.sin(Math.min(1,swing)*3.1)*1.1+Math.sin(t*9)*.12,-.35,-.12)}else fpI=-1;
  cam.updateMatrixWorld();
  // доба
  const h=S.t%24,n=Math.min(1,Math.max(0,h<12?(8-h)/2:(h-16)/2)),dk=Math.max(0,1-Math.abs(h-17)/1.3,1-Math.abs(h-7.2)/1.2);
  mix3(c1,'#4aa6d6','#10163a',n).lerp(K('#c85a80'),dk*.5);mix3(c2,'#dff2f8','#3a3f7c',n).lerp(K('#ffb07a'),dk);skyM.uniforms.a.value.copy(c1).convertLinearToSRGB();skyM.uniforms.b.value.copy(c2).convertLinearToSRGB();scene.fog.color.copy(c2);
  mix3(hemi.color,'#ffffff','#7c86d8',n);mix3(hemi.groundColor,'#b8a4a0','#3a3058',n);hemi.intensity=.62-.06*n+(fp?.2:0);mix3(sun.color,'#fff4e0','#93a4ff',n).lerp(K('#ff9a5a'),dk*.6);sun.intensity=.78-.42*n;
  const pw=G.power();lamps.forEach((l,i)=>{l.intensity=pw?.35+1.05*n:.4+.12*Math.sin(t*9+i*2);l.color.copy(K(pw?'#ffc98a':'#ff9a4a'))});
  if((S.deco||{}).disco&&n>.5&&pw)lamps[1].color.setHSL((t*.15)%1,.7,.6);
  stars.material.opacity=Math.max(0,n-.2);moon.visible=n>.3&&S.fx!='devil';moon.position.set(v.x+Math.min(900,vis*1.55),720+Math.max(0,1-cam.aspect)*420,-3000);moon.rotation.z=S.moon?.5:0;
  const bl=calm?1:.55+.45*Math.sin(t*5);gA.color.setScalar(Math.max(.5,bl));gC.color.setScalar(1);gB.color.setScalar(.6+.4*Math.sin(t*12));gW.color.setScalar(.35+.65*n);
  // люди
  const six=S.six>S.t;S.guys.forEach((g,i)=>pose(men[i],g,t,dt,i,S,six));for(const k in workers)workers[k].g.visible=false;(S.helpers||[]).forEach((g,i)=>{const k=(g.k0||'cas')+g.n;pose(workers[k]||(workers[k]=person(g.look||4)),g,t+i,dt,4+i,S,six)});
  const gq=S.guest;if(gq)pose(guests[gq.k]||(guests[gq.k]=person(5+gq.k)),gq,t,dt,5+gq.k,S,six);guests.forEach((m,k)=>{if(m&&(!gq||gq.k!=k))m.g.visible=false});for(const k in PP)PP[k].g.visible=false;if(fp){men[v.fp].g.visible=false;for(const m of[...men,...guests,...Object.values(workers)])if(m&&m.g.visible&&Math.abs(m.g.position.y+40-cam.position.y+44)<70&&Math.hypot(m.g.position.x-cam.position.x,m.g.position.z-fpZ)<46)m.g.visible=false}
  G.dogR.forEach((q,i)=>{const m=dogs.get(i,q.c);m.visible=true;m.position.set(q.x,q.r?Math.abs(Math.sin(t*12+i))*5:0,-12-q.o*9);const w=q.d>0?1.35:-1.35;m.rotation.y+=(w-m.rotation.y)*Math.min(1,dt*8);m.rotation.x=q.r?Math.sin(t*12+i)*.1:0});dogs.hide(G.dogR.length);
  G.catR.forEach((q,i)=>{const m=cats.get(i,q.c),k=Math.min(1,q.k);m.visible=true;m.position.set(q.a[0]+(q.b[0]-q.a[0])*k,q.a[1]+(q.b[1]-q.a[1])*k+Math.sin(k*3.14)*34,q.a[2]+(q.b[2]-q.a[2])*k);m.rotation.y=k<1?(q.b[0]>q.a[0]?1.3:-1.3):Math.sin(i*3+t*.3)*.5});cats.hide(G.catR.length);
  // ефекти
  const f=S.fx;for(const k in sp_)if(k!='tank'&&(f==k||sp_[k]().visible)){const m=sp_[k]();m.visible=f==k;if(k=='ufo'){m.position.set(640+Math.sin(t*.8)*120,570+Math.sin(t*2)*10,60);m.rotation.y=t}if(k=='goose'){m.position.set(1000+Math.sin(t)*20,Math.abs(Math.sin(t*3))*4,-30);m.rotation.y=-.6}m.scale.setScalar(1);if(k=='tractor'){m.rotation.set(0,0,0);m.position.set(1090,2+Math.sin(t*25)*.7,-30);m.rotation.y=.12}if(k=='devil')m.position.set(v.x+vis*.22,500+Math.sin(t*3)*8,40);if(k=='portal'){m.position.set(560,-85,-60);m.rotation.z=t;m.scale.setScalar(1+Math.sin(t*4)*.06)}}
  const rn=(p,k)=>{const o=f==k;if(o)for(let i=0;i<14;i++){const m=p.get(i);m.visible=true;m.position.set(v.x-vis/2+(i*173%1000)/1000*vis,((900-((t*230+i*97)%900))),i%2?-260:70);m.rotation.set(t*3+i,t*2+i,0)}else p.hide(0)};rn(rain,'dogs');rn(vars,'var');
  if((S.deco||{}).tank||sp_.tank().visible){const m=sp_.tank();m.visible=!!(S.deco||{}).tank;m.position.set(-10,0,-80);m.rotation.y=.25;m.br.rotation.z=S.raid?-.75+Math.sin(t)*.2:-1.45;if(S.raid&&Math.random()<dt*.7){burst(60,120,-70,16,120,K('#ffd27a'),.5);shake=.2}}
  if(S.raid){const N=6;for(let i=0;i<N;i++){const m=drones.get(i),q=((t*.09+i/N)%1);m.visible=true;m.position.set(v.x-vis*.75+q*vis*1.5,560+(i*53%90)+Math.sin(t*2+i)*6,-120-(i*71%160));m.rotation.y=-1.57;m.rotation.z=Math.sin(t*1.7+i)*.08;m.scale.setScalar(1.35);if(Math.random()<dt*.12)burst(m.position.x+20,m.position.y+30,m.position.z,26,150,K('#ffb347'),.7)}}else drones.hide(0);
  if(f=='fire'){fw-=dt;if(fw<0){fw=.35;burst(v.x+(Math.random()-.5)*vis,480+Math.random()*240,-150,60,230,col[Math.random()*4|0],1.4)}}
  // сніг
  const sp1=snow.geometry.attributes.position,st=S.storm?1:0,sz=sea(),wt=sz!='win'&&st,ff=sz=='sum'&&!st;snow.visible=!ff||n>.4;snow.material.size=wt?6:sz=='win'?9:ff?8:11;snow.material.color.copy(K(sz=='win'?'#fff':wt?'#a8ccf0':sz=='spr'?'#ffc0d6':sz=='aut'?'#e08a30':'#e8ff7a'));snow.geometry.setDrawRange(0,st?NS:sz=='win'?NS*.6|0:ff?40:80);for(let i=0;i<NS;i++){const q=fl[i];if(!calm){q.y-=dt*(wt?1.5:st?.42:ff?.012:.07)*q.v;q.x+=dt*(wt?.1:st?.5:sz=='win'?.012:.03)*q.v;if(q.y<0)q.y+=1;if(q.x>1)q.x-=1}const w=q.z>0?vis*1.1:vis*1.5-q.z*.8;sp1.setXYZ(i,v.x+(q.x-.5)*w,q.y*900,fp&&q.z>0?q.z+70:q.z)}sp1.needsUpdate=true;
  const a=sparks.geometry.attributes.position,b=sparks.geometry.attributes.color;for(let i=SP.length;i--;){const p=SP[i];p.l-=dt;if(p.l<=0){SP.splice(i,1);continue}p.x+=p.a*dt;p.y+=p.b*dt;p.z+=p.c*dt;p.b-=170*dt;p.a*=1-dt;p.c*=1-dt}SP.forEach((p,i)=>{a.setXYZ(i,p.x,p.y,p.z);const k=Math.min(1,p.l*2);b.setXYZ(i,p.k.r*k,p.k.g*k,p.k.b*k)});sparks.geometry.setDrawRange(0,SP.length);a.needsUpdate=b.needsUpdate=true;
  const bn=S.burnt&&!G.done('roof'),sk=G.done('stove')||bn;smoke.forEach((s,i)=>{s.visible=sk&&!calm;const q=(t*.22+i/8)%1;s.position.set((bn&&i%2?760:821)+q*60+Math.sin(t+i)*6,(bn&&i%2?430:500)+q*150,-110);s.scale.setScalar(26+q*70);s.material.opacity=.42*(1-q);s.material.color.set(bn&&i%2?'#3a3034':'#fff')});
  R.render(scene,cam)}
 const pv=V(0,0,0);
 return{kit:{T3,R,B,person,IT,dogM,SEA,CR,mixc,lit,gW,gC,sign,fit},sea,hit(){swing=1},reset(){W0=0},quality(q){Qm=q;pr=Math.min(q?4:2,devicePixelRatio||1);const z=q?4096:2048;if(sun.shadow.mapSize.x!=z){sun.shadow.mapSize.set(z,z);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}slow=0;W0=0},portraits,render,snap,shot(){R.render(scene,cam);const o=document.createElement('canvas'),k=canvas.width;o.width=640;o.height=280;const h=k*280/640;o.getContext('2d').drawImage(canvas,0,Math.max(0,(canvas.height-h)*.55),k,h,0,0,640,280);return o.toDataURL('image/png')},has:k=>!!ART[k],burst:(x,y,z,n,v)=>burst(x,610-y,z,n,v),boom(){shake=1;burst(760,430,-60,90,280,K('#ff8a3c'),1.2);burst(760,430,-60,50,200,K('#ffe0a0'),1)},
  project(x,y,z){pv.set(x,610-y,z).project(cam);return[(pv.x+1)/2*W0,(1-pv.y)/2*H0]},get vis(){return vis},manZ:i=>men[i].z,info:()=>R.info.render,get pr(){return pr}}}
