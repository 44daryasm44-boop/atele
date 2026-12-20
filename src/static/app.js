/* Сотрудничество. Всё работает локально, в том числе при открытии файла без сервера. */
(() => {
'use strict';
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => Array.from(root.querySelectorAll(s));
const clamp = (x,lo=0,hi=1) => Math.min(hi,Math.max(lo,x));
const phase = (x,a,b) => clamp((x-a)/(b-a));
const ease = t => t*t*(3-2*t);
const smooth = (x,a,b) => ease(phase(x,a,b));
const number = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'\u202f');
const media = matchMedia('(prefers-reduced-motion: reduce)');
let motion=!media.matches;
/* Карточки подборки. Выбором товаров управляет useLanding в App.jsx. */
const products=[
 ['napoleon','Круассан «Наполеон»','Слоёное тесто на сливочном масле, заварной крем и слоёная крошка','120 г','3 сут.',95],
 ['tiramisu','Трайфл тирамису-брауни','Сыр маскарпоне, сливки, печенье савоярди, какао и кофе','110 г','5 сут.',95],
 ['brulee','Чизкейк-болл Сан-Себастьян','Сливочно-творожный сыр, сливки, яйцо и ваниль','95 г','5 сут.',94],
 ['trio','Трайфл «Три шоколада»','Мусс из белого, молочного и горького шоколада, брауни','150 г','5 сут.',90],
 ['roll','Меренговый рулет с ягодами','Меренга, крем на сливочном сыре и сливках, малиновый конфитюр','160 г','3 сут.',90],
];
const previews = {
  napoleon: 'Слоёное тесто, заварной крем, крошка',
  tiramisu: 'Маскарпоне, савоярди, какао и кофе',
  brulee: 'Сливочно-творожный сыр, сливки, ваниль',
  trio: 'Мусс из трёх видов шоколада, брауни',
  roll: 'Меренга, сливочный крем, малина',
};
function card([id,name,ingredients,grams,storage,likes],n){
  const image = '<img src="img/'+id+'.webp" alt="'+name+'">';
  const button = '<button class="btn pick" data-add="'+n+'" aria-label="Добавить в набор — '+name+'">+ Попробовать</button>';
  const title = id==='roll' ? name.replace(' с ','<br>с ') : name.replace(' ','<br>');
  return `<article>
    <div class="plate">${image}<span class="sticker likes"><svg aria-hidden="true"><use href="#heart"/></svg>${likes}% лайков</span></div>
    <h3>${title}</h3>
    <p class="descr" title="${ingredients}">${previews[id] || ingredients}</p>
    <p class="spec"><span>Вес: ${grams}</span> <span>Хранение: ${storage.replace(/\.$/,'')}</span></p>
    ${button}
  </article>`;
}
$('#hits').innerHTML=products.map(card).join('');

/* Запрос документов не меняет выбранные для дегустации позиции. */
const panel=$('#panel'),inside=$('#panel-content');
let opener=null;
function showDocuments(trigger){
  opener=trigger;
  const topic=trigger.dataset.open==='doc'?$('strong',trigger).textContent:'Документы на продукцию';
  inside.innerHTML='<h2 id="panel-title">Запросить документы</h2><p>Укажите, какие позиции вас интересуют и куда прислать документы.</p>'+
    '<label class="message">Текст сообщения<textarea id="message" rows="5"></textarea></label><div class="actions"><button class="btn primary" id="copy">Скопировать текст</button><a class="btn outline" href="tel:+79038475336">+7 (903) 847-53-36</a></div><p class="mini" id="copy-state" role="status">Передайте сообщение менеджеру или позвоните. Сайт не отправляет заявку автоматически.</p>';
  $('#message').value='Здравствуйте! Пришлите, пожалуйста, материалы по теме «'+topic+'».';
  $('#copy').onclick=async()=>{
    const area=$('#message');let ok=false;
    try{await navigator.clipboard.writeText(area.value);ok=true}catch{area.focus();area.select();try{ok=document.execCommand('copy')}catch{}}
    if(!$('#copy-state'))return;
    $('#copy-state').textContent=ok?'Текст скопирован. Его можно вставить в сообщение менеджеру.':'Текст выделен. Скопируйте его с клавиатуры и передайте менеджеру.';
  };
  panel.showModal();
  panel.scrollTop=0;
  $('.close',panel).focus({preventScroll:true});
}
$$('#docs [data-open]').forEach(btn=>btn.addEventListener('click',()=>showDocuments(btn)));
$('.close',panel).onclick=()=>panel.close();
panel.addEventListener('click',e=>{if(e.target===panel)panel.close()});
panel.addEventListener('close',()=>{opener?.focus({preventScroll:true});inside.replaceChildren()});
/* Чек — закупка и цена одной порции приведены для примера */
const slider=$('#amount'),receipt=$('#receipt'),tilt=$('.tilt');
const portionWord=n=>n%10===1 && n%100!==11?'порция':[2,3,4].includes(n%10)&&![12,13,14].includes(n%100)?'порции':'порций';
for(const n of [5,10,20,30,40]){
  const btn=document.createElement('button');btn.textContent=n;
  btn.style.left=(n-5)/35*100+'%';btn.setAttribute('aria-label',n+' '+portionWord(n)+' в день');
  btn.onclick=()=>{slider.value=n;calc(true)};$('.ticks').append(btn);
}
function calc(changed=false){
  const v=+slider.value, daily=(250-120)*v;
  $('#quantity').textContent=v;$('#servings').textContent=portionWord(v);
  $('#check-num').textContent=String(v).padStart(4,'0');
  $('#portions').textContent=v;$('#daily').textContent=number(daily)+' ₽';
  $('#monthly').textContent=number(30*daily)+' ₽';
  slider.style.setProperty('--fill','calc('+((v-5)/35*100)+'% + '+(16-32*(v-5)/35)+'px)');
  slider.setAttribute('aria-valuetext',v+' '+portionWord(v)+' в день, '+number(daily*30)+' рублей в месяц');
  $$('.ticks button').forEach(el=>el.classList.toggle('active',+el.textContent===v));
  if(changed&&motion){
    const total=$('#monthly');total.classList.remove('changed');void total.offsetWidth;total.classList.add('changed');
  }
}
slider.addEventListener('input',()=>calc(true));calc();
function tiltSlip(x,y){
  receipt.style.transform='rotateX('+(-y*4.2)+'deg) rotateY('+(x*5.2)+'deg) rotateZ('+(.95*x)+'deg) translate3d('+(4*x)+'px,'+(2*y)+'px,0)';
}
tilt.onpointermove=e=>{if(motion&&e.pointerType!=='touch'){let r=tilt.getBoundingClientRect();receipt.style.transition='transform .16s ease-out';tiltSlip((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1)}};
tilt.onpointerleave=()=>{receipt.style.transition='transform .48s var(--ease)';tiltSlip(0,0)};
/* Вт, Чт и Вс — приём заявки. Пн, Ср и Пт — утренняя доставка. */
let current=new Date(),calDate=new Date(current.getFullYear(),current.getMonth(),1,12);
const byMonth=new Intl.DateTimeFormat('ru-RU',{month:'long'}), dateFmt=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long'}),days=$('#days'),detail=$('#date-detail'),defaultDetail=detail.textContent;
const mondayIndex=d=>(d.getDay()+6)%7, addDays=(d,x)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+x,12);
function type(d){return ['delivery','order','delivery','order','delivery','plain','order'][mondayIndex(d)]}
function deliveryPair(day){
  let d=day;while(type(d)!=='delivery')d=addDays(d,1);
  return [addDays(d,-1),d];
}
function labelDay(d){
  const [ord,del]=deliveryPair(d);
  return (type(d)==='plain'?'Ближайшая поставка — '+dateFmt.format(del)+' утром. Оформите заказ '+dateFmt.format(ord)+' до 14:00.':'Заказ '+dateFmt.format(ord)+' до 14:00. Доставка '+dateFmt.format(del)+' утром.')+' Минимальный заказ — 1 500 ₽.';
}
function drawCalendar(){
  let y=calDate.getFullYear(),m=calDate.getMonth(),name=byMonth.format(calDate);
  $('#month').textContent=name[0].toUpperCase()+name.slice(1)+' '+y;
  days.replaceChildren();detail.textContent=defaultDetail;
  for(let i=1,n=new Date(y,m+1,0).getDate();i<=n;i++){
    const d=new Date(y,m,i,12),kind=type(d),el=document.createElement('button');
    el.className=kind;el.innerHTML='<b>'+i+'</b>';el.setAttribute('aria-pressed','false');
    el.dataset.date=+d;el.setAttribute('aria-label',dateFmt.format(d)+'. '+labelDay(d));
    if(i===1)el.style.gridColumnStart=mondayIndex(d)+1;
    el.style.setProperty('--delay',Math.round(330*Math.pow((i-1)/n,.76))+'ms');
    el.onclick=()=>{
      const on=el.getAttribute('aria-pressed')==='false',pair=deliveryPair(d).map(x=>+x);
      $$('button',days).forEach(b=>{b.classList.toggle('linked',on&&pair.includes(+b.dataset.date));b.setAttribute('aria-pressed',String(on&&b===el))});
      detail.textContent=on?labelDay(d):defaultDetail;
    };
    days.append(el);
  }
}
$('#prev').onclick=()=>{calDate.setMonth(calDate.getMonth()-1);drawCalendar()};
$('#next').onclick=()=>{calDate.setMonth(calDate.getMonth()+1);drawCalendar()};
drawCalendar();
/* Ответы открываются и закрываются с клавиатуры и мышью */
const faqs=[
 ['Что если десерты не продадутся?','Начните с небольшой партии от 1 500 ₽ и меняйте объём к каждой поставке. Срок хранения — от 3 до 7 суток. При трёх поставках в неделю витрина обновляется вовремя.'],
 ['Сколько стоят десерты?','После бесплатной дегустации пришлём прайс и поможем подобрать позиции под вашу витрину. В чеке выше показан пример расчёта для кофейни.'],
 ['Можно заказать маленькую партию?','Да, минимальная сумма заказа — 1 500 ₽. К следующей поставке можно изменить количество порций.'],
 ['Есть ли документы на продукцию?','Да. По запросу пришлём декларации, сертификаты и результаты лабораторных исследований. Состав и срок хранения указаны на упаковке.'],
 ['Можно сделать позицию под нас?','Да. Расскажите, какой вкус, вес и формат подачи подходят вашему заведению. Мы обсудим рецепт и подготовим образцы для дегустации.']
];
$('#qa').innerHTML=faqs.map(([q,a],i)=>'<div class="qa-row"><h3><button aria-expanded="'+(i===0)+'" aria-controls="a'+i+'">'+q+'<i aria-hidden="true"></i></button></h3><div class="answer" id="a'+i+'" aria-hidden="'+(i!==0)+'"><div><p>'+a+'</p></div></div></div>').join('');
const questions=$$('.qa-row button');
questions.forEach(b=>b.onclick=()=>{
  const opening=b.getAttribute('aria-expanded')!=='true';
  questions.forEach(x=>{let yes=x===b&&opening;x.setAttribute('aria-expanded',String(yes));document.getElementById(x.getAttribute('aria-controls')).setAttribute('aria-hidden',String(!yes))});
});
/* Десерты на первом экране связаны с тем же набором, что и каталог. */
const fine=matchMedia('(hover:hover) and (pointer:fine)');
const stage=$('.stage'), bits=$$('.piece'), treats=$$('.treat');
// Включаем переходы наведения после первого кадра, когда подписи уже скрыты.
requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.add('is-ready')));
const phone=matchMedia('(max-width:720px)');
let scheduled=0;
function offset(node,x,y){
  node.style.setProperty('--mx',x+'px');
  node.style.setProperty('--my',y+'px');
}
for(const btn of treats){
  btn.addEventListener('pointerenter',e=>{
    if(fine.matches&&e.pointerType!=='touch')btn.classList.add('hot');
  });
  btn.addEventListener('pointermove',e=>{
    if(!motion||!btn.classList.contains('hot'))return;
    const r=btn.getBoundingClientRect();
    offset(btn,(e.clientX-r.left-r.width/2)*.14,(e.clientY-r.top-r.height/2)*.13);
  });
  function reset(){btn.classList.remove('hot');offset(btn,0,0)}
  btn.addEventListener('pointerleave',reset);
  btn.addEventListener('pointercancel',reset);
}
function scatter(x,y){
  bits.forEach((b,i)=>{
    const depth=[14,-7,11,8,-11,15,8][i];
    b.style.setProperty('--driftX',x*depth+'px');
    b.style.setProperty('--driftY',y*depth+'px');
  });
}
stage.onpointermove=e=>{
  if(!motion||!fine.matches||e.pointerType==='touch')return;
  const r=stage.getBoundingClientRect();
  scatter((e.clientX-r.left)/r.width*2-1,(e.clientY-r.top)/r.height*2-1);
};
stage.onpointerleave=()=>scatter(0,0);
/* Короткий крупный план вместо автозапуска двух роликов сразу. */
const films=$$('.duo figure');
const clips=films.map(fig=>{
  const video=$('video',fig),btn=$('.watch',fig);
  let playing=false;
  video.muted=true;
  const label=btn.getAttribute('aria-label');
  function stop(){
    playing=false;
    fig.classList.remove('playing');
    btn.setAttribute('aria-pressed','false');
    btn.setAttribute('aria-label',label);
    video.pause();
  }
  function play(){
    for(const clip of clips)if(clip.figure!==fig)clip.stop();
    if(playing)return;
    playing=true;
    video.currentTime=0;
    video.play().catch(stop);
  }
  video.addEventListener('playing',()=>{
    if(!playing)return;
    btn.setAttribute('aria-pressed','true');
    btn.setAttribute('aria-label','Остановить видео');
    fig.classList.add('playing');
  });
  video.addEventListener('ended',stop);
  video.addEventListener('error',stop);
  fig.addEventListener('pointerenter',e=>{
    if(fine.matches&&motion&&e.pointerType==='mouse')play();
  });
  fig.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')stop()});
  btn.onclick=()=>playing?stop():play();
  return {figure:fig,stop};
});
if('IntersectionObserver' in window){
  const filmObserver=new IntersectionObserver(entries=>{
    for(const e of entries){
      const clip=clips.find(c=>c.figure===e.target);
      if(!e.isIntersecting)clip.stop();
      else $('video',e.target).preload='auto';
    }
  },{threshold:.03});
  films.forEach(f=>filmObserver.observe(f));
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clips.forEach(c=>c.stop())});

