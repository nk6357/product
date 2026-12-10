"use strict";
const {tasks,links,points,projects,exercise,examples}=window.ROAD;
const $=id=>document.getElementById(id);
const mk=(tag,cls,value)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;return el};
const all=tasks.flatMap((list,i)=>list.map((_,j)=>key(i+1,j)));
const stages=[
  [1,6,'SQL и первая воронка','▤'],[7,9,'Python для данных','⌘'],[10,16,'Статистика и A/B','∿'],[17,24,'Метрики и BI','▥'],[25,32,'Портфолио и поиск','◇'],[33,36,'Рост до Middle','✦']
];
const names=['Основы SQL','Группировки и средний чек','Соединение таблиц','Подзапросы и CTE','Оконные функции','Первая воронка','Первые шаги в pandas','Агрегации в pandas','Распределения и графики','Описательная статистика','Теория вероятностей','Выборки и интервалы','Проверка гипотез','Дизайн A/B-теста','Контроль эксперимента','Анализ результатов A/B','Продуктовые метрики','Когорты и удержание','Основы юнит-экономики','LTV и окупаемость','Событийная разметка','Витрина и первый отчёт','Дашборд воронки','Автоматизация отчёта','Кейс: воронка','Дашборд и рекомендации','Кейс: A/B-тест','SQL-собеседование','Практика экспериментов','Кейс: упала конверсия','Защита проектов','Итоговая проверка','Самостоятельное исследование','Эксперимент и дерево метрик','События и витрина','Подготовка к мидл-откликам'];
const storageKey='rost.roadmap.v1';
let saved={},storeOK=true;
try{saved=JSON.parse(localStorage.getItem(storageKey)||'{}')||{}}catch{storeOK=false}
let checked=new Set(Array.isArray(saved.checked)?saved.checked.filter(k=>all.includes(k)):[]);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let off=typeof saved.off==='boolean'?saved.off:reduce.matches;
let day=Number.isInteger(saved.day)&&saved.day>=1&&saved.day<=180?saved.day:(nextOpen()||1);
let toastTimer, frame, dialogTrigger, winDay;
function key(d,i){return d+':'+i}
function dayDone(d){return tasks[d-1].every((_,i)=>checked.has(key(d,i)))}
function nextOpen(){return tasks.findIndex((_,i)=>!dayDone(i+1))+1}
function persist(){try{localStorage.setItem(storageKey,JSON.stringify({checked:[...checked],day,off}));storeOK=true}catch{storeOK=false}
  $('save-note').textContent=storeOK?'Отметки сохраняются в этом браузере.':'Браузер блокирует сохранение. Отметки останутся до закрытия страницы.';
}
function setEffects(){document.body.classList.toggle('off',off||reduce.matches);$('motion').setAttribute('aria-pressed',String(off));$('motion').setAttribute('aria-label',off?'Включить эффекты':'Выключить эффекты')}
function summary(){
  const n=checked.size,total=all.length,done=tasks.filter((_,i)=>dayDone(i+1)).length;
  $('percent').textContent=(n===total?100:Math.floor(n/total*100))+'%';
  $('topics-done').textContent=n+' / '+total;
  $('days-done').textContent=done+' / '+tasks.length;
  $('progress').value=n/total;
  $('next-day').textContent=n===total?'Маршрут завершён':'День '+nextOpen()+' из '+tasks.length;
  $('resume').textContent=n===total?'Посмотреть маршрут':n?'Продолжить маршрут':'Начать маршрут';
}
function weekOf(d){return Math.ceil(d/5)}
function scrollBehavior(){return off||reduce.matches?'auto':'smooth'}
function stageNav(){
  const current=weekOf(day); $('stages').replaceChildren(...stages.map(([first,last,title,symbol])=>{
    const active=current>=first&&current<=last;
    const b=mk('button','stage'+(active?' active':'')); b.type='button'; if(active)b.setAttribute('aria-current','true');
    const icon=mk('span','symbol',symbol);icon.setAttribute('aria-hidden','true');
    let done=0;for(let i=(first-1)*5+1;i<=last*5;i++)done+=Number(dayDone(i));
    const badge=mk('small','',done+'/'+((last-first+1)*5));badge.setAttribute('aria-label',done+' дней завершено');
    b.append(icon,mk('span','',title),badge);
    b.addEventListener('click',()=>{let target=(first-1)*5+1;while(target<last*5&&dayDone(target))target++;go(target);$('stages').querySelector('.active')?.focus({preventScroll:true})});
    return b;
  }));
}
function dayNav(){
  const first=(weekOf(day)-1)*5+1;
  $('day-nav').replaceChildren(...Array.from({length:5},(_,i)=>{
    const d=first+i, done=dayDone(d), b=mk('button','day-btn'+(d===day?' current':'')+(done?' done':''),'День '+d);
    b.type='button';b.dataset.day=d;b.setAttribute('aria-label','День '+d+(done?', завершён':''));if(d===day)b.setAttribute('aria-current','step');
    b.addEventListener('click',()=>{go(d);$('day-nav').querySelector('.current')?.focus()});return b;
  }));
}
function dayMeta(){
  const count=tasks[day-1].filter((_,j)=>checked.has(key(day,j))).length;
  $('active-day').classList.toggle('complete',dayDone(day));
  $('day-progress').textContent=dayDone(day)?'День закрыт ✓':count+' / '+tasks[day-1].length;
}
function navLinks(list){
  const ul=mk('ul');for(const [title,url] of list){const li=mk('li');const a=mk('a','',title);a.href=url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);ul.append(li)}return ul;
}
function resources(d){
  const ranged=links.filter(([a,b,,,c,e])=>(d>=a&&d<=b)||(d>=c&&d<=e)).map(([, ,t,u])=>[t,u]);
  if(d<=30)ranged.push(['SQL-тренажёр Stepik','https://stepik.org/course/63054/promo'],['Учебник PostgreSQL','https://www.postgresql.org/docs/18/tutorial.html']);
  if(d>=31&&d<=45)ranged.push(['Уроки pandas на примерах','https://pandas.pydata.org/pandas-docs/stable/getting_started/intro_tutorials/']);
  if(d>=101&&d<=105)ranged.push(['События AppMetrica','https://appmetrica.yandex.ru/docs/ru/data-collection/about-events']);
  if(d>=106&&d<=115)ranged.push(['Быстрый старт DataLens','https://yandex.cloud/ru/docs/datalens/quickstart']);
  return ranged;
}
function block(title){
  const detail=mk('details','mat-block');detail.append(mk('summary','',title));return detail;
}
function textBlocks(target,str){
  for(const [i,part] of str.split('```').entries()){
    if(i%2){target.append(mk('pre','',part.replace(/^\w+\n/,'').trim()));continue}
    for(const paragraph of part.split(/\n\s*\n/))if(paragraph.trim()){
      const p=mk('p');
      const s=paragraph.trim().replace(/^#+\s+/,'').replace(/\*\*/g,'').replace(/`/g,'');
      let last=0;
      for(const m of s.matchAll(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g)){
        p.append(document.createTextNode(s.slice(last,m.index)));const a=mk('a','',m[1]);a.href=m[2];a.target='_blank';a.rel='noopener noreferrer';p.append(a);last=m.index+m[0].length;
      }
      p.append(document.createTextNode(s.slice(last)));target.append(p);
    }
  }
}
function dayCard(){
  const d=day,box=mk('article','day-box');box.id='active-day';box.setAttribute('aria-labelledby','day-title');
  const head=mk('div','day-heading'),left=mk('div'),h=mk('h3','','День '+d);h.id='day-title';
  left.append(h,mk('p','',d<=160?'90 минут · учебное занятие':'90 минут · практика в команде'));const p=mk('span','pill');p.id='day-progress';head.append(left,p);
  const items=mk('div','tasks');
  tasks[d-1].forEach((task,i)=>{
    const label=mk('label','task'),input=mk('input');input.type='checkbox';input.checked=checked.has(key(d,i));
    input.addEventListener('change',()=>toggle(d,i,input,label));
    label.append(input,mk('span','',task));items.append(label);
  });
  box.append(head,items);
  const related=resources(d),point=points.find(([dd])=>dd===d);
  if(related.length||point||d===4||d===69||d===93||d===94){
    const res=mk('details','day-res');res.append(mk('summary','','Материалы и самопроверка'));
    if(related.length)res.append(navLinks(related));
    if(point)res.append(mk('p','','Контрольная точка: '+point[1]));
    if(d===4)textBlocks(res,exercise);
    if(d===69||d===93||d===94)textBlocks(res,examples[d===69?0:1]);
    box.append(res);
  }
  $('day-card').replaceChildren(box);dayMeta();
}
function tabs(materials){
  $('route-tab').setAttribute('aria-pressed',String(!materials));$('materials-tab').setAttribute('aria-pressed',String(materials));
  $('route').hidden=materials;$('materials').hidden=!materials;
}
function go(d){
  if(d<1||d>180)return;
  day=d;const w=weekOf(day);
  tabs(false);$('week-kicker').textContent=w<=32?'УЧЕБНАЯ НЕДЕЛЯ '+w+' ИЗ 32':'РАБОЧИЙ ЦИКЛ '+(w-32)+' ИЗ 4';
  $('week-title').textContent=names[w-1];$('week-picker').value=w;
  $('prev').disabled=d===1;$('next').disabled=d===180;$('pager-info').textContent='День '+d+' / '+tasks.length;
  stageNav();dayNav();dayCard();persist();
}
function toast(msg){
  clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').classList.add('show');
  toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100);
}
function lightVibe(value){if(!off&&!reduce.matches){try{navigator.vibrate?.(value)}catch{}}}
function toggle(d,i,input,label){
  const id=key(d,i),wasDay=dayDone(d),wasAll=checked.size===all.length;
  if(input.checked)checked.add(id);else checked.delete(id);
  persist();summary();dayMeta();stageNav();dayNav();
  if(!input.checked)return;
  label.classList.remove('bump');void label.offsetWidth;label.classList.add('bump');
  const full=!wasAll&&checked.size===all.length,session=!wasDay&&dayDone(d);
  const rect=input.getBoundingClientRect();lightVibe(full?[45,50,45,65,125]:session?[35,45,70]:24);
  if(full||session)win(full?3:2,d,input,rect);else{toast('Тема закрыта!');celebrate(1,rect)}
}
function win(level,d,input,rect){
  const dialog=$('win');winDay=d;dialogTrigger=input;dialog.returnValue='';
  const onward=level===2&&d<tasks.length;
  $('win-next').textContent=onward?'Перейти к дню '+(d+1):'К маршруту';
  $('win-next').value=onward?'next':'close';
  $('win-close').hidden=!onward;
  dialog.classList.toggle('grand',level===3);
  $('win-kicker').textContent=level===3?'МАРШРУТ ЗАВЕРШЁН':'ЗАНЯТИЕ ЗАВЕРШЕНО';
  $('win-title').textContent=level===3?'Ты дошёл до вершины':'День '+d+' закрыт!';
  $('win-message').textContent=level===3?'180 дней, все задачи и большой путь от первого запроса до продуктовых решений. Это твоя работа.':'Последняя тема на сегодня закрыта. Хорошая работа!';
  $('toast').classList.remove('show');
  if(!dialog.open)dialog.showModal();
  dialog.prepend($('particles'));celebrate(level,rect);
}
$('win').addEventListener('close',()=>{document.body.append($('particles'));cancelAnimationFrame(frame);const c=$('particles');c.getContext('2d').clearRect(0,0,c.width,c.height);if($('win').returnValue==='next'&&winDay<tasks.length){go(winDay+1);focusDay()}
  else dialogTrigger?.focus({preventScroll:true})});
