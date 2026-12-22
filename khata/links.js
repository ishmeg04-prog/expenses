// Зв'язки між механіками: слава в місті, здобич і матеріали з льоху, трофеї, торба, хто кому допомагає.
// Кожен зв'язок із list() справді рахується тут або у функції, яка звідси бере множник.
function createLinks(G){
 const{clamp,note,all,add,pick}=G,S=()=>G.S(),D=()=>G.day(),npc=k=>S().npc[k]||0,has=k=>!!(S().tro&&S().tro[k]);
 /* слава: 0..100, на 30 усе як завжди */
 const fame=()=>S().fame==null?30:S().fame,fK=()=>.85+fame()*.005,pct=k=>`${k>=1?'+':'−'}${Math.abs(Math.round((k-1)*100))}%`;
 function fam(v,why){const s=S(),a=fame();s.fame=clamp(a+v,0,100);const d=Math.round(s.fame)-Math.round(a);if(d&&why)note(`Слава ${d>0?'+':'−'}${Math.abs(d)}: ${why}`)}
 const zhuka=()=>S().rel[1]>1||npc('g1')>1,girl=()=>S().rel.some(r=>r>1),peace=()=>!!(S().ss&&S().ss.end),car=()=>G.ready();
 /* матеріали: дошки з льоху й брухт із шахедів здешевлюють ремонт */
 const MAT=15,matN=c=>Math.min(S().mat||0,Math.floor(c*.4/MAT)),matOff=c=>matN(c)*MAT;
 const useMat=c=>{const n=matN(c);if(n){S().mat-=n;note(`Пішло в діло дощок і брухту: ${n}, дешевше на ${n*MAT} ₴`)}};
 const addMat=(n,w)=>{if(n>0){S().mat=(S().mat||0)+n;if(w)note(`Матеріалів +${n}: ${w}`)}};
 /* теплиця */
 const growH=k=>G.crop(k).h*(S().pig?.8:1)*(G.sea()=='sum'?.85:1),harv=()=>(has('fork')?1.25:1)*(S().seed?2:1);
 function goat(){const s=S(),g=s.gar;if(!g||s.dogs.length>1||peace()||Math.random()>.3)return;const i=g.findIndex(b=>b&&!G.ripe(b));if(i<0)return;g[i]=0;note('Уночі коза з’їла грядку. Двоє псів її б не пустили')}
 /* торба вниз */
 function kit(i){const s=S(),g=s.guys[i],b={hp:0,dmg:1,life:0,arm:1,wp:null,rat:1,L:[]};b.hp-=Math.round(g.hang*.35);if(s.steady==D()){b.hp+=15}if(npc('zina')>1)b.hp+=10;if(G.sty()=='bunk')b.arm=.9;if(s.cats.length>2)b.rat=.5;
  if(s.rog.kit){if(s.food>1){s.food-=2;b.hp+=20;b.L.push('борщ')}if(s.brine>0){s.brine--;b.life=1;b.L.push('розсіл')}if(s.moon>0){s.moon--;b.dmg=1.2;b.L.push('самогон')}}
  const w=s.rog.wp;if(w&&(has(w)||w=='ak'&&s.arms.ak))b.wp=w;if(b.L.length)note('У торбі: '+b.L.join(', '));return b}
 const TN={pan:'Сковорідка',saw:'Бензопила',ak:'Калаш',band:'Бандура',fork:'Вила',cab:'Банки з капустою'},TE={pan:'кухар швидший на 20%',saw:'ремонт швидший на 10%',ak:'збиває ще одного шахеда',band:'коляда й караоке щедріші на 20%',fork:'урожай +25%',cab:'каса бару +15%'};
 /* що винесли з льоху: q.kc рахує вбитих за видами */
 function loot(q){const s=S(),k=q.kc||{},h=q.dead?.5:1,n=(a,d)=>Math.floor((k[a]||0)*h/d),L=[],put=(v,f,t)=>{if(v){s[f]=(s[f]||0)+v;L.push(`${t} +${v}`)}};
  put(n('cuc',6),'brine','розсіл');put(n('pot',1)*2+n('pm',4),'food','їжа');put(n('jar',5),'beet','буряки');put(n('bot',4),'moon','недопиті пляшки');put(Math.floor(q.kills*h/5),'mat','дошки');
  if(k.king&&!s.seed){s.seed=1;L.push('насіння Короля: наступний урожай подвійний')}if(k.app){s.moon=(s.moon||0)+3;L.push('самогон +3');if(!s.still){s.still={t:0};L.push('апарат тепер ваш')}}if(k.bod){s.guys.forEach(g=>g.hang=0);s.hangAdd-=30;L.push('бодун переможено: у всіх 0, наступний легший')}
  if(!q.dead&&q.wk&&!q.day&&!has(q.wk)){s.tro=s.tro||{};s.tro[q.wk]=1;L.push(`трофей «${TN[q.wk]}»: ${TE[q.wk]}`)}
  const c=s.car;if(!q.dead&&q.depth>3&&c&&!car()&&s.prtD!=D()){c.b=c.b||{};const i=[0,1,2,3].find(i=>!c.p[i]&&!c.b[i]);if(i!=null){c.b[i]=1;s.prtD=D();L.push('деталь до «Ланоса»: '+['двигун','проводка','колеса','кузов'][i])}}
  return L.length?'\n\nВинесли: '+L.join(', ')+'.':''}
 /* свідок сам знайшовся: у барі, у таксі чи пес узяв слід */
 function hint(w){const q=G.kase();if(!q)return'';const i=q.f.findIndex(x=>!x);if(i<0)return'';q.f[i]=1;const c=G.cases[q.i].c[i];return`\n\n${w} ${G.name(c[0]).split(',')[0]}: ${c[1]}`}
 function morning(){const s=S();if(s.fame==null)s.fame=30;s.fame+=(30-s.fame)*.06;goat();
  if(fame()>=70&&!s.tolo){s.tolo=1;note('Толока! Слава дійшла до всіх, півміста прийшло з молотками');note(G.toloka());all('fun',12)}else if(fame()>=55&&D()%3==1){s.food+=4;note('Сусіди вас поважають і лишили на порозі пиріжки: +4 їжі')}}
 const cash=()=>fK()*(has('cab')?1.15:1)*(girl()?1.15:1);
 /* сторінка в телефоні: [назва, що дає, чи працює зараз] */
 function list(){const s=S(),d=s.dogs.length,c=car();return[
  ['Слава в місті',[[`Слава ${Math.round(fame())} із 100`,`Усі заробітки ${pct(fK())}. Росте від доручень, ремонту, бару, таксі, справ і рекордів у льосі`,1],['Поважні люди, 55','Сусіди носять пиріжки',fame()>=55],['Легенди, 70','Раз на свято приходить толока',fame()>=70||s.tolo]]],
  ['Льох і хата',[[`Матеріали: ${s.mat||0}`,'Дошки з льоху й брухт із шахедів здешевлюють ремонт до 40%',s.mat>0],['Бодун','Зменшує життя внизу',s.guys.some(g=>g.hang>10)],['Троє котів','Щурі в льосі вдвічі слабші',s.cats.length>2],['Дружба із Зіною','У льосі життя +10',npc('zina')>1],['Хата-бункер','Удари в льосі слабші на 10%',G.sty()=='bunk'],['Рівновага на табуретці','Назавтра в льосі життя +15',s.steady>=D()],...Object.keys(TE).map(k=>[`Трофей: ${TN[k].toLowerCase()}`,TE[k][0].toUpperCase()+TE[k].slice(1)+'. Винеси з льоху живим',has(k)])]],
  ['Теплиця',[['Пацієнт','Гній: росте на 20% швидше',!!s.pig],['Двоє псів або мир із СС','Коза не їсть грядок',d>1||peace()],['Насіння Короля','Урожай подвійний один раз',!!s.seed],['Буряк у борщ','Два буряки дають ще 5 їжі',s.beet>1]]],
  ['«Ланос»',[['Жука за вас','Деталі дешевші на 35%',zhuka()],['Жора із заправки за вас','Бензин удвічі дешевший',npc('fuel')>1],['Своя машина','Шабашка +25%, доставка +20%, пси з’їжджають від шахедів',c],['Похмільна справа','Повна зміна в таксі приводить свідка',!!G.kase()]]],
  ['Бар',[['Своя самогонка','Закупка задарма',s.moon>0],['Огірки до чарки','Банка розсолу дає касі +15%',s.brine>0],['Дівчина за стійкою','Каса +15%, якщо в когось «щось є»',girl()],['Генератор','Бар працює без світла',G.done('gen')],['Язики за чаркою','Добрий вечір приводить свідка',!!G.kase()]]],
  ['СС, чутки й стіл',[['Мир або перемога над СС','Він вартує небо: мінус один шахед',peace()],['Дружба з Сичем','Скаргу легше оскаржити',npc('cop')>1],['Златоуст','Усі чотири тости дають ремонту +10% і славу',G.buffOn('fix')],['Караоке','Гарна пісня множить наступну коляду',s.sing>1]]]]}
 return{car,fame,fK,pct,fam,has,zhuka,girl,peace,matOff,useMat,addMat,growH,harv,kit,loot,hint,morning,cash,list,npc,TN}}