const timeline=$('.timeline'),stops=$$('.timeline li'),cups=$$('.cups img'),invite=$('#try');
function scrollDetails(){
  const H=window.innerHeight;
  const steps=timeline.getBoundingClientRect(),progress=motion?smooth(H-steps.top,.11*H,.77*H+steps.height*.23):1;
  timeline.style.setProperty('--prog',progress);
  stops.forEach((stop,i)=>stop.classList.toggle('done',progress>=(i/4-.008)));
  if(phone.matches)return;
  const ir=invite.getBoundingClientRect();
  if(ir.bottom>-70&&ir.top<H+70||!motion){
    const u=motion?phase(H-ir.top,0,H+ir.height)-.51:0;
    const c=95;
    cups.forEach((img,i)=>{
      const factor=[1,-1.45,.68][i];
      img.style.transform='translate3d('+(u*c*factor*.49)+'px,'+(-u*c*factor*1.48)+'px,0) rotate('+(u*factor*23)+'deg)';
    });
  }
}
function queue(){if(!scheduled)scheduled=requestAnimationFrame(()=>{scheduled=0;scrollDetails()})}
window.addEventListener('scroll',queue,{passive:true});
window.addEventListener('resize',queue);
media.addEventListener('change',()=>{motion=!media.matches;queue();if(!motion){fillMeters(1);scatter(0,0);clips.forEach(c=>c.stop())}});
document.fonts.ready.then(queue);
window.addEventListener('load',queue,{once:true});
// При быстрой прокрутке сохраняем интервал между соседними строками.
if (motion && 'IntersectionObserver' in window) {
  const rows = $$('.facts > div');
  let nextStart = 0;
  const factObserver = new IntersectionObserver(entries => {
    const now = performance.now();
    for (const entry of entries) {
      if (!entry.isIntersecting || entry.intersectionRatio < .14) continue;
      const row = entry.target;
      nextStart = Math.max(now, nextStart);
      row.style.setProperty('--arrival', (nextStart - now) + 'ms');
      row.classList.remove('fact-pending');
      factObserver.unobserve(row);
      nextStart += 165;
    }
  }, {threshold: .14});
  for (const row of rows) {
    row.classList.add('fact-pending');
    factObserver.observe(row);
  }
  media.addEventListener('change', () => {
    if (!media.matches) return;
    factObserver.disconnect();
    rows.forEach(row => row.classList.remove('fact-pending'));
  });
}
const rings=$$('.meter');
function fillMeters(p){
  for(const ring of rings){
    const v=p*Number(ring.dataset.percent);
    $('circle:last-child',ring).style.strokeDashoffset=100-v;$('em',ring).textContent=Math.round(v)+'%';
  }
}
let animation=0;
function fillWhenVisible(){
  const start=performance.now();cancelAnimationFrame(animation);
  const next=now=>{
    const t=motion?phase(now-start,0,1300):1;
    fillMeters(1-(1-t)**3);
    if(t<1)animation=requestAnimationFrame(next)
  };next(start);
}
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        if(entry.target===days)days.classList.add('in');else fillWhenVisible();
        observer.unobserve(entry.target);
      }
    }
  },{threshold:.18});
  observer.observe(days);observer.observe($('.rings'));
}else{fillMeters(1);days.classList.add('in')}
queue();
})();