function celebrate(level,rect){
  if(off||reduce.matches)return;
  cancelAnimationFrame(frame);
  const c=$('particles'), ctx=c.getContext('2d');if(!ctx)return;
  const w=innerWidth,h=innerHeight,ratio=Math.min(devicePixelRatio||1,2);
  c.width=w*ratio;c.height=h*ratio;ctx.scale(ratio,ratio);
  const palette=['#dfff9c','#57c984','#fff5a8','#90efd0','#2f9b68','#a4e888'];
  const dots=[];const start=performance.now();
  function burst(x,y,n,power,xt,kind){
    for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(Math.random()*.75+.25)*power;
      dots.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(level===3?0:1.9),r:Math.random()*4+2,rot:a,color:palette[(i+xt)%palette.length],kind,ttl:Math.random()*60+46,trail:[]})}
  }
  const fire=level===3?Array.from({length:11},(_,i)=>[i*340,.12+(.77*((i*.618)%1)),.16+.63*((i*.437)%1)]):[];
  if(level===1)burst(rect.x+11,rect.y+11,21,5,0,0);
  if(level===2){burst(w*.18,h*.62,65,8,2,0);burst(w*.82,h*.62,65,8,0,0)}
  function tick(now){
    const elapsed=now-start;ctx.clearRect(0,0,w,h);
    if(level===3){
      const alpha=Math.min(1,elapsed/240,(5400-elapsed)/950);
      if(alpha>0){for(let k=0;k<4;k++){
        ctx.beginPath();ctx.moveTo(0,h*(.18+k*.17));for(let x=0;x<=w+14;x+=14)ctx.lineTo(x,h*(.18+k*.17)+Math.sin(x/w*8+elapsed*.0015+k)*h*.049+Math.cos(x/w*4+elapsed*.0007)*h*.065);
        ctx.lineWidth=44-k*7;ctx.strokeStyle=['#79d292','#77dfb5','#aefd99','#cfffa8'][k];ctx.globalAlpha=(.1+k*.013)*alpha;ctx.stroke();
      }}
      while(fire.length&&elapsed>=fire[0][0]){const f=fire.shift();burst(f[1]*w,f[2]*h,72,8,fire.length,1);}
    }
    for(const p of dots){if(p.ttl<=0)continue;
      p.trail.unshift([p.x,p.y]);p.trail.length=Math.min(9,p.trail.length);
      p.x+=p.vx;p.y+=p.vy;p.vy+=level===3?.038:.12;p.vx*=.983;p.ttl--;
      ctx.globalAlpha=Math.min(1,p.ttl/24);
      if(p.kind){ctx.beginPath();ctx.moveTo(p.x,p.y);for(const q of p.trail)ctx.lineTo(...q);ctx.strokeStyle=p.color;ctx.lineWidth=1.1;ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,p.r*.48,0,Math.PI*2);ctx.fillStyle=p.color;ctx.fill()}
      else{ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.rot+=.08);ctx.fillStyle=p.color;ctx.fillRect(-p.r,-p.r/2,p.r*2,p.r);ctx.restore()}
    }
    ctx.globalAlpha=1;
    if(elapsed<(level===3?5650:level===2?1950:1100))frame=requestAnimationFrame(tick);else ctx.clearRect(0,0,w,h);
  }
  frame=requestAnimationFrame(tick);
}
function focusDay(){
  const title=$('day-title');title.tabIndex=-1;title.focus({preventScroll:true});$('day-nav').scrollIntoView({block:'nearest',behavior:scrollBehavior()});
}
function move(step){const target=day+step;if(target>=1&&target<=tasks.length){go(target);focusDay()}}
function backupTools(panel){
  const toolbar=mk('div','backup');
  const save=mk('button','quiet','Скачать прогресс'),load=mk('button','quiet','Загрузить прогресс');
  const file=mk('input'); file.type='file';file.accept='.json,application/json';file.hidden=true;
  const status=mk('p','backup-status');status.setAttribute('role','status');
  save.onclick=()=>{const blob=new Blob([JSON.stringify({app:'Product',version:1,day,off,checked:[...checked]},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob), a=mk('a');a.href=url;a.download='product-progress.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
  };
  load.onclick=()=>file.click();
  file.onchange=async()=>{const picked=file.files?.[0];file.value='';if(!picked)return;
    try{if(picked.size>100000)throw Error();const v=JSON.parse(await picked.text());
      if(v?.app!=='Product'||v.version!==1||!Array.isArray(v.checked)||v.checked.some(k=>!all.includes(k)))throw Error();
      const before=checked.size;for(const k of v.checked)checked.add(k);
      if(!before&&Number.isInteger(v.day)&&v.day>=1&&v.day<=tasks.length){go(v.day);tabs(true)}
      persist();summary();stageNav();dayNav();dayCard();status.textContent='Галочки добавлены. Новых отметок: '+(checked.size-before)+'.';
    }catch{status.textContent='Не получилось прочитать этот файл. Выбери product-progress.json.'}
  };
  toolbar.append(save,load,file);panel.append(toolbar,status);
}
function setupMaterials(){
  const m=$('materials');
  m.append(mk('p','kicker','СПРАВОЧНИК'),mk('h2','','Материалы маршрута'),mk('p','mat-intro','Занимайся в своём темпе: пять дней по 90 минут. Пропущенный день перенеси, но сохрани порядок. После занятия запиши, что получилось и как ты это проверил.'));
  const first=block('Первое упражнение с ответом');textBlocks(first,exercise);m.append(first);
  const rec=block('Курсы, справочники и датасеты');rec.append(navLinks([
    ['Карта New Level: с нуля','https://new-lvl.pro/roadmap/'],['Карта New Level: до Middle','https://new-lvl.pro/roadmap/middle/'],
    ['Учебник PostgreSQL','https://www.postgresql.org/docs/18/tutorial.html'],['SQL-тренажёр Stepik','https://stepik.org/course/63054/promo'],
    ['Первые уроки pandas','https://pandas.pydata.org/pandas-docs/stable/getting_started/intro_tutorials/'],
    ['Транзакции UCI Online Retail','https://archive.ics.uci.edu/dataset/352/online%2Bretail'],['События Retailrocket','https://www.kaggle.com/datasets/retailrocket/ecommerce-dataset'],
    ['Образец событий GA4','https://developers.google.com/analytics/bigquery/web-ecommerce-demo-dataset'],
    ...links.map(([a,b,t,u])=>[t+' · дни '+a+'–'+b,u]),['Быстрый старт DataLens','https://yandex.cloud/ru/docs/datalens/quickstart']
  ]));m.append(rec);
  const exam=block('Контрольные точки');for(const [d,t] of points)exam.append(mk('p','','После дня '+d+': '+t));m.append(exam);
  const project=block('Два проекта и критерии приёмки');textBlocks(project,projects||'');m.append(project);
  const sample=block('Примеры: выборка для A/B и юнит-экономика');for(const p of examples)textBlocks(sample,p);m.append(sample);
  const privacy=block('Где хранятся галочки');privacy.append(mk('p','','Галочки и выбранный день хранятся в этом браузере, а не в аккаунте. На другом устройстве они не появятся автоматически. На телефонах вибрация работает, если браузер её поддерживает.'));backupTools(privacy);m.append(privacy);
}
for(let i=1;i<=36;i++){
  const option=mk('option','',i<=32?'Неделя '+i:'Цикл '+(i-32));option.value=i;$('week-picker').append(option);
}
$('week-picker').addEventListener('change',e=>go((Number(e.target.value)-1)*5+1));
$('prev').onclick=()=>move(-1);$('next').onclick=()=>move(1);
$('route').addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||!e.target.closest('#day-nav, .pager'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();move(e.key==='ArrowLeft'?-1:1)}
});
$('resume').onclick=()=>{go(nextOpen()||180);$('layout').scrollIntoView({behavior:scrollBehavior()})};
$('brand').onclick=()=>window.scrollTo({top:0,behavior:scrollBehavior()});
$('materials-tab').onclick=()=>tabs(true);$('route-tab').onclick=()=>tabs(false);
$('motion').onclick=()=>{off=!off;setEffects();persist();if(off){cancelAnimationFrame(frame);const c=$('particles');c.getContext('2d')?.clearRect(0,0,c.width,c.height)}};
reduce.addEventListener?.('change',setEffects);
setupMaterials();setEffects();summary();go(day);

if('serviceWorker' in navigator&&(/\.github\.io$/.test(location.hostname)||['localhost','127.0.0.1'].includes(location.hostname))){
  window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
}
